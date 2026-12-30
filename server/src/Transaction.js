import mongoose from 'mongoose'

export const CATEGORIES = {
  income: ['Salary', 'Allowance', 'Freelance', 'Other'],
  expense: ['Food', 'Travel', 'Bills', 'Shopping', 'Health', 'Education', 'Other'],
}
export const METHODS = ['Cash', 'UPI', 'Card', 'Bank transfer']

const schema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    amount: { type: Number, required: true }, // stored in paise to avoid rounding errors
    category: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    description: { type: String, default: '', maxlength: 200 },
    paymentMethod: { type: String, enum: METHODS, default: 'UPI' },
  },
  { timestamps: true },
)

export default mongoose.model('Transaction', schema)
