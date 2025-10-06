const mongoose = require('mongoose');
const InterestSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['heart','like','flower','ring','handshake'], default: 'heart' },
  message: { type: String, maxlength: 200 },
  status: { type: String, enum: ['sent','accepted','rejected'], default: 'sent' },
  createdAt: { type: Date, default: Date.now }
});
InterestSchema.index({ from: 1, to: 1, createdAt: -1 });
module.exports = mongoose.model('Interest', InterestSchema);


