const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');
const { EXCHANGE_RATES } = require('../utils/currencyHelper');

// Get all users
router.get('/users', protect, admin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error });
  }
});

// Freeze / Unfreeze user
router.put('/users/:id/freeze', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      user.isFrozen = !user.isFrozen;
      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error });
  }
});

// Get platform stats
router.get('/stats', protect, admin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});

    // 1. Total money in the system (calculating on DB side)
    // Unfortunately Mongoose doesn't easily aggregate complex Map types like wallets.
    // However, users collection is typically much smaller than transactions.
    // For large scale, we should still use an aggregation if possible, but for now we iterate users with a projection for minimal memory:
    const users = await User.find({}, { balance: 1, wallets: 1 }).lean();
    let totalBalance = 0;
    for (const user of users) {
      let userTotal = user.balance || 0;
      if (user.wallets) {
        for (const [cur, amount] of Object.entries(user.wallets)) {
          if (EXCHANGE_RATES[cur] && amount > 0) {
            userTotal += (amount * EXCHANGE_RATES[cur]);
          }
        }
      }
      totalBalance += userTotal;
    }

    // 2. Total successful transaction volume (converted to INR)
    // Using aggregation to avoid pulling millions of transactions into Node RAM
    const volumeAggregation = await Transaction.aggregate([
      { $match: { status: 'Success' } },
      { $group: {
          _id: { $ifNull: ["$currency", "INR"] },
          totalAmount: { $sum: { $abs: "$amount" } }
        }
      }
    ]);

    let totalVolume = 0;
    for (const currencyGroup of volumeAggregation) {
      const rate = EXCHANGE_RATES[currencyGroup._id] || 1;
      totalVolume += (currencyGroup.totalAmount * rate);
    }

    // 3. Total Escrow money waiting (converted to INR)
    const escrowAggregation = await Transaction.aggregate([
      { $match: { status: 'Pending Claim' } },
      { $group: {
          _id: { $ifNull: ["$currency", "INR"] },
          totalAmount: { $sum: { $abs: "$amount" } }
        }
      }
    ]);

    let totalEscrow = 0;
    for (const currencyGroup of escrowAggregation) {
      const rate = EXCHANGE_RATES[currencyGroup._id] || 1;
      totalEscrow += (currencyGroup.totalAmount * rate);
    }

    res.json({
      totalUsers,
      totalBalance: Math.round(totalBalance),
      totalVolume: Math.round(totalVolume),
      totalEscrow: Math.round(totalEscrow)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error });
  }
});

// Make a user an admin (for initial setup)
// In production, this should be highly guarded or done directly in DB
router.put('/users/:id/make-admin', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      user.role = 'admin';
      await user.save();
      res.json({ message: 'User is now an admin' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error updating user role', error });
  }
});

router.put('/users/:id/kyc', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { status } = req.body;
    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    user.kycStatus = status;
    await user.save();

    res.json({ message: `KYC ${status} successfully`, kycStatus: user.kycStatus });
  } catch (error) {
    res.status(500).json({ message: 'Error updating KYC status', error: String(error) });
  }
});

// Get all transactions
router.get('/transactions', protect, admin, async (req, res) => {
  try {
    const transactions = await Transaction.find({})
      .populate('userId', 'name email')
      .sort({ date: -1 })
      .limit(100); // Limit to latest 100 for performance
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching transactions', error: String(error) });
  }
});

module.exports = router;
