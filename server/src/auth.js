import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { rateLimit } from 'express-rate-limit'
import User from './User.js'

const router = Router()
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 })

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
})

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email })

function startSession(res, user) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' })
  res.cookie('token', token, { ...cookieOptions(), maxAge: 24 * 60 * 60 * 1000 })
}

// Later routes use this to allow only signed-in users
export function requireAuth(req, res, next) {
  try {
    req.userId = jwt.verify(req.cookies.token, process.env.JWT_SECRET).sub
    next()
  } catch {
    res.status(401).json({ message: 'Please log in' })
  }
}

const text = (value) => (typeof value === 'string' ? value.trim() : '')

router.post('/register', limiter, async (req, res) => {
  const name = text(req.body?.name)
  const email = text(req.body?.email).toLowerCase()
  const password = typeof req.body?.password === 'string' ? req.body.password : ''

  if (!name || name.length > 60 || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'Enter your name and a valid email' })
  }
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Password must be 8 to 72 characters' })
  }

  try {
    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) })
    startSession(res, user)
    res.status(201).json({ user: publicUser(user) })
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'That email is already registered' })
    throw err
  }
})

router.post('/login', limiter, async (req, res) => {
  const email = text(req.body?.email).toLowerCase()
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  const user = await User.findOne({ email })
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Wrong email or password' })
  }
  startSession(res, user)
  res.json({ user: publicUser(user) })
})

router.post('/logout', (req, res) => {
  res.clearCookie('token', cookieOptions()).status(204).end()
})

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId)
  if (!user) return res.status(401).json({ message: 'Please log in' })
  res.json({ user: publicUser(user) })
})

export default router
