// backend/routes/payslipRoutes.js
const router = require("express").Router()
const ctrl = require("../controllers/payslipController")
const auth = require("../middleware/auth")

router.get("/", auth, ctrl.listPayslips)
router.get("/:id/download", auth, ctrl.downloadPayslip)

module.exports = router
