const mongoose = require('mongoose');
const VoiceNoteSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  audioPath: { type: String, required: true },
  transcript: { type: String },
  translation: { type: String },
  createdAt: { type: Date, default: Date.now }
});
VoiceNoteSchema.index({ to: 1, createdAt: -1 });
module.exports = mongoose.model('VoiceNote', VoiceNoteSchema);


