const mongoose = require("mongoose")

const HolidaySchema = new mongoose.Schema({
  date: String,
  name: String
})

module.exports = mongoose.model("Holiday", HolidaySchema)
