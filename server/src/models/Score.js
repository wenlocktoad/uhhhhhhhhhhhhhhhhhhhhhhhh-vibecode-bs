import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    wave: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { timestamps: true }
);

scoreSchema.index({ score: -1, wave: -1 });

export default mongoose.model('Score', scoreSchema);