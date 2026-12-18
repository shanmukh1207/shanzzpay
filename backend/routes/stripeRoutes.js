const express = require('express');
const router = express.Router();
// Use a placeholder if STRIPE_SECRET_KEY is missing so the backend doesn't crash on startup
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
const { protect } = require('../middleware/authMiddleware');
const Transaction = require('../models/Transaction');

// Create a PaymentIntent
router.post('/create-payment-intent', protect, async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (process.env.STRIPE_SECRET_KEY === 'sk_test_placeholder' || !process.env.STRIPE_SECRET_KEY) {
      console.warn("WARNING: Using Stripe with placeholder keys. Payment Intents won't work perfectly unless keys are added.");
    }
    
    // Stripe expects amounts in smallest currency unit (paise for INR)
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), 
      currency: 'inr',
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.send({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({ error: error.message });
  }
});

// Confirm payment endpoint
router.post('/confirm-payment', protect, async (req, res) => {
    try {
        const { paymentIntentId } = req.body;
        
        if (!paymentIntentId) {
            return res.status(400).json({ error: 'paymentIntentId is required' });
        }

        // Verify if this payment intent was already claimed
        const existingTx = await Transaction.findOne({ recipientIdentifier: paymentIntentId, type: 'Card Deposit' });
        if (existingTx) {
            return res.status(400).json({ error: 'This payment has already been credited to an account.' });
        }

        let paymentIntent;
        try {
            paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        } catch (e) {
            return res.status(400).json({ error: 'Invalid paymentIntentId' });
        }

        if (paymentIntent.status !== 'succeeded') {
            return res.status(400).json({ error: `Payment not successful. Status: ${paymentIntent.status}` });
        }

        // amount is in paise (smallest currency unit), convert back to INR
        const amount = paymentIntent.amount / 100;

        // Update user balance
        req.user.balance += amount;
        await req.user.save();

        // Create transaction record
        const transaction = await Transaction.create({
            userId: req.user._id,
            name: 'Wallet Deposit via Card',
            type: 'Card Deposit',
            amount: amount,
            status: 'Success',
            recipientIdentifier: paymentIntentId // store intent ID to prevent replay attacks
        });

        res.json({ success: true, transaction, newBalance: req.user.balance });
    } catch (error) {
        console.error('Error confirming payment:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
