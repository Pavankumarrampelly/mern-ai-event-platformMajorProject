const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  groupId: {
    type: Number,
    required: true,
    unique: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RegisteredUser'
  }],
  commonInterests: [{
    type: String
  }],
  description: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  formationDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Group', groupSchema);
