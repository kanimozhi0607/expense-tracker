import express from 'express'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import authRoutes from './auth.js'
import transactionRoutes from './transactions.js'

const app = express()
app.use(helmet())
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())
app.use('/api/auth', authRoutes)
app.use('/api/transactions', transactionRoutes)

app.use((err, req, res, next) => {
  if (!err.status) console.error(err)
  res.status(err.status || 500).json({ message: err.status ? 'Invalid request' : 'Something went wrong' })
})

export default app
