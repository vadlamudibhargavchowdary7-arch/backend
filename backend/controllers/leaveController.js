// backend/controllers/leaveController.js
const Leave = require('../models/Leave')
const User = require('../models/User')
const dayjs = require('dayjs')
const emailService = require('../services/emailService')

/**
 * POST /api/leaves
 * body: { type, startDate, endDate, reason, days, userId (optional) }
 */
exports.applyLeave = async (req, res) => {
  try {
    const payload = req.body
    // attach user from token if not provided
    const userId = req.user?.id || payload.userId
    const user = await User.findById(userId)
    if (!user) return res.status(400).json({ message: 'Invalid user' })

    const days = payload.days || Math.max(1, Math.round((new Date(payload.endDate) - new Date(payload.startDate)) / (1000*60*60*24) + 1))
    const leave = await Leave.create({
      userId: user._id,
      userName: user.name,
      type: payload.type,
      startDate: payload.startDate,
      endDate: payload.endDate,
      days,
      reason: payload.reason,
      level: 1,
      status: 'Pending'
    })

    // notify manager via socket
    if (global.io) global.io.emit('notification', { type: 'leave_applied', leaveId: leave._id, message: `Leave applied by ${user.name}` })

    return res.status(201).json(leave)
  } catch (err) {
    console.error('applyLeave', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.getLeaves = async (req, res) => {
  try {
    const { mine, pendingFor } = req.query
    const q = {}
    if (mine === 'true' || mine === true) {
      q.userId = req.user?.id
    }
    if (pendingFor) {
      if (pendingFor === 'manager') q.status = 'Pending'
      // additional server-side filtering can be enhanced
    }
    const leaves = await Leave.find(q).sort({ createdAt: -1 })
    return res.json(leaves)
  } catch (err) {
    console.error('getLeaves', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.approveLeave = async (req, res) => {
  try {
    const id = req.params.id
    const approverId = req.user?.id
    const leave = await Leave.findById(id)
    if (!leave) return res.status(404).json({ message: 'Not found' })
    // If manager approves, move to admin level if required
    if (leave.level === 1) {
      // promote to level 2 (admin) or directly approve based on company rules.
      // Here: mark as Approved only if approver is admin; if manager: escalate
      const approver = await User.findById(approverId)
      if (!approver) return res.status(403).json({ message: 'Approver not valid' })

      if (approver.role === 'Manager') {
        // escalate to admin (level 2)
        leave.level = 2
        // you might add an approvals array; simplified here
        leave.status = 'Pending'
        await leave.save()
        if (global.io) global.io.emit('notification', { type: 'leave_escalated', leaveId: leave._id, message: `Leave escalated to admin for ${leave.userName}` })
        return res.json(leave)
      } else if (approver.role === 'Admin') {
        // admin directly approves
        leave.status = 'Approved'
        await leave.save()
        if (global.io) global.io.emit('notification', { type: 'leave_approved', leaveId: leave._id, message: `Leave approved for ${leave.userName}` })
        // email notify
        const user = await User.findById(leave.userId)
        if (user?.email) {
          await emailService.sendMail({ to: user.email, subject: 'Leave approved', text: `Your leave has been approved.` })
        }
        return res.json(leave)
      } else {
        return res.status(403).json({ message: 'Only Manager/Admin can approve' })
      }
    } else if (leave.level === 2) {
      // admin approval path
      const approver = await User.findById(approverId)
      if (approver.role !== 'Admin') return res.status(403).json({ message: 'Only admin can approve' })
      leave.status = 'Approved'
      await leave.save()
      if (global.io) global.io.emit('notification', { type: 'leave_approved', leaveId: leave._id, message: `Leave approved for ${leave.userName}` })
      const user = await User.findById(leave.userId)
      if (user?.email) await emailService.sendMail({ to: user.email, subject: 'Leave approved', text: `Your leave has been approved.` })
      return res.json(leave)
    } else {
      return res.status(400).json({ message: 'Invalid leave state' })
    }
  } catch (err) {
    console.error('approveLeave', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.rejectLeave = async (req, res) => {
  try {
    const id = req.params.id
    const approverId = req.user?.id
    const leave = await Leave.findById(id)
    if (!leave) return res.status(404).json({ message: 'Not found' })

    leave.status = 'Rejected'
    await leave.save()

    if (global.io) global.io.emit('notification', { type: 'leave_rejected', leaveId: leave._id, message: `Leave rejected for ${leave.userName}` })

    const user = await User.findById(leave.userId)
    if (user?.email) await emailService.sendMail({ to: user.email, subject: 'Leave rejected', text: `Your leave has been rejected.` })

    return res.json(leave)
  } catch (err) {
    console.error('rejectLeave', err)
    return res.status(500).json({ message: 'server error' })
  }
}
