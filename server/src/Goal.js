import mongoose from 'mongoose'

const schema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, maxlength: 80 },
    target: { type: Number, required: true }, // paise
    targetDate: { type: String, default: '' }, // YYYY-MM-DD, optional
    contributions: [{ amount: Number, addedAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true },
)

export default mongoose.model('Goal', schema)
