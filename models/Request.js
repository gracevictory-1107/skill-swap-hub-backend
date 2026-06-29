const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    skillOffering: {
      type: String,
      required: [true, 'Please specify the skill you are offering'],
    },
    skillRequesting: {
      type: String,
      required: [true, 'Please specify the skill you are requesting'],
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed'],
      default: 'pending',
    },
    message: {
      type: String,
      default: '',
    },
    scheduledDate: {
      type: Date,
      default: null,
    },
    rating: {
      fromRating: {
        score: { type: Number, default: 0 },
        review: { type: String, default: '' },
      },
      toRating: {
        score: { type: Number, default: 0 },
        review: { type: String, default: '' },
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Request', requestSchema);