const Draw = require("../models/Draw");
const User = require("../models/User");
const PrizePool = require("../models/PrizePool");
const cron = require("node-cron");

class DrawService {
  // Generate random numbers
  static generateRandomNumbers() {
    const numbers = [];
    while (numbers.length < 5) {
      const num = Math.floor(Math.random() * 45) + 1;
      if (!numbers.includes(num)) {
        numbers.push(num);
      }
    }
    return numbers.sort((a, b) => a - b);
  }

  // Generate algorithmic numbers based on user scores
  static async generateAlgorithmicNumbers() {
    const users = await User.find({ subscription: "active" });
    const allScores = [];
    
    users.forEach(user => {
      user.scores.forEach(score => {
        allScores.push(score.value);
      });
    });
    
    const frequency = {};
    allScores.forEach(score => {
      frequency[score] = (frequency[score] || 0) + 1;
    });
    
    const sortedScores = Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .map(entry => parseInt(entry[0]));
    
    const topScores = sortedScores.slice(0, 10);
    const numbers = [];
    while (numbers.length < 5 && topScores.length > 0) {
      const randomIndex = Math.floor(Math.random() * topScores.length);
      const num = topScores[randomIndex];
      if (!numbers.includes(num)) {
        numbers.push(num);
      }
    }
    
    while (numbers.length < 5) {
      const num = Math.floor(Math.random() * 45) + 1;
      if (!numbers.includes(num)) {
        numbers.push(num);
      }
    }
    
    return numbers.sort((a, b) => a - b);
  }

  // Calculate prize pool
  static async calculatePrizePool(activeSubscribers, previousJackpot = 0) {
    const totalSubscriptions = activeSubscribers;
    const totalAmount = totalSubscriptions * 20;
    const charityAmount = totalAmount * 0.10;
    const remainingAmount = totalAmount - charityAmount;
    
    const tier5Amount = (remainingAmount * 0.40) + previousJackpot;
    const tier4Amount = remainingAmount * 0.35;
    const tier3Amount = remainingAmount * 0.25;
    
    return {
      total: totalAmount,
      charity: charityAmount,
      tier5: tier5Amount,
      tier4: tier4Amount,
      tier3: tier3Amount,
    };
  }

  // Check matches
  static checkMatches(userNumbers, drawNumbers) {
    let matchCount = 0;
    userNumbers.forEach(num => {
      if (drawNumbers.includes(num)) {
        matchCount++;
      }
    });
    return matchCount;
  }

  // Execute draw
  // Execute draw using registered participants
  static async executeDraw(drawId) {
  try {
    const draw = await Draw.findById(drawId).populate("participants.userId");
    if (!draw) throw new Error("Draw not found");
    
    if (draw.status !== "closed") {
      throw new Error("Draw is not closed for execution");
    }
    
    // Get participants with their scores
    const participants = draw.participants;
    
    if (participants.length === 0) {
      throw new Error("No participants registered for this draw");
    }
    
    // Get previous jackpot
    const previousDraw = await Draw.findOne({
      status: "published",
      drawDate: { $lt: draw.drawDate }
    }).sort({ drawDate: -1 });
    
    let previousJackpot = 0;
    if (previousDraw && previousDraw.prizePool) {
      const hadFiveMatchWinner = previousDraw.winners.some(w => w.matchCount === 5);
      if (!hadFiveMatchWinner) {
        previousJackpot = previousDraw.prizePool.tier5;
      }
    }
    
    // Calculate prize pool based on participants
    const prizePoolAmounts = await this.calculatePrizePool(participants.length, previousJackpot);
    
    // Generate numbers based on draw type
    let numbers;
    if (draw.drawType === "algorithmic") {
      numbers = await this.generateAlgorithmicNumbers();
    } else {
      numbers = this.generateRandomNumbers();
    }
    
    // Calculate winners from participants
    const winners = [];
    participants.forEach(participant => {
      const userNumbers = participant.scores || participant.userId.scores.map(score => score.value);
      const matchCount = this.checkMatches(userNumbers, numbers);
      
      if (matchCount >= 3) {
        let prizeAmount = 0;
        if (matchCount === 5) prizeAmount = prizePoolAmounts.tier5;
        else if (matchCount === 4) prizeAmount = prizePoolAmounts.tier4;
        else if (matchCount === 3) prizeAmount = prizePoolAmounts.tier3;
        
        winners.push({
          userId: participant.userId._id,
          matchCount,
          prizeAmount,
          verified: false,
          paid: false,
        });
      }
    });
    
    // Split prizes among multiple winners in same tier
    const winnersByTier = {
      5: winners.filter(w => w.matchCount === 5),
      4: winners.filter(w => w.matchCount === 4),
      3: winners.filter(w => w.matchCount === 3),
    };
    
    if (winnersByTier[5].length > 0) {
      const splitAmount = prizePoolAmounts.tier5 / winnersByTier[5].length;
      winnersByTier[5].forEach(w => w.prizeAmount = splitAmount);
    }
    
    if (winnersByTier[4].length > 0) {
      const splitAmount = prizePoolAmounts.tier4 / winnersByTier[4].length;
      winnersByTier[4].forEach(w => w.prizeAmount = splitAmount);
    }
    
    if (winnersByTier[3].length > 0) {
      const splitAmount = prizePoolAmounts.tier3 / winnersByTier[3].length;
      winnersByTier[3].forEach(w => w.prizeAmount = splitAmount);
    }
    
    const allWinners = [...winnersByTier[5], ...winnersByTier[4], ...winnersByTier[3]];
    
    // Update draw
    draw.numbers = numbers;
    draw.winners = allWinners;
    draw.prizePool = {
      total: prizePoolAmounts.total,
      tier3: prizePoolAmounts.tier3,
      tier4: prizePoolAmounts.tier4,
      tier5: prizePoolAmounts.tier5,
    };
    draw.status = "simulated";
    
    await draw.save();
    
    // Create prize pool record
    await PrizePool.create({
      month: draw.month,
      year: draw.year,
      totalAmount: prizePoolAmounts.total,
      tier5Amount: prizePoolAmounts.tier5,
      tier4Amount: prizePoolAmounts.tier4,
      tier3Amount: prizePoolAmounts.tier3,
      rolloverAmount: previousJackpot,
      jackpotAmount: prizePoolAmounts.tier5,
      activeSubscribers: participants.length,
      charityContributions: prizePoolAmounts.charity,
    });
    
    return draw;
  } catch (error) {
    console.error("Draw execution error:", error);
    throw error;
  }
}

  // Auto-close draws when registration ends
  static async checkAndCloseDraws() {
    const now = new Date();
    const drawsToClose = await Draw.find({
      status: "open",
      registrationEndDate: { $lt: now }
    });
    
    for (const draw of drawsToClose) {
      draw.status = "closed";
      await draw.save();
      console.log(`Draw "${draw.name}" closed for registrations`);
    }
  }

  // Auto-execute draws when draw date arrives
  static async checkAndExecuteDraws() {
    const now = new Date();
    const drawsToExecute = await Draw.find({
      status: "closed",
      drawDate: { $lt: now }
    });
    
    for (const draw of drawsToExecute) {
      console.log(`Executing draw "${draw.name}"...`);
      await this.executeDraw(draw._id);
      console.log(`Draw "${draw.name}" executed successfully`);
    }
  }
}

// Start automated draw scheduler
const startDrawScheduler = () => {
  // Check every hour for draws to close
  cron.schedule("0 * * * *", async () => {
    console.log("Checking for draws to close...");
    await DrawService.checkAndCloseDraws();
  });
  
  // Check every hour for draws to execute
  cron.schedule("0 * * * *", async () => {
    console.log("Checking for draws to execute...");
    await DrawService.checkAndExecuteDraws();
  });
  
  console.log("✅ Draw scheduler started");
};

module.exports = { DrawService, startDrawScheduler };