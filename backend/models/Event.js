const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  eventName: {
    type: String,
    required: true
  },
  eventDate: {
    type: Date,
    required: true
  },
  eventPlace: {
    type: String,
    required: true
  },
  eventStack: {
    type: String,
    required: true,
    enum: ['Technical', 'Non-Technical', 'Dance', 'Singing', 'Sports', 'Cultural', 'Workshop', 'Seminar']
  },
  coordinator: {
    type: String,
    required: true
  },
  iconImage: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  maxParticipants: {
    type: Number,
    default: 100
  },
  currentParticipants: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Event', eventSchema);
