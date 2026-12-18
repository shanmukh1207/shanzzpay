const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png|pdf/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb('Images and PDFs only!');
  }
}

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
  limits: { fileSize: 2000000 } // 2MB
});

router.post('/avatar', protect, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Set avatar path (e.g. /uploads/user123-1234.jpg)
    user.avatar = `/${req.file.path}`;
    await user.save();

    res.json({ message: 'Avatar updated', avatar: user.avatar });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading avatar', error: String(error) });
  }
});

// KYC Upload Route
router.post('/kyc', protect, upload.single('kycDocument'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Set kyc document path
    user.kycDocument = `/${req.file.path}`;
    user.kycStatus = 'pending';
    await user.save();

    res.json({ message: 'KYC Document uploaded successfully', kycStatus: user.kycStatus, kycDocument: user.kycDocument });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading KYC document', error: String(error) });
  }
});

module.exports = router;
