const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');
const { EXCHANGE_RATES } = require('../utils/currencyHelper');

// @route   GET /api/forex/rates
// @desc    Get current exchange rates
// @access  Private
router.get('/rates', protect, (req, res) => {
  res.json(EXCHANGE_RATES);
});

// @route   POST /api/forex/exchange
// @desc    Convert currency and store in wallet
// @access  Private
router.post('/exchange', protect, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { fromCurrency, toCurrency, amount } = req.body;
    
    if (!fromCurrency || !toCurrency || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid exchange parameters' });
    }

    if (fromCurrency === toCurrency) {
      return res.status(400).json({ message: 'Cannot exchange to the same currency' });
    }

    if (!EXCHANGE_RATES[fromCurrency] || !EXCHANGE_RATES[toCurrency]) {
      return res.status(400).json({ message: 'Unsupported currency' });
    }

    if (!req.user.wallets) {
      req.user.wallets = { USD: 0, EUR: 0, GBP: 0, AED: 0, SGD: 0 };
    }
    
    // Check if user has enough balance in source currency
    let sourceBalance = fromCurrency === 'INR' ? req.user.balance : (req.user.wallets[fromCurrency] || 0);
    
    if (sourceBalance < amount) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: `Insufficient ${fromCurrency} balance` });
    }

    // Calculate conversion
    // 1. Convert to INR base
    const valueInINR = amount * EXCHANGE_RATES[fromCurrency];
    
    // 2. Platform fee (1.5% of the INR value)
    const platformFeeINR = valueInINR * 0.015;
    
    // 3. Remaining value after fee
    const valueAfterFeeINR = valueInINR - platformFeeINR;
    
    // 4. Convert to target currency
    const targetAmount = valueAfterFeeINR / EXCHANGE_RATES[toCurrency];

    // Deduct from source
    if (fromCurrency === 'INR') {
      req.user.balance -= amount;
    } else {
      req.user.wallets[fromCurrency] -= amount;
    }

    // Add to target
    if (toCurrency === 'INR') {
      req.user.balance += targetAmount;
    } else {
      if (req.user.wallets[toCurrency] === undefined) {
        req.user.wallets[toCurrency] = 0;
      }
      req.user.wallets[toCurrency] += targetAmount;
    }

    // Mark modified for nested object
    req.user.markModified('wallets');
    await req.user.save({ session });

    // Create transactions for record
    await Transaction.create([{
      userId: req.user._id,
      name: `Currency Exchange (${fromCurrency} to ${toCurrency})`,
      type: 'Currency Exchange',
      transactionMode: 'International',
      currency: toCurrency,
      exchangeRate: EXCHANGE_RATES[fromCurrency] / EXCHANGE_RATES[toCurrency],
      fee: platformFeeINR, // Recorded in INR for admin
      amount: targetAmount,
      status: 'Success'
    }], { session });

    // Transfer fee to Admin
    if (platformFeeINR > 0) {
      const adminUser = await User.findOne({ role: 'admin' });
      if (adminUser) {
        adminUser.balance += platformFeeINR;
        await adminUser.save({ session });

        await Transaction.create([{
          userId: adminUser._id,
          name: `Forex Fee Collection`,
          type: 'Money Received',
          transactionMode: 'National',
          currency: 'INR',
          exchangeRate: 1,
          fee: 0,
          amount: platformFeeINR,
          status: 'Success'
        }], { session });
      }
    }

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ 
      message: 'Exchange successful', 
      user: req.user,
      exchangeDetails: {
        from: fromCurrency,
        to: toCurrency,
        amountSent: amount,
        amountReceived: targetAmount,
        feeINR: platformFeeINR
      }
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("FOREX ERROR:", error);
    res.status(500).json({ message: 'Error processing exchange', error: String(error) });
  }
});

// @route   GET /api/forex/rates
// @desc    Get current exchange rates
// @access  Private
router.get('/rates', protect, (req, res) => {
  res.json(EXCHANGE_RATES);
});

module.exports = router;
