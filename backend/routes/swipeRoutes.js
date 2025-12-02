// backend/routes/swipeRoutes.js
const router = require("express").Router()
const ctrl = require("../controllers/swipeController")
const auth = require("../middleware/auth")

router.get("/team", auth, ctrl.getTeamSwipe)
router.post("/", auth, ctrl.createSwipe)

module.exports = router
