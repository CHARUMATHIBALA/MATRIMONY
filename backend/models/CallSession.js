const mongoose = require('mongoose');
const CallSessionSchema = new mongoose.Schema({
  caller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  callee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['video','voice'], default: 'video' },
  provider: { type: String, enum: ['webrtc','zoom'], default: 'webrtc' },
  token: { type: String },
  roomId: { type: String },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});
CallSessionSchema.index({ callee: 1, createdAt: -1 });
module.exports = mongoose.model('CallSession', CallSessionSchema);


