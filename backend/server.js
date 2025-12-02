require("dotenv").config()
const express = require("express")
const http = require("http")
const cors = require("cors")
const cookieParser = require("cookie-parser")
const mongoose = require("./config/db")
const { Server } = require("socket.io")

const authRoutes = require("./routes/authRoutes")
const userRoutes = require("./routes/userRoutes")
const leaveRoutes = require("./routes/leaveRoutes")
const managerRoutes = require("./routes/managerRoutes")
const adminRoutes = require("./routes/adminRoutes")
const calendarRoutes = require("./routes/calendarRoutes")
const payslipRoutes = require("./routes/payslipRoutes")
const swipeRoutes = require("./routes/swipeRoutes")

const app = express()
const server = http.createServer(app)

// CORS
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }))
app.use(express.json())
app.use(cookieParser())

// Socket.IO
const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL }
})
global.io = io

io.on("connection", socket => {
  console.log("Socket connected:", socket.id)
})

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes)
app.use("/api/leaves", leaveRoutes)
app.use("/api/manager", managerRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/calendar", calendarRoutes)
app.use("/api/payslips", payslipRoutes)
app.use("/api/swipe", swipeRoutes)

// Start server
server.listen(process.env.PORT, () =>
  console.log(`Backend running on port: ${process.env.PORT}`)
)
