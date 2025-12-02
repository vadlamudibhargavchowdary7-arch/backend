const mongoose = require("mongoose")

const PolicySchema = new mongoose.Schema({
  title: String,
  limit: Number
})

module.exports = mongoose.model("Policy", PolicySchema)
