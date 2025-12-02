// backend/routes/userRoutes.js
const router = require("express").Router()
const userCtrl = require("../controllers/userController")
const auth = require("../middleware/auth")

router.get("/me", auth, userCtrl.getMe)
router.put("/me", auth, userCtrl.updateMe)

router.get("/:id", auth, userCtrl.getUser) // admin/manager allowed
router.put("/:id", auth, userCtrl.updateMe) // optional

// avatar upload
router.post(
  "/me/avatar",
  auth,
  userCtrl.uploadAvatarMiddleware,
  userCtrl.uploadAvatar
)

module.exports = router
