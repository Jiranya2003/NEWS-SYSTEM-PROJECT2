const nodemailer = require('nodemailer');
require('dotenv').config();

// ตั้งค่า transporter สำหรับเชื่อมต่อกับ Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail', // บอก Nodemailer ว่าเราจะใช้ Gmail
  auth: {
    user: process.env.GMAIL_USER,       // อีเมล Gmail ของคุณ
    pass: process.env.GMAIL_APP_PASSWORD, // รหัสผ่านสำหรับแอปที่คุณสร้าง
  },
});

/**
 * ฟังก์ชันสำหรับส่งอีเมล
 * @param {string} to - อีเมลผู้รับ
 * @param {string} subject - หัวข้ออีเมล
 * @param {string} html - เนื้อหาอีเมล (ในรูปแบบ HTML)
 */
const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: `"[บริการฝากข่าวประชาสัมพันธ์]" <${process.env.GMAIL_USER}>`, // ชื่อผู้ส่ง และอีเมล Gmail ของคุณ
      to: to,
      subject: subject,
      html: html,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    // หากมีปัญหา ส่วนใหญ่มักเกิดจากการตั้งค่า auth ผิด
    console.error(`Error sending email to ${to}:`, error);
  }
};

module.exports = sendEmail;