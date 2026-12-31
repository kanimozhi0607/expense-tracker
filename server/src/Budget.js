import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: String, required: true }, // YYYY-MM
  category: { type: String, required: true },
  limit: { type: Number, required: true }, // paise
})

// One budget per user, month and category
schema.index({ userId: 1, month: 1, category: 1 }, { unique: true })

export default mongoose.model('Budget', schema)
