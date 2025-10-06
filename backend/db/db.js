const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',        // หรือ IP เครื่อง Database
  user: 'root',             // ชื่อผู้ใช้ MySQL (ปกติคือ root)
  password: '',             // รหัสผ่านของ user (เว้นว่างถ้ายังไม่ได้ตั้ง)
  database: 'news_system',  // ชื่อฐานข้อมูลของคุณ
  charset: 'utf8mb4',        // รองรับภาษาไทย
  waitForConnections: true,
  connectionLimit: 10, 
  queueLimit: 0
});

module.exports = pool;