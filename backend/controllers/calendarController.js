// backend/controllers/calendarController.js
const Holiday = require('../models/Holiday')
const Leave = require('../models/Leave')

exports.getHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.find().sort({ date: 1 })
    return res.json(holidays)
  } catch (err) {
    console.error('getHolidays', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.getTeamCalendar = async (req, res) => {
  try {
    const { today } = req.query
    const q = {}
    if (today === 'true') {
      const now = new Date()
      q.startDate = { $lte: now }
      q.endDate = { $gte: now }
    }
    const leaves = await Leave.find(q).populate('userId', 'name')
    const events = leaves.map(l => ({
      _id: l._id,
      userId: l.userId?._id,
      userName: l.userName,
      type: l.type,
      startDate: l.startDate,
      endDate: l.endDate,
      status: l.status
    }))
    return res.json(events)
  } catch (err) {
    console.error('getTeamCalendar', err)
    return res.status(500).json({ message: 'server error' })
  }
}
