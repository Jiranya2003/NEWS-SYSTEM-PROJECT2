// controllers/currentUserController.js
const db = require('../db/db');

const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.userId; // ดึง userId จาก JWT payload

    const [rows] = await db.query(
      `SELECT u.User_Id, u.Username, u.Firstname, u.Lastname, r.Role_Name
       FROM user u
       JOIN role r ON u.Role_Id = r.Role_Id
       WHERE u.User_Id = ?`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('getCurrentUser error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getCurrentUser };