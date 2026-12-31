import { Router } from 'express'
import mongoose from 'mongoose'
import { requireAuth } from './auth.js'
import Goal from './Goal.js'
import { isDate, toPaise } from './validate.js'

const router = Router()
router.use(requireAuth)

const toClient = (g) => {
  const saved = g.contributions.reduce((n, c) => n + c.amount, 0)
  return {
    id: String(g._id),
    title: g.title,
    targetDate: g.targetDate,
    target: g.target / 100,
    saved: saved / 100,
    remaining: Math.max(g.target - saved, 0) / 100,
    percent: Math.floor((saved * 100) / g.target),
  }
}

const notFound = (res) => res.status(404).json({ message: 'Goal not found' })

router.get('/', async (req, res) => {
  const goals = await Goal.find({ userId: req.userId }).sort({ createdAt: -1 }).lean()
  res.json({ goals: goals.map(toClient) })
})

router.post('/', async (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : ''
  const target = toPaise(req.body?.target)
  const targetDate = req.body?.targetDate || ''
  if (!title || title.length > 80 || !target || (targetDate && !isDate(targetDate))) {
    return res.status(400).json({ message: 'Enter a name and a target above zero' })
  }
  const goal = await Goal.create({ userId: req.userId, title, target, targetDate })
  res.status(201).json({ goal: toClient(goal) })
})

router.post('/:id/contributions', async (req, res) => {
  const amount = toPaise(req.body?.amount)
  if (!amount) return res.status(400).json({ message: 'Enter an amount above zero' })
  if (!mongoose.isValidObjectId(req.params.id)) return notFound(res)
  const goal = await Goal.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { $push: { contributions: { amount } } },
    { returnDocument: 'after' },
  )
  if (!goal) return notFound(res)
  res.json({ goal: toClient(goal) })
})

router.delete('/:id', async (req, res) => {
  const gone =
    mongoose.isValidObjectId(req.params.id) &&
    (await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId }))
  if (!gone) return notFound(res)
  res.status(204).end()
})

export default router
