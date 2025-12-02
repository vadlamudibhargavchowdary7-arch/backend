// backend/controllers/authController.js
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const User = require('../models/User')
const TokenService = require('../services/tokenService')
const emailService = require('../services/emailService')

const ACCESS_EXP = '15m'
const REFRESH_EXP = '7d'

function signAccess(user) {
  return jwt.sign({ id: user._id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: ACCESS_EXP })
}
function signRefresh(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_EXP })
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' })

    const existing = await User.findOne({ email })
    if (existing) return res.status(409).json({ message: 'User already exists' })

    const hash = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hash, role: role || 'Employee' })
    // In production, consider sending activation email
    return res.status(201).json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (err) {
    console.error('register', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Missing credentials' })

    const user = await User.findOne({ email })
    if (!user) return res.status(401).json({ message: 'Invalid credentials' })

    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' })

    const token = signAccess(user)
    const refreshToken = signRefresh(user)

    // Optionally persist refresh token via tokenService
    try { await TokenService.storeRefreshToken(user._id.toString(), refreshToken) } catch (e) { /* ignore */ }

    return res.json({
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
      token,
      refreshToken
    })
  } catch (err) {
    console.error('login', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body
    if (!refreshToken) return res.status(400).json({ message: 'No refresh token' })

    // Validate token (TokenService may validate/persist)
    try {
      const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)
      const userId = payload.id
      // optional: check TokenService.isValidRefresh(userId, refreshToken)
      const user = await User.findById(userId)
      if (!user) return res.status(404).json({ message: 'User not found' })

      const newToken = signAccess(user)
      const newRefresh = signRefresh(user)
      try { await TokenService.storeRefreshToken(userId.toString(), newRefresh) } catch (e) {}
      return res.json({ token: newToken, refreshToken: newRefresh })
    } catch (err) {
      return res.status(401).json({ message: 'Invalid refresh token' })
    }
  } catch (err) {
    console.error('refresh', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.forgot = async (req, res) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ message: 'Email required' })

    const user = await User.findOne({ email })
    if (!user) {
      // respond 200 to avoid user enumeration
      return res.json({ ok: true })
    }

    // token for reset
    const token = crypto.randomBytes(32).toString('hex')
    // store in TokenService with expiration (15m)
    await TokenService.storeResetToken(user._id.toString(), token, 15 * 60)

    const resetUrl = `${process.env.FRONTEND_URL}/auth/reset/${token}`
    await emailService.sendMail({
      to: user.email,
      subject: 'Password reset',
      text: `Reset your password: ${resetUrl}`
    })

    return res.json({ ok: true })
  } catch (err) {
    console.error('forgot', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.reset = async (req, res) => {
  try {
    const { token } = req.params
    const { password } = req.body
    if (!token || !password) return res.status(400).json({ message: 'Invalid request' })

    const userId = await TokenService.verifyResetToken(token)
    if (!userId) return res.status(400).json({ message: 'Invalid or expired token' })

    const hash = await bcrypt.hash(password, 10)
    await User.findByIdAndUpdate(userId, { password: hash })
    await TokenService.deleteResetToken(token)
    return res.json({ ok: true })
  } catch (err) {
    console.error('reset', err)
    return res.status(500).json({ message: 'server error' })
  }
}

// Optional Google OAuth stub (backend should implement full flow)
exports.googleCallback = async (req, res) => {
  // Expect external passport flow to provide profile in req.user
  try {
    const profile = req.user
    if (!profile) return res.status(400).send('No profile')
    let user = await User.findOne({ email: profile.email })
    if (!user) user = await User.create({ name: profile.name, email: profile.email, role: 'Employee', approved: true })
    const token = signAccess(user)
    const refreshToken = signRefresh(user)
    await TokenService.storeRefreshToken(user._id.toString(), refreshToken)
    // redirect to frontend with tokens (or set cookie)
    const redirect = `${process.env.FRONTEND_URL}/oauth-success?token=${token}&refresh=${refreshToken}`
    res.redirect(redirect)
  } catch (err) {
    console.error('googleCallback', err)
    res.status(500).send('error')
  }
}
