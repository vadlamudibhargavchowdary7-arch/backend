// backend/services/uploadService.js
const fs = require("fs")
const path = require("path")

module.exports = {
  saveLocal(file, dir = "uploads") {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir)
    const filePath = path.join(dir, `${Date.now()}_${file.originalname}`)
    fs.writeFileSync(filePath, file.buffer)
    return filePath
  }
}
