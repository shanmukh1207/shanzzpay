const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// @desc    Submit contact form
// @route   POST /api/contact
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, email, subject, message } = req.body;

    if (!firstName || !lastName || !email || !subject || !message) {
      return res.status(400).json({ message: 'Please fill in all fields' });
    }

    const newContact = await Contact.create({
      firstName,
      lastName,
      email,
      subject,
      message
    });

    // In a real app, you might also send an email notification to admin here
    
    res.status(201).json({ message: 'Your message has been sent successfully!', contact: newContact });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
