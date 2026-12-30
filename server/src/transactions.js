import { Router } from 'express'
import mongoose from 'mongoose'
import { requireAuth } from './auth.js'
import Transaction, { CATEGORIES, METHODS } from './Transaction.js'

const router = Router()
router.use(requireAuth)

const isDate = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v)
}

// Returns clean fields, or null if anything is invalid
function parse(body = {}) {
  const { type, category, date, paymentMethod, description = '' } = body
  const amount = Math.round(Number(body.amount) * 100)
  const valid =
    Object.hasOwn(CATEGORIES, type) &&
    CATEGORIES[type].includes(category) &&
    METHODS.includes(paymentMethod) &&
    isDate(date) &&
    typeof description === 'string' &&
    Number.isSafeInteger(amount) && amount > 0 && amount <= 1e11
  return valid ? { type, category, date, paymentMethod, amount, description: description.trim().slice(0, 200) } : null
}

const toClient = (t) => ({
  id: String(t._id), type: t.type, category: t.category, date: t.date,
  description: t.description, paymentMethod: t.paymentMethod, amount: t.amount / 100,
})

router.get('/', async (req, res) => {
  const { from, to, type, category } = req.query
  const filter = { userId: req.userId }
  if (isDate(from)) filter.date = { $gte: from }
  if (isDate(to)) filter.date = { ...filter.date, $lte: to }
  if (typeof type === 'string' && Object.hasOwn(CATEGORIES, type)) filter.type = type
  if (typeof category === 'string' && category) filter.category = category
  const list = await Transaction.find(filter).sort({ date: -1, createdAt: -1 }).lean()
  res.json({ transactions: list.map(toClient) })
})

router.get('/summary', async (req, res) => {
  const month = /^\d{4}-\d{2}$/.test(req.query.month) ? req.query.month : new Date().toISOString().slice(0, 7)
  const all = await Transaction.find({ userId: req.userId }).sort({ date: -1, createdAt: -1 }).lean()
  const sum = (list, type) => list.filter((t) => t.type === type).reduce((n, t) => n + t.amount, 0)
  const monthly = all.filter((t) => t.date.startsWith(month))
  const income = sum(monthly, 'income')
  const expenses = sum(monthly, 'expense')
  res.json({
    balance: (sum(all, 'income') - sum(all, 'expense')) / 100, // opening balance is zero
    income: income / 100,
    expenses: expenses / 100,
    savings: (income - expenses) / 100,
    recent: monthly.slice(0, 5).map(toClient),
  })
})

router.post('/', async (req, res) => {
  const data = parse(req.body)
  if (!data) return res.status(400).json({ message: 'Check the amount, category and date' })
  const created = await Transaction.create({ ...data, userId: req.userId })
  res.status(201).json({ transaction: toClient(created) })
})

const notFound = (res) => res.status(404).json({ message: 'Transaction not found' })

router.put('/:id', async (req, res) => {
  const data = parse(req.body)
  if (!data) return res.status(400).json({ message: 'Check the amount, category and date' })
  if (!mongoose.isValidObjectId(req.params.id)) return notFound(res)
  // Matching on userId stops anyone editing another user's record
  const updated = await Transaction.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId }, data, { returnDocument: 'after' },
  )
  if (!updated) return notFound(res)
  res.json({ transaction: toClient(updated) })
})

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return notFound(res)
  const gone = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId })
  if (!gone) return notFound(res)
  res.status(204).end()
})

export default router
