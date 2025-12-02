const mongoose = require("mongoose")

const LeaveSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  userName: String,
  type: String,
  startDate: Date,
  endDate: Date,
  days: Number,
  reason: String,

  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending"
  },

  level: { type: Number, default: 1 }, // 1: Manager → 2: Admin

  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model("Leave", LeaveSchema)
