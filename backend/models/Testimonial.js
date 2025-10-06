const mongoose = require('mongoose');
const TestimonialSchema = new mongoose.Schema({
  name: String, 
  story: String, 
  photo: String, 
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Testimonial', TestimonialSchema);
