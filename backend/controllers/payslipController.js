// backend/controllers/payslipController.js
const Payslip = require('../models/Payslip')
const path = require('path')
const fs = require('fs')

exports.listPayslips = async (req, res) => {
  try {
    const userId = req.user?.id
    // Admin can pass userId param; otherwise use logged in user
    const q = req.query.userId ? { userId: req.query.userId } : { userId }
    const slips = await Payslip.find(q).sort({ year: -1, month: -1 })
    return res.json(slips)
  } catch (err) {
    console.error('listPayslips', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.downloadPayslip = async (req, res) => {
  try {
    const id = req.params.id
    const slip = await Payslip.findById(id)
    if (!slip) return res.status(404).json({ message: 'Not found' })
    // If fileUrl is a URL, proxy it; else serve from local path
    if (slip.fileUrl && slip.fileUrl.startsWith('http')) {
      return res.redirect(slip.fileUrl)
    }
    // else assume local file path stored in fileUrl
    const full = path.resolve(slip.fileUrl)
    if (!fs.existsSync(full)) return res.status(404).json({ message: 'File missing' })
    res.download(full)
  } catch (err) {
    console.error('downloadPayslip', err)
    return res.status(500).json({ message: 'server error' })
  }
}
