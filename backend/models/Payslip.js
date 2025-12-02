const mongoose = require("mongoose")

const PayslipSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  month: String,
  year: Number,
  netSalary: Number,
  fileUrl: String
})

module.exports = mongoose.model("Payslip", PayslipSchema)
