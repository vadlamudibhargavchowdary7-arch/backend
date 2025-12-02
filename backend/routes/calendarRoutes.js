// backend/routes/calendarRoutes.js
const router = require("express").Router()
const calendarCtrl = require("../controllers/calendarController")
const auth = require("../middleware/auth")

router.get("/holidays", auth, calendarCtrl.getHolidays)
router.get("/team", auth, calendarCtrl.getTeamCalendar)

module.exports = router
