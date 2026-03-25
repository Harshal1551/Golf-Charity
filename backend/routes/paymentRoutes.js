const express = require("express");
const router = express.Router();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const protect = require("../middleware/authMiddleware");

// Create subscription
router.post("/create-subscription", protect, async (req, res) => {
  try {
    const { priceId, type } = req.body; // priceId from Stripe
    
    const customer = await stripe.customers.create({
      email: req.user.email,
      metadata: {
        userId: req.user._id.toString(),
      },
    });
    
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      payment_behavior: "default_incomplete",
      expand: ["latest_invoice.payment_intent"],
    });
    
    // Update user with Stripe IDs
    await User.findByIdAndUpdate(req.user._id, {
      stripeCustomerId: customer.id,
      stripeSubscriptionId: subscription.id,
    });
    
    res.json({
      subscriptionId: subscription.id,
      clientSecret: subscription.latest_invoice.payment_intent.client_secret,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Stripe webhook
router.post("/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  // Handle subscription events
  if (event.type === "invoice.payment_succeeded") {
    const subscription = event.data.object;
    // Update user subscription status
    await User.findOneAndUpdate(
      { stripeSubscriptionId: subscription.subscription },
      { subscription: "active" }
    );
  }
  
  res.json({ received: true });
});

module.exports = router;