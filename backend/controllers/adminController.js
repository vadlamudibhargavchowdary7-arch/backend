// backend/controllers/adminController.js
const User = require('../models/User')
const Leave = require('../models/Leave')
const Policy = require('../models/Policy')
const emailService = require('../services/emailService')

exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments()
    const pendingLeaves = await Leave.countDocuments({ status: 'Pending' })
    const approvedLeaves = await Leave.countDocuments({ status: 'Approved' })
    return res.json({ totalUsers, pendingLeaves, approvedLeaves })
  } catch (err) {
    console.error('getStats', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.getPendingApprovals = async (req, res) => {
  try {
    const leaves = await Leave.find({ level: 2, status: 'Pending' }).sort({ createdAt: -1 })
    return res.json(leaves)
  } catch (err) {
    console.error('getPendingApprovals', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.listUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    return res.json(users)
  } catch (err) {
    console.error('listUsers', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.createUser = async (req, res) => {
  try {
    const { name, email, role } = req.body
    const existing = await User.findOne({ email })
    if (existing) return res.status(409).json({ message: 'User exists' })
    const tempPass = Math.random().toString(36).slice(-8)
    const bcrypt = require('bcryptjs')
    const hash = await bcrypt.hash(tempPass, 10)
    const user = await User.create({ name, email, role: role || 'Employee', password: hash, approved: true })
    // send email with credentials
    await emailService.sendMail({ to: email, subject: 'Account created', text: `Account created. Email: ${email} Password: ${tempPass}` })
    return res.status(201).json(user)
  } catch (err) {
    console.error('createUser', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.approveUser = async (req, res) => {
  try {
    const id = req.params.id
    const user = await User.findByIdAndUpdate(id, { approved: true }, { new: true }).select('-password')
    return res.json(user)
  } catch (err) {
    console.error('approveUser', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.listPolicies = async (req, res) => {
  try {
    const policies = await Policy.find().sort({ title: 1 })
    return res.json(policies)
  } catch (err) {
    console.error('listPolicies', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.createPolicy = async (req, res) => {
  try {
    const { title, limit } = req.body
    const p = await Policy.create({ title, limit })
    return res.status(201).json(p)
  } catch (err) {
    console.error('createPolicy', err)
    return res.status(500).json({ message: 'server error' })
  }
}
