const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const { protect } = require('../middleware/authMiddleware');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);
  res.cookie('sz_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax',
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
  });
  res.status(statusCode).json({
    _id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    balance: user.balance,
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = phone.replace(/\D/g, '');

    if (normalizedPhone.length < 10) {
      return res.status(400).json({ message: 'Please enter a valid phone number' });
    }

    // Check if user exists by email
    const emailExists = await User.findOne({ email: normalizedEmail });
    if (emailExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Check if user exists by phone
    const phoneExists = await User.findOne({ phone: normalizedPhone });
    if (phoneExists) {
      return res.status(400).json({ message: 'User with this phone number already exists' });
    }

    // Create user (password hashing is handled in the model)
    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      phone: normalizedPhone,
      balance: 0 // Starting balance is now 0
    });

    if (user) {
      // Check for pending escrow transactions
      const pendingTransactions = await Transaction.find({
        status: 'Pending Claim',
        $or: [{ recipientIdentifier: email }, { recipientIdentifier: phone }]
      });

      let hasClaims = false;
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        if (!user.wallets) {
          user.wallets = { USD: 0, EUR: 0, GBP: 0, AED: 0, SGD: 0 };
        }

      for (let txn of pendingTransactions) {
        const receivedAmount = Math.abs(txn.amount);
        hasClaims = true;
        
        const activeCurrency = txn.currency || 'INR';
        if (activeCurrency === 'INR') {
          user.balance += receivedAmount;
        } else {
          if (user.wallets[activeCurrency] === undefined) user.wallets[activeCurrency] = 0;
          user.wallets[activeCurrency] += receivedAmount;
        }

        // Fetch sender to get their name
        const sender = await User.findById(txn.userId);

        await Transaction.create([{
          userId: user._id,
          name: sender ? sender.name : 'Unknown Sender',
          type: 'Money Received',
          transactionMode: txn.transactionMode,
          currency: activeCurrency,
          exchangeRate: txn.exchangeRate,
          fee: 0,
          amount: receivedAmount,
          status: 'Success'
        }], { session });

        // Mark sender's transaction as success
        txn.status = 'Success';
        await txn.save({ session });
      }

      if (hasClaims) {
        user.markModified('wallets');
        await user.save({ session });
      }
      
      await session.commitTransaction();
      session.endSession();
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      console.error("Escrow claim error:", err);
      // We log but don't fail registration entirely, or we can fail registration.
      // Failing registration is safer if escrow claim fails.
      return res.status(500).json({ message: 'Error processing escrow claims during registration.' });
    }

      sendTokenResponse(user, 201, res);
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (user && user.isFrozen) {
      return res.status(403).json({ message: 'Your account has been frozen by the administrator.' });
    }

    // Verify password
    if (user && (await user.matchPassword(password))) {
      sendTokenResponse(user, 200, res);
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Setup 2FA
// @route   GET /api/auth/2fa/setup
// @access  Private
router.get('/2fa/setup', protect, async (req, res) => {
  try {
    const secret = speakeasy.generateSecret({
      name: `ShanzzPay (${req.user.email})`
    });

    QRCode.toDataURL(secret.otpauth_url, (err, data_url) => {
      if (err) {
        return res.status(500).json({ message: 'Error generating QR code' });
      }
      res.json({
        secret: secret.base32,
        qrCode: data_url
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Verify and Enable 2FA
// @route   POST /api/auth/2fa/verify
// @access  Private
router.post('/2fa/verify', protect, async (req, res) => {
  try {
    const { token, secret } = req.body;

    const verified = speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: 1 // allows 30 seconds before/after
    });

    if (verified) {
      const user = await User.findById(req.user._id);
      user.twoFactorSecret = secret;
      user.isTwoFactorEnabled = true;
      await user.save();
      
      res.json({ message: '2FA enabled successfully' });
    } else {
      res.status(400).json({ message: 'Invalid 2FA token' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
router.post('/forgot-password', async (req, res) => {
  try {
    const normalizedEmail = req.body.email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({ message: 'There is no user with that email' });
    }

    // Get reset token
    const resetToken = user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    // Create reset url
    // In production, this would use the real frontend domain
    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

    const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;

    // Normally we would send an email here using nodemailer
    // For local dev, we just print to console
    console.log("=========================================");
    console.log("PASSWORD RESET LINK GENERATED:");
    console.log(resetUrl);
    console.log("=========================================");

    res.status(200).json({ success: true, message: 'Email sent (check backend console for the link)' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Email could not be sent' });
  }
});

// @desc    Reset Password
// @route   PUT /api/auth/reset-password/:resettoken
// @access  Public
router.put('/reset-password/:resettoken', async (req, res) => {
  const crypto = require('crypto');
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid token or token has expired' });
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful',
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
router.post('/logout', (req, res) => {
  res.cookie('sz_token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  res.status(200).json({ success: true, message: 'User logged out' });
});

// @desc    Check authentication status (returns me)
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
  if (req.user) {
    res.json(req.user);
  } else {
    res.status(401).json({ message: 'Not authorized' });
  }
});

module.exports = router;
