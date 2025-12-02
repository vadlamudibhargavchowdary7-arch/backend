// backend/routes/authRoutes.js
const router = require("express").Router()
const auth = require("../controllers/authController")

// public
router.post("/register", auth.register)
router.post("/login", auth.login)
router.post("/refresh", auth.refresh)
router.post("/forgot", auth.forgot)
router.post("/reset/:token", auth.reset)

// For Google OAuth callback (if used)
router.get("/google/callback", auth.googleCallback)

module.exports = router
