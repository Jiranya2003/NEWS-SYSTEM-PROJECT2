const db = require('../db/db');
const crypto = require('crypto');

// ดึงผู้ใช้
const getUsers = async (req, res) => {
  const roleFilter = req.query.role;
  const userId = req.user.userId;
  
  let query = `
    SELECT 
      u.*, 
      r.Role_Name,
      COUNT(n.News_Id) AS AssignedNewsCount
    FROM user u
    LEFT JOIN role r ON u.Role_Id = r.Role_Id
    LEFT JOIN news n ON u.User_Id = n.Editor_Id
  `;
  const params = [];

  if (roleFilter) {
    query += ` WHERE r.Role_Name = ?`;
    params.push(roleFilter);
  } else {
    query += ` WHERE r.Role_Name != 'Admin'`;
  }

  query += ` GROUP BY u.User_Id`; // เพิ่มการ Group เพื่อให้ COUNT ทำงานถูก

  try {
    const [results] = await db.query(query, params);
    res.json(results);
  } catch (err) {
    console.error('getUsers error:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
  }
};

// ดึงผู้ใช้จาก EILA ที่ยังไม่มีใน user
const getEilaUsersNotInUser = async (req, res) => {
  const query = `
    SELECT e.Employee_Id, e.Username, e.Firstname, e.Lastname, e.Email, e.Phone
    FROM EILA e
    LEFT JOIN user u ON e.Username = u.Username
    WHERE u.Username IS NULL
  `;

  try {
    const [results] = await db.query(query);
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
  }
};

// เพิ่มผู้ใช้
const addUser = async (req, res) => {
  const { username, firstname, lastname, email, phone, role } = req.body;

  const roleMap = {
    'Editor': 2,
    'Submitter': 3
  };
  const roleId = roleMap[role] || 3;

  const getEilaDataQuery = `
    SELECT Employee_Id, Password 
    FROM eila 
    WHERE Username = ?
  `;

  try {
    const [results] = await db.query(getEilaDataQuery, [username]);

    if (results.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบผู้ใช้นี้ใน eila' });
    }

    const { Employee_Id, Password: hashedPassword } = results[0];

    const insertUserQuery = `
      INSERT INTO user (Username, Firstname, Lastname, Email, Password, Phone, Role_Id, Employee_Id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await db.query(insertUserQuery, [username, firstname, lastname, email, hashedPassword, phone, roleId, Employee_Id]);

    const updateEilaRoleQuery = `
      UPDATE eila SET Role_Id = ? WHERE Employee_Id = ?
    `;
    await db.query(updateEilaRoleQuery, [roleId, Employee_Id]);

    res.status(200).json({ success: true, message: 'เพิ่มผู้ใช้สำเร็จ' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการเพิ่มผู้ใช้' });
  }
};

// อัปเดตผู้ใช้
const updateUser = async (req, res) => {
  const userId = req.params.id;
  const { username, firstname, lastname, email, phone, role } = req.body;
  const roleId = role === 'Editor' ? 2 : 3;

  const sql = `
    UPDATE user 
    SET Username = ?, Firstname = ?, Lastname = ?, Email = ?, Phone = ?, Role_Id = ?
    WHERE User_Id = ?
  `;

  try {
    // ดึง Employee_Id ก่อน
    const [rows] = await db.query(`SELECT Employee_Id FROM user WHERE User_Id = ?`, [userId]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้ที่ต้องการอัปเดต' });
    }

    const employeeId = rows[0].Employee_Id;

    // อัปเดตข้อมูลใน user
    await db.query(sql, [username, firstname, lastname, email, phone, roleId, userId]);

    // อัปเดต Role_Id ใน eila
    await db.query(`UPDATE eila SET Role_Id = ? WHERE Employee_Id = ?`, [roleId, employeeId]);

    res.json({ message: 'อัปเดตผู้ใช้สำเร็จ' });
  } catch (err) {
    console.error('updateUser error:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการอัปเดตผู้ใช้' });
  }
};

// ลบผู้ใช้
const deleteUser = async (req, res) => {
  const { id } = req.params;

try {
    // ดึง Employee_Id จาก user ก่อนลบ
    const [userRows] = await db.query(`SELECT Employee_Id FROM user WHERE User_Id = ?`, [id]);

    if (userRows.length === 0) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้ที่ต้องการลบ' });
    }

    const employeeId = userRows[0].Employee_Id;

    // ลบข้อมูลผู้ใช้
    await db.query(`DELETE FROM user WHERE User_Id = ?`, [id]);

    // อัปเดต role_id ใน eila เป็น NULL
    await db.query(`UPDATE eila SET Role_Id = NULL WHERE Employee_Id = ?`, [employeeId]);

    res.json({ message: 'ลบสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: 'ลบผู้ใช้ล้มเหลว' });
  }
};

// ดึงรายชื่อ editor พร้อมนับจำนวนข่าวที่ assign
const getEditorsWithActiveNewsCount = async (req, res) => {
  try {
    const sql = `
      SELECT 
        u.User_Id, u.Firstname, u.Lastname,
        COUNT(n.News_Id) AS AssignedNewsCount
      FROM user u
      LEFT JOIN news n 
        ON u.User_Id = n.Editor_Id 
        AND n.Status_Id != 6   -- ยกเว้นข่าวที่ 'เสร็จสิ้น'
      WHERE u.Role_Id = ?       -- สมมติ Role_Id สำหรับ Editor
      GROUP BY u.User_Id
      ORDER BY AssignedNewsCount DESC, u.Firstname
    `;

    // สมมติ roleId ของ editor คือ 2 (เปลี่ยนตามจริง)
    const editorRoleId = 2;

    const [rows] = await db.query(sql, [editorRoleId]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching editors with active news count:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูล editor' });
  }
};

module.exports = { getUsers, getEilaUsersNotInUser, addUser, updateUser, deleteUser, getEditorsWithActiveNewsCount };