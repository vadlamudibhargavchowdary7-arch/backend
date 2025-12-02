// backend/services/tokenService.js
const crypto = require("crypto")

// In-memory store (replace with Redis in production)
const refreshStore = new Map()         // userId -> refreshToken
const resetStore = new Map()           // token -> { userId, expiresAt }

module.exports = {
  // Refresh tokens
  async storeRefreshToken(userId, token) {
    refreshStore.set(userId, token)
  },

  async isValidRefresh(userId, token) {
    const saved = refreshStore.get(userId)
    return saved === token
  },

  // Reset tokens
  async storeResetToken(userId, token, ttlSeconds = 900) {
    const expiresAt = Date.now() + ttlSeconds * 1000
    resetStore.set(token, { userId, expiresAt })
  },

  async verifyResetToken(token) {
    const rec = resetStore.get(token)
    if (!rec) return null
    if (Date.now() > rec.expiresAt) {
      resetStore.delete(token)
      return null
    }
    return rec.userId
  },

  async deleteResetToken(token) {
    resetStore.delete(token)
  }
}
