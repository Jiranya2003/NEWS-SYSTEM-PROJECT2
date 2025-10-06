const cron = require('node-cron');
const db = require('../db/db'); // Path ไปยังไฟล์เชื่อมต่อ DB ของคุณ
const sendEmail = require('./emailService'); // Path ไปยัง email service

// ให้ Cron Job ทำงานทุกวันตอน 8 โมงเช้า
const startDeadlineChecker = () => {
  cron.schedule('0 8 * * *', async () => {
    console.log('Running deadline checker cron job...');

    try {
      // --- 1. ค้นหางานที่ Overdue ---
      const [overdueTasks] = await db.query(`
        SELECT n.News_Name, u.Email AS EditorEmail
        FROM news n
        JOIN user u ON n.Editor_Id = u.User_Id
        WHERE n.Deadline < CURDATE() AND n.Status_Id NOT IN (5, 6)
      `);

      // ส่งอีเมลแจ้งเตือนงาน Overdue
      for (const task of overdueTasks) {
        const subject = `[Overdue] งานข่าว "${task.News_Name}" เลยกำหนดส่งแล้ว`;
        const html = `<h1>แจ้งเตือนงานเลยกำหนดส่ง</h1><p>งานข่าว "${task.News_Name}" ของคุณได้เลยกำหนดส่งแล้ว กรุณาเร่งดำเนินการ</p>`;
        sendEmail(task.EditorEmail, subject, html);
      }

      // --- 2. ค้นหางานที่ใกล้ถึง Deadline (เช่น เหลือ 1 วัน) ---
      const [dueSoonTasks] = await db.query(`
        SELECT n.News_Name, u.Email AS EditorEmail
        FROM news n
        JOIN user u ON n.Editor_Id = u.User_Id
        WHERE n.Deadline = CURDATE() + INTERVAL 1 DAY AND n.Status_Id NOT IN (5, 6)
      `);

      // ส่งอีเมลแจ้งเตือนงานใกล้ถึงกำหนด
      for (const task of dueSoonTasks) {
        const subject = `[Reminder] งานข่าว "${task.News_Name}" จะครบกำหนดส่งในวันพรุ่งนี้`;
        const html = `<h1>แจ้งเตือนงานใกล้ครบกำหนด</h1><p>งานข่าว "${task.News_Name}" ของคุณจะครบกำหนดส่งในวันพรุ่งนี้</p>`;
        sendEmail(task.EditorEmail, subject, html);
      }

    } catch (err) {
      console.error('Error running deadline checker cron job:', err);
    }
  });
};

module.exports = { startDeadlineChecker };