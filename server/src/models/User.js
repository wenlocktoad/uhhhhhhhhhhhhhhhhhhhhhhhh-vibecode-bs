import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 24 },
    passwordHash: { type: String, required: true },
    highScore: { type: Number, default: 0 },
    savedProgress: {
      wave: { type: Number, default: 1 },
      gold: { type: Number, default: 0 },
      lives: { type: Number, default: 0 },
      towers: { type: Array, default: [] },
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);