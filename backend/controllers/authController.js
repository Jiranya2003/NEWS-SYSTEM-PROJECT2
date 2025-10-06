// controllers/authController.js
const jwt = require("jsonwebtoken");
const md5 = require("md5");
const db = require("../db/db");

const loginUser = async (req, res) => {
  const { username, password } = req.body;

  try {
    // เข้ารหัส password ที่ป้อนเข้ามา
    const hashedPassword = md5(password);

    // ค้นหา user
    const [rows] = await db.query(
      'SELECT * FROM user WHERE Username = ? AND Password = ?',
      [username, hashedPassword]
    );

    //ไม่เจอผู้ใช้จาก db
    if (rows.length === 0) {
      return res.status(401).json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }

    const user = rows[0];

    const token = jwt.sign(
      { userId: user.User_Id, username: user.Username, roleId: user.Role_Id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }   // กำหนดให้ token หมดอายุใน 1 วัน
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        userId: user.User_Id,
        username: user.Username,
        firstname: user.Firstname,
        lastname: user.Lastname,
        roleId: user.Role_Id,
      },
    });
  } catch (err) {
    console.error("Login error: ", err);
    res.status(500).json({ error: 'Database error' });
  }
};

module.exports = { loginUser };