const mongoose = require("mongoose")

const SwipeSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  date: Date,
  inTime: String,
  outTime: String,
  workTime: String
})

module.exports = mongoose.model("Swipe", SwipeSchema)
