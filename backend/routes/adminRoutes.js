// backend/routes/adminRoutes.js
const router = require("express").Router()
const adminCtrl = require("../controllers/adminController")
const auth = require("../middleware/auth")
const role = require("../middleware/role")

router.get("/stats", auth, role("Admin"), adminCtrl.getStats)
router.get("/pending-leave-approvals", auth, role("Admin"), adminCtrl.getPendingApprovals)

router.get("/users", auth, role("Admin"), adminCtrl.listUsers)
router.post("/users", auth, role("Admin"), adminCtrl.createUser)
router.post("/users/:id/approve", auth, role("Admin"), adminCtrl.approveUser)

router.get("/policies", auth, role("Admin"), adminCtrl.listPolicies)
router.post("/policies", auth, role("Admin"), adminCtrl.createPolicy)

module.exports = router
