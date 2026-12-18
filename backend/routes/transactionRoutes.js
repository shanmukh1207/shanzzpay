const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/authMiddleware');
const speakeasy = require('speakeasy');

// Get all transactions for the user
router.get('/', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 1000; // default large to not break old frontend
    const skip = (page - 1) * limit;

    let query = { userId: req.user._id };

    if (req.query.search) {
      query.name = { $regex: req.query.search, $options: 'i' };
    }
    
    if (req.query.type && req.query.type !== 'All') {
      if (req.query.type === 'Money Sent') {
        query.amount = { $lt: 0 };
        query.type = { $ne: 'Bill Payment' };
      } else if (req.query.type === 'Money Received') {
        query.amount = { $gt: 0 };
      } else if (req.query.type === 'Bills') {
        query.type = 'Bill Payment';
      }
    }

    const transactions = await Transaction.find(query)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Transaction.countDocuments(query);

    res.json({
      transactions,
      page,
      pages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching transactions', error });
  }
});

// Create a new transaction
router.post('/', protect, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    let { name, type, amount, status, transactionMode, currency, exchangeRate, recipientIdentifier, password, twoFactorCode, isBankTransfer } = req.body;
    
    amount = Number(amount);
    if (isNaN(amount) || amount >= 0) {
      return res.status(403).json({ message: 'Invalid transaction amount. You can only send money (negative amount).' });
    }
    
    // Helper to log failed transactions
    const logFailedTransaction = async (errorMsg, statusCode) => {
      await Transaction.create([{
        userId: req.user._id,
        name: name || 'Unknown',
        type: type || (amount < 0 ? 'Money Sent' : 'Money Received'),
        transactionMode: transactionMode || 'National',
        currency: currency || 'INR',
        exchangeRate: exchangeRate || 1,
        fee: 0,
        amount,
        status: 'Failed',
        recipientIdentifier
      }], { session });
      await session.commitTransaction();
      session.endSession();
      return res.status(statusCode).json({ message: errorMsg });
    };

    // Verify authentication for all outbound transactions
    if (amount < 0) {
      const userWithPassword = await User.findById(req.user._id).session(session);
      
      if (userWithPassword.isTwoFactorEnabled) {
        if (!twoFactorCode) {
          return res.status(400).json({ message: '2FA code is required to authorize this transaction.' });
        }
        const verified = speakeasy.totp.verify({
          secret: userWithPassword.twoFactorSecret,
          encoding: 'base32',
          token: twoFactorCode,
          window: 1
        });
        if (!verified) {
          return await logFailedTransaction('Incorrect 2FA code.', 401);
        }
      } else {
        if (!password) {
          return res.status(400).json({ message: 'Password is required to authorize this transaction.' });
        }
        const isMatch = await userWithPassword.matchPassword(password);
        if (!isMatch) {
          return await logFailedTransaction('Incorrect password.', 401);
        }
      }
    }

    // 24-hour velocity limit check for International transfers (₹50,000 max)
    if (transactionMode === 'International' && amount < 0) {
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      
      const recentTransfers = await Transaction.find({
        userId: req.user._id,
        transactionMode: 'International',
        amount: { $lt: 0 },
        date: { $gte: twentyFourHoursAgo },
        status: { $in: ['Success', 'Pending Claim'] }
      });
      
      const totalRecentAmount = recentTransfers.reduce((acc, curr) => acc + Math.abs(curr.amount), 0);
      
      if (totalRecentAmount + Math.abs(amount) > 50000) {
        return await logFailedTransaction(`International transfer limit (₹50,000/day) exceeded. You have already sent ₹${totalRecentAmount.toLocaleString('en-IN')} in the last 24 hours.`, 403);
      }
    }

    let fee = 0;
    // Calculate fee for international transfers (e.g., 1%)
    if (transactionMode === 'International' && amount < 0) {
      fee = Math.abs(amount) * 0.01; 
    }

    const totalDeduction = amount < 0 ? Math.abs(amount) + fee : -amount;
    const activeCurrency = currency || 'INR';

    if (!req.user.wallets) {
      req.user.wallets = { USD: 0, EUR: 0, GBP: 0, AED: 0, SGD: 0 };
    }

    let sourceBalance = activeCurrency === 'INR' ? req.user.balance : (req.user.wallets[activeCurrency] || 0);

    // Check balance if sending money
    if (amount < 0 && sourceBalance < totalDeduction) {
      return await logFailedTransaction(`Insufficient ${activeCurrency} funds`, 400);
    }

    let recipientUser = null;
    let isEscrow = false;
    
    // If sending money to another user (not a bank transfer)
    if (amount < 0 && recipientIdentifier && !isBankTransfer) {
      recipientUser = await User.findOne({ 
        $or: [
          { phone: recipientIdentifier },
          { email: recipientIdentifier }
        ]
      });
      
      if (!recipientUser) {
        // Escrow logic
        isEscrow = true;
      } else if (recipientUser._id.toString() === req.user._id.toString()) {
        return await logFailedTransaction('You cannot send money to yourself', 400);
      }
    }

    const finalStatus = isEscrow ? 'Pending Claim' : (status || 'Success');

    // Create transaction
    const [transaction] = await Transaction.create([{
      userId: req.user._id,
      name,
      type: type || (amount < 0 ? 'Money Sent' : 'Money Received'),
      transactionMode: transactionMode || 'National',
      currency: currency || 'INR',
      exchangeRate: exchangeRate || 1,
      fee: fee,
      amount,
      status: finalStatus,
      recipientIdentifier: isEscrow ? recipientIdentifier : undefined
    }], { session });

    // Create recipient's transaction if applicable
    if (recipientUser) {
      const receivedAmount = Math.abs(amount); 
      
      await Transaction.create([{
        userId: recipientUser._id,
        name: req.user.name,
        type: 'Money Received',
        transactionMode: transactionMode || 'National',
        currency: activeCurrency,
        exchangeRate: exchangeRate || 1,
        fee: 0,
        amount: receivedAmount,
        status: 'Success'
      }], { session });
      
      if (!recipientUser.wallets) {
        recipientUser.wallets = { USD: 0, EUR: 0, GBP: 0, AED: 0, SGD: 0 };
      }

      // Add to recipient balance
      if (activeCurrency === 'INR') {
        recipientUser.balance += receivedAmount;
      } else {
        if (recipientUser.wallets[activeCurrency] === undefined) recipientUser.wallets[activeCurrency] = 0;
        recipientUser.wallets[activeCurrency] += receivedAmount;
      }
      recipientUser.markModified('wallets');
      await recipientUser.save({ session });

      // Create Notification
      const notification = await Notification.create([{
        userId: recipientUser._id,
        message: `You received ${activeCurrency === 'INR' ? '₹' : activeCurrency + ' '}${receivedAmount.toLocaleString('en-IN')} from ${req.user.name}`
      }], { session });

      // Emit socket event
      const io = req.app.get('io');
      if (io) {
        io.to(recipientUser._id.toString()).emit('new_notification', notification[0]);
        io.to(recipientUser._id.toString()).emit('balance_update', { amount: receivedAmount });
      }
    }

    // Update user balance
    if (amount < 0) {
      if (activeCurrency === 'INR') {
        req.user.balance -= totalDeduction;
      } else {
        req.user.wallets[activeCurrency] -= totalDeduction;
      }
    } else {
      if (activeCurrency === 'INR') {
        req.user.balance += amount;
      } else {
        req.user.wallets[activeCurrency] += amount;
      }
    }
    req.user.markModified('wallets');
    await req.user.save({ session });

    // Transfer fee to Admin if applicable
    if (fee > 0) {
      const adminUser = await User.findOne({ role: 'admin' }).session(session);
      if (adminUser) {
        if (!adminUser.wallets) adminUser.wallets = { USD: 0, EUR: 0, GBP: 0, AED: 0, SGD: 0 };
        
        if (activeCurrency === 'INR') {
          adminUser.balance += fee;
        } else {
          if (adminUser.wallets[activeCurrency] === undefined) adminUser.wallets[activeCurrency] = 0;
          adminUser.wallets[activeCurrency] += fee;
        }
        adminUser.markModified('wallets');
        await adminUser.save({ session });

        await Transaction.create([{
          userId: adminUser._id,
          name: 'Fee Collection',
          type: 'Money Received',
          transactionMode: 'National', // 'National' to pass enum validation
          currency: activeCurrency,
          exchangeRate: 1,
          fee: 0,
          amount: fee,
          status: 'Success'
        }], { session });
      }
    }

    await session.commitTransaction();
    session.endSession();

    res.status(201).json(transaction);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("TRANSACTION ERROR:", error);
    res.status(500).json({ message: 'Error creating transaction', error: String(error) });
  }
});

// Cancel an escrow transaction
router.post('/cancel-escrow', protect, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { transactionId } = req.body;
    
    const transaction = await Transaction.findOne({ _id: transactionId, userId: req.user._id, status: 'Pending Claim' }).session(session);
    
    if (!transaction) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'Escrow transaction not found or already claimed' });
    }

    const refundAmount = Math.abs(transaction.amount) + transaction.fee;
    const activeCurrency = transaction.currency || 'INR';

    if (!req.user.wallets) {
      req.user.wallets = { USD: 0, EUR: 0, GBP: 0, AED: 0, SGD: 0 };
    }

    if (activeCurrency === 'INR') {
      req.user.balance += refundAmount;
    } else {
      if (req.user.wallets[activeCurrency] === undefined) req.user.wallets[activeCurrency] = 0;
      req.user.wallets[activeCurrency] += refundAmount;
    }
    
    // Reverse fee from admin
    if (transaction.fee > 0) {
      const adminUser = await User.findOne({ role: 'admin' }).session(session);
      if (adminUser) {
        if (!adminUser.wallets) adminUser.wallets = { USD: 0, EUR: 0, GBP: 0, AED: 0, SGD: 0 };
        if (activeCurrency === 'INR') {
          adminUser.balance -= transaction.fee;
        } else {
          adminUser.wallets[activeCurrency] = (adminUser.wallets[activeCurrency] || 0) - transaction.fee;
        }
        adminUser.markModified('wallets');
        await adminUser.save({ session });
      }
    }

    
    req.user.markModified('wallets');
    await req.user.save({ session });

    transaction.status = 'Cancelled';
    await transaction.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.json({ message: 'Escrow cancelled and funds refunded' });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: 'Error cancelling escrow', error: String(error) });
  }
});

// Deposit money (Mock Payment Gateway)


// Development-only Mock Deposit
router.post('/deposit', protect, async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Mock deposits are disabled in production for security reasons.' });
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    let { amount } = req.body;
    amount = Number(amount);
    
    if (isNaN(amount) || amount <= 0 || amount > 100000) {
      return res.status(400).json({ message: 'Invalid deposit amount for testing (max 100,000).' });
    }

    // Create transaction record
    const [transaction] = await Transaction.create([{
      userId: req.user._id,
      name: 'Wallet Deposit (MOCK DEV MODE)',
      type: 'Money Received',
      transactionMode: 'National',
      currency: 'INR',
      exchangeRate: 1,
      fee: 0,
      amount: amount,
      status: 'Success'
    }], { session });

    // Update user balance
    req.user.balance += amount;
    await req.user.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ message: 'Mock deposit successful', transaction, balance: req.user.balance });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("MOCK DEPOSIT ERROR:", error);
    res.status(500).json({ message: 'Error processing mock deposit', error: String(error) });
  }
});

module.exports = router;

