const mongoose = require('mongoose');

const faceSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  imagePath: {
    type: String,
    required: true
  },
  imageData: {
    type: String // Base64 encoded image or file path
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Face', faceSchema);
