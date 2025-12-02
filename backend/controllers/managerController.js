// backend/controllers/managerController.js
const Leave = require('../models/Leave')
const User = require('../models/User')

exports.getTeamCount = async (req, res) => {
  try {
    // naive: count users with manager = req.user.id
    const count = await User.countDocuments({ manager: req.user.id })
    return res.json({ count })
  } catch (err) {
    console.error('getTeamCount', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.getPendingForManager = async (req, res) => {
  try {
    // find leaves at level 1 (awaiting manager)
    const leaves = await Leave.find({ level: 1, status: 'Pending' }).sort({ createdAt: -1 })
    return res.json(leaves)
  } catch (err) {
    console.error('getPendingForManager', err)
    return res.status(500).json({ message: 'server error' })
  }
}
