const mongoose = require('mongoose');

const userInterestsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RegisteredUser',
    required: true
  },
  interests: [String],
  hobbies: [String],
  skills: [String],
  department: String,
  year: String
}, {
  timestamps: true
});

// ✅ Enforce one interests document per user
userInterestsSchema.index({ userId: 1 }, { unique: true });

module.exports = mongoose.model('UserInterests', userInterestsSchema);
