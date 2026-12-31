import { Router } from 'express'
import mongoose from 'mongoose'
import { requireAuth } from './auth.js'
import Budget from './Budget.js'
import Transaction, { CATEGORIES } from './Transaction.js'
import { isMonth, toPaise } from './validate.js'

const router = Router()
router.use(requireAuth)

router.get('/', async (req, res) => {
  const { month } = req.query
  if (!isMonth(month)) return res.status(400).json({ message: 'Choose a month' })
  const [budgets, expenses] = await Promise.all([
    Budget.find({ userId: req.userId, month }).sort({ category: 1 }).lean(),
    // month is checked above, so it is safe to use in the pattern
    Transaction.find({ userId: req.userId, type: 'expense', date: { $regex: `^${month}` } }).lean(),
  ])
  res.json({
    budgets: budgets.map((b) => {
      // Spent is calculated from transactions every time, never stored
      const spent = expenses.filter((t) => t.category === b.category).reduce((n, t) => n + t.amount, 0)
      return {
        id: String(b._id),
        category: b.category,
        limit: b.limit / 100,
        spent: spent / 100,
        remaining: (b.limit - spent) / 100,
        percent: Math.floor((spent * 100) / b.limit),
      }
    }),
  })
})

// Creates a budget, or updates the limit if one already exists
router.put('/', async (req, res) => {
  const { month, category } = req.body ?? {}
  const limit = toPaise(req.body?.limit)
  if (!isMonth(month) || !CATEGORIES.expense.includes(category) || !limit) {
    return res.status(400).json({ message: 'Enter a limit above zero' })
  }
  await Budget.updateOne({ userId: req.userId, month, category }, { limit }, { upsert: true })
  res.status(204).end()
})

router.delete('/:id', async (req, res) => {
  const gone =
    mongoose.isValidObjectId(req.params.id) &&
    (await Budget.findOneAndDelete({ _id: req.params.id, userId: req.userId }))
  if (!gone) return res.status(404).json({ message: 'Budget not found' })
  res.status(204).end()
})

export default router
