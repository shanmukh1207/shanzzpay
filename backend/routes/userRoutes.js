const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');

// Get current user profile
router.get('/', protect, async (req, res) => {
  // req.user is set by the protect middleware
  res.json(req.user);
});

// Update user profile
router.put('/', protect, async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    
    // Prevent privilege escalation or balance modification
    const restrictedFields = ['role', 'balance', 'isFrozen', 'wallets', 'kycStatus'];
    for (const field of restrictedFields) {
      if (req.body[field] !== undefined) {
        return res.status(403).json({ message: `You are not authorized to modify ${field}.` });
      }
    }
    
    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      if (normalizedEmail !== req.user.email) {
        const emailExists = await User.findOne({ email: normalizedEmail });
        if (emailExists) return res.status(400).json({ message: 'User with this email already exists' });
        req.user.email = normalizedEmail;
      }
    }

    if (phone) {
      const normalizedPhone = phone.replace(/\D/g, '');
      if (normalizedPhone !== req.user.phone) {
        if (normalizedPhone.length < 10) {
          return res.status(400).json({ message: 'Please enter a valid phone number' });
        }
        const phoneExists = await User.findOne({ phone: normalizedPhone });
        if (phoneExists) return res.status(400).json({ message: 'User with this phone number already exists' });
        
        req.user.phone = normalizedPhone;
        
        // Reset Account Logic
        await Transaction.deleteMany({ userId: req.user._id });
        req.user.balance = 0;
        req.user.kycStatus = 'unverified';
      }
    }

    if (name) {
      req.user.name = name;
    }

    await req.user.save();
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
});

// Lookup user by email or phone (Pre-flight check)
router.get('/lookup', protect, async (req, res) => {
  try {
    const { identifier } = req.query;
    if (!identifier) {
      return res.status(400).json({ message: 'Identifier is required' });
    }

    const user = await User.findOne({ 
      $or: [
        { email: identifier },
        { phone: identifier }
      ]
    }).select('name'); // Only return the name for security

    if (user) {
      // Return name (just first initial and last name for privacy, or full name if preferred)
      // Since it's a payment app, seeing the full name ensures confidence.
      res.json({ found: true, name: user.name });
    } else {
      res.json({ found: false });
    }
  } catch (error) {
    res.status(500).json({ message: 'Lookup error', error });
  }
});

module.exports = router;
