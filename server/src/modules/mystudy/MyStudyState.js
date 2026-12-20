const mongoose = require('mongoose');

/**
 * Per-user cloud state document for /mystudy cross-device sync.
 * Strictly isolated per authenticated userId (unique index).
 */
const myStudyStateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    state: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {},
    },
    clientUpdatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.MyStudyState || mongoose.model('MyStudyState', myStudyStateSchema);
