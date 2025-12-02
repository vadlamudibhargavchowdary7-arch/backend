// backend/routes/managerRoutes.js
const router = require("express").Router()
const managerCtrl = require("../controllers/managerController")
const auth = require("../middleware/auth")
const role = require("../middleware/role")

router.get("/team-count", auth, role("Manager"), managerCtrl.getTeamCount)
router.get("/pending-requests", auth, role("Manager"), managerCtrl.getPendingForManager)

module.exports = router
