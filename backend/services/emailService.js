// backend/services/emailService.js
const nodemailer = require("nodemailer")

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
})

module.exports = {
  async sendMail({ to, subject, text, html }) {
    return transporter.sendMail({
      from: '"Leave Management" <no-reply@lms.com>',
      to,
      subject,
      text,
      html
    })
  }
}
