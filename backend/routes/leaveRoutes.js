// backend/routes/leaveRoutes.js
const router = require("express").Router()
const leaveCtrl = require("../controllers/leaveController")
const auth = require("../middleware/auth")

router.get("/", auth, leaveCtrl.getLeaves)
router.post("/", auth, leaveCtrl.applyLeave)
router.put("/:id/approve", auth, leaveCtrl.approveLeave)
router.put("/:id/reject", auth, leaveCtrl.rejectLeave)

module.exports = router
