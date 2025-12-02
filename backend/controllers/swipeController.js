// backend/controllers/swipeController.js
const Swipe = require('../models/Swipe')

exports.getTeamSwipe = async (req, res) => {
  try {
    // naive: return last 30 entries
    const rows = await Swipe.find().sort({ date: -1 }).limit(200)
    return res.json(rows)
  } catch (err) {
    console.error('getTeamSwipe', err)
    return res.status(500).json({ message: 'server error' })
  }
}

// optional: add swipe record (manual)
exports.createSwipe = async (req, res) => {
  try {
    const { userId, date, inTime, outTime, workTime } = req.body
    const rec = await Swipe.create({ userId, date: date ? new Date(date) : new Date(), inTime, outTime, workTime })
    return res.status(201).json(rec)
  } catch (err) {
    console.error('createSwipe', err)
    return res.status(500).json({ message: 'server error' })
  }
}
