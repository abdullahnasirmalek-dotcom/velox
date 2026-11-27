import mongoose from 'mongoose'

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  text: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Text',
    required: true,
    index: true
  },
  wordsRead: { type: Number, default: 0 },         // Aggregated for "Words Processed"
  timeSpentSeconds: { type: Number, default: 0 },  // Used to calculate "Hours Saved"
  wpmUsed: { type: Number, default: 300 },         // Plotted on the "Velocity Trend" chart
  focalAccuracy: { type: Number, default: 98.0 },
  currentIndex: {
    type: Number,
    default: 0,
    min: 0
  },
  completionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  lastReadAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Enforce a unique compound index so a user has only one progress document per text
progressSchema.index({ user: 1, text: 1 }, { unique: true });

export default mongoose.model('Progress', progressSchema)