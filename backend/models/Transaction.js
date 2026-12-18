const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  type: { type: String, required: true }, // e.g., 'Money Sent', 'Money Received'
  transactionMode: { type: String, enum: ['National', 'International'], default: 'National' },
  currency: { type: String, default: 'INR' },
  exchangeRate: { type: Number, default: 1 },
  fee: { type: Number, default: 0 },
  status: { type: String, default: 'Success' },
  amount: { type: Number, required: true },
  recipientIdentifier: { type: String }, // Used for escrow
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Transaction', transactionSchema);
