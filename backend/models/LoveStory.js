const mongoose = require('mongoose');
const LoveStorySchema = new mongoose.Schema({
  coupleNames: { type: String, required: true },
  story: { type: String, required: true },
  photos: [String],
  weddingDate: Date,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('LoveStory', LoveStorySchema);


