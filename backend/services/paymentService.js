// Simulated payment processing
// In production, replace with actual Stripe integration

class PaymentService {
  // Process payment (simulated)
  static async processPayment(userId, amount, type) {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate successful payment (90% success rate)
    const isSuccessful = Math.random() < 0.9;
    
    if (isSuccessful) {
      return {
        success: true,
        transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        amount: amount,
        date: new Date(),
      };
    } else {
      return {
        success: false,
        error: "Payment failed. Please check your payment method.",
      };
    }
  }

  // Get subscription price
  static getSubscriptionPrice(type) {
    switch(type) {
      case "monthly":
        return 20;
      case "yearly":
        return 200;
      default:
        return 0;
    }
  }

  // Get subscription duration in days
  static getSubscriptionDuration(type) {
    switch(type) {
      case "monthly":
        return 30;
      case "yearly":
        return 365;
      default:
        return 0;
    }
  }
}

module.exports = PaymentService;