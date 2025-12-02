const mongoose = require("mongoose")

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ["Employee", "Manager", "Admin"], default: "Employee" },
  department: String,
  teamSize: Number,
  avatarUrl: String,
  approved: { type: Boolean, default: false }
})

module.exports = mongoose.model("User", UserSchema)
