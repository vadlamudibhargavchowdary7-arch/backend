// backend/controllers/userController.js
const User = require('../models/User')
const cloudinary = require('../config/cloudinary')
const multer = require('multer')
const streamifier = require('streamifier')

exports.getMe = async (req, res) => {
  try {
    const id = req.user?.id
    if (!id) return res.status(401).json({ message: 'Not authenticated' })
    const user = await User.findById(id).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    return res.json(user)
  } catch (err) {
    console.error('getMe', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.getUser = async (req, res) => {
  try {
    const id = req.params.id
    const user = await User.findById(id).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    return res.json(user)
  } catch (err) {
    console.error('getUser', err)
    return res.status(500).json({ message: 'server error' })
  }
}

exports.updateMe = async (req, res) => {
  try {
    const id = req.user?.id
    const payload = req.body
    // prevent role escalation from front-end
    delete payload.role
    delete payload.password
    const user = await User.findByIdAndUpdate(id, payload, { new: true }).select('-password')
    return res.json(user)
  } catch (err) {
    console.error('updateMe', err)
    return res.status(500).json({ message: 'server error' })
  }
}

// Avatar upload using multer memoryStorage and Cloudinary
const upload = multer({ storage: multer.memoryStorage() })
exports.uploadAvatarMiddleware = upload.single('avatar')

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file' })
    const buffer = req.file.buffer

    // upload stream to cloudinary
    const stream = cloudinary.uploader.upload_stream({ folder: 'avatars', resource_type: 'image' }, async (err, result) => {
      if (err) {
        console.error('cloud upload err', err)
        return res.status(500).json({ message: 'upload failed' })
      }
      const user = await User.findByIdAndUpdate(req.user.id, { avatarUrl: result.secure_url }, { new: true }).select('-password')
      return res.json({ avatarUrl: result.secure_url })
    })
    streamifier.createReadStream(buffer).pipe(stream)
  } catch (err) {
    console.error('uploadAvatar', err)
    return res.status(500).json({ message: 'server error' })
  }
}
