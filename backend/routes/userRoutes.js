const express = require('express');
const router = express.Router();
const userController = require("../controllers/userController");
const authenticateToken = require("../middleware/authMiddleware");
const updateNewsHandler = (req, res) => {

res.send('News updated successfully!');};
router.put('/update-news', updateNewsHandler);

// --- User Management Routes ---
router.get("/", authenticateToken, userController.getUsers);      // ดึงข้อมูลผู้ใช้ทั้งหมด    
router.get("/eila-not-in-user", authenticateToken, userController.getEilaUsersNotInUser);     // API ใหม่เพื่อดึงผู้ใช้จาก EILA ที่ยังไม่อยู่ในตาราง User
router.post("/", authenticateToken, userController.addUser);      // เพิ่มผู้ใช้ใหม่          
router.put("/:id", authenticateToken, userController.updateUser); // แก้ไขข้อมูลผู้ใช้
router.delete("/:id", authenticateToken, userController.deleteUser);  // ลบผู้ใช้
router.get('/editors/active-news-count', authenticateToken, userController.getEditorsWithActiveNewsCount);  // ดึงรายชื่อ editor พร้อมนับจำนวนข่าวที่ assign
// router.get("/me", authenticateToken, userController.getProfile);


module.exports = router;