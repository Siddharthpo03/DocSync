const nodemailer = require('nodemailer');

const hasEmailConfig = process.env.EMAIL_USER && process.env.EMAIL_PASS;

const transporter = hasEmailConfig
  ? nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })
  : null;

async function sendOTP(to, otp) {
  if (!transporter) {
    console.log(`[DEV] Email not configured. OTP for ${to}: ${otp}`);
    return { messageId: 'dev-skip' };
  }
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject: 'DocSync OTP',
      text: `Your OTP for DocSync is ${otp}`
    });
    return info;
  } catch (err) {
    if (err.code === 'EAUTH') {
      console.warn('[Email] Gmail auth failed (use App Password, not regular password). OTP logged below.');
    }
    console.log(`[DEV] Email send failed. OTP for ${to}: ${otp}`);
    return { messageId: 'dev-fallback' };
  }
}

async function sendDoctorAfterHoursRequest(doctorEmail, studentName, studentEmail, studentRoll) {
  if (!transporter) {
    console.log(`[DEV] After-hours request: ${studentName} (${studentEmail}) → Dr. ${doctorEmail}`);
    return { messageId: 'dev-skip' };
  }
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: doctorEmail,
      subject: `DocSync: After-hours consultation request from ${studentName}`,
      text: `A student has requested a consultation outside regular hours.\n\nStudent: ${studentName}\nEmail: ${studentEmail}\nRoll: ${studentRoll || 'N/A'}\n\nIf you are free, you may reach out to the student directly.`
    });
    return info;
  } catch (err) {
    console.log(`[DEV] After-hours email failed. Student: ${studentName}, Doctor: ${doctorEmail}`);
    return { messageId: 'dev-fallback' };
  }
}

module.exports = { sendOTP, sendDoctorAfterHoursRequest };
