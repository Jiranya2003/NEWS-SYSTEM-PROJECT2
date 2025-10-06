// src/pages/Admin/AdminPermission.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../Sidebar';
import '../../css/admin.css';

const AdminPermission = () => {
  const [users, setUsers] = useState([]);   // เก็บข้อมูลผู้ใช้ที่มีอยู่ในระบบ
  const [showForm, setShowForm] = useState(false);    // ใช้ในการแสดง/ซ่อนฟอร์มการเพิ่มหรือแก้ไขผู้ใช้
  const [editingUserId, setEditingUserId] = useState(null);   // เก็บ ID ของผู้ใช้ที่กำลังแก้ไข

  // เก็บข้อมูลฟอร์มผู้ใช้
  const [formData, setFormData] = useState({
    username: '',
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    password: '',
    role: 'Editor',
  });

  // เก็บข้อมูลผู้ใช้จาก eila ที่ยังไม่อยู่ในตาราง User
  const [eilaUsers, setEilaUsers] = useState([]);
  // เก็บผู้ใช้ที่เลือกจาก eila
  const [selectedEilaUser, setSelectedEilaUser] = useState(null);

  const token = localStorage.getItem('token');

  // ดึงข้อมูลผู้ใช้ทั้งหมดจาก API
  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers(res.data); // เก็บข้อมูลผู้ใช้ใน state user
    } catch (err) {
      console.error('โหลดรายชื่อผู้ใช้ไม่สำเร็จ', err);
    }
  };

  // ดึงข้อมูลผู้ใช้จาก EILA ที่ยังไม่ถูกเพิ่มไปในตาราง User
  const fetchEilaUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users/eila-not-in-user', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setEilaUsers(res.data); // เก็บข้อมูลผู้ใช้จาก EILA
    } catch (err) {
      console.error('โหลดรายชื่อ EILA ไม่สำเร็จ', err);
    }
  };

  // ดึงข้อมูลผู้ใช้(ตารางuser)และผู้ใช้จาก EILA ทุกครั้งที่ Component นี้โหลด
  useEffect(() => {
    fetchUsers();
    fetchEilaUsers();
  }, []);

  // ใช้ในการเปลี่ยนแปลงค่าของฟอร์ม
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ใช้ในการแสดงฟอร์มการเพิ่มผู้ใช้ใหม่
  const handleShowAddForm = () => {
    setShowForm(true); // เปิดฟอร์ม
    setEditingUserId(null); // ไม่มีการแก้ไขผู้ใช้
    setFormData({
      username: '',
      firstname: '',
      lastname: '',
      email: '',
      phone: '',
      password: '',
      role: 'Editor',
    });
    setSelectedEilaUser(null); // ลบข้อมูลผู้ใช้จาก EILA ที่เลือก
    fetchEilaUsers(); // รีเฟรชข้อมูลจาก EILA
  };

  // ใช้ในการรเลือกผู้ใช้จาก EILA
  const handleSelectEilaUser = (e) => {
    const empId = e.target.value; // ID ของผู้ใช้ที่เลือก
    const user = eilaUsers.find((u) => u.Employee_Id.toString() === empId);

    if (user) {
      setSelectedEilaUser(user); // เก็บข้อมูลผู้ใช้ที่เลือก
      setFormData({   //ข้อมูบจาก eila
        username: user.Username,
        firstname: user.Firstname || '',
        lastname: user.Lastname || '',
        email: user.Email || '',
        phone: user.Phone || '',
        password: user.Password || '', 
        role: 'Editor', // กำหนด Role ที่จะเลือกเป็น 'Editor'
      });
    } else {
      setSelectedEilaUser(null); // ถ้าไม่ได้เลือกผู้ใช้จาก EILA ก็ล้างข้อมูล
      setFormData({
        username: '',
        firstname: '',
        lastname: '',
        email: '',
        phone: '',
        password: '',
        role: 'Editor',
      });
    }
  };

  // ใช้ในการเพิ่มผู้ใช้ใหม่
  const handleAddUser = async (e) => {
    e.preventDefault();

    try {
      const dataToSend = {
        username: formData.username,
        firstname: formData.firstname,
        lastname: formData.lastname,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
      };

      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:5000/api/users', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(dataToSend),
      });

      const result = await response.json();
      if (result.success) {
        alert('เพิ่มผู้ใช้สำเร็จ');
        refreshAfter(); // รีเซ็ตฟอร์มและโหลดใหม่
      } else {
        alert('เกิดข้อผิดพลาด: ' + result.message);
      }
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    }
  };

  // ใช้ในการอัพเดทข้อมูลผู้ใช้
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/users/${editingUserId}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });
      refreshAfter();
    } catch (error) {
      console.error('อัปเดตผู้ใช้ไม่สำเร็จ', error);
      alert('เกิดข้อผิดพลาดในการอัปเดตผู้ใช้');
    }
  };

  // ใช้ในการลบผู้ใช้
  const handleDeleteUser = async (id) => {
    if (!window.confirm('คุณต้องการลบผู้ใช้นี้จริงหรือไม่?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/users/${id}`, { //ลบผู้ใช้ออกจากตาราง user
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
      fetchUsers(); // รีเฟรชข้อมูลหลังจากลบ
    } catch (error) {
      console.error('ลบผู้ใช้ไม่สำเร็จ', error);
      alert('ลบผู้ใช้ไม่สำเร็จ');
    }
  };

  // เริ่มการแก้ไขผู้ใช้
  const startEdit = (user) => {
    setShowForm(true); // เปิดฟอร์มการแก้ไข
    setEditingUserId(user.User_Id); // กำหนด ID ของผู้ใช้ที่กำลังแก้ไข
    setSelectedEilaUser(null); // ลบข้อมูลผู้ใช้จาก EILA
    setFormData({
      username: user.Username,
      firstname: user.Firstname,
      lastname: user.Lastname,
      email: user.Email,
      phone: user.Phone,
      password: user.Password,
      role: user.Role_Name, // กำหนด Role ที่ผู้ใช้อยู่ในตอนนี้
    });
  };

  // รีเฟรชข้อมูลหลังจากเพิ่ม/แก้ไขผู้ใช้
  const refreshAfter = () => {
    setShowForm(false); // ปิดฟอร์ม
    setEditingUserId(null); // ลบข้อมูล ID ที่กำลังแก้ไข
    setSelectedEilaUser(null); // ลบข้อมูลผู้ใช้จาก EILA
    setFormData({
      username: '',
      firstname: '',
      lastname: '',
      email: '',
      phone: '',
      password: '',
      role: 'Editor',
    });
    fetchUsers(); // ดึงข้อมูลผู้ใช้
    fetchEilaUsers(); // ดึงข้อมูลจาก EILA
  };

  return (
    <div className="admin-main-layout">
      <Sidebar />
      <div className="permission-content-area">
        <div className="top-bar">
          <h2>จัดการสิทธิ์การใช้งานระบบ</h2>
          <button
            className="permission-add-btn"
            onClick={() => (showForm ? refreshAfter() : handleShowAddForm())}
          >
            {showForm ? 'ยกเลิก' : '+ เพิ่ม'}
          </button>
        </div>

        {/* ฟอร์มการเพิ่ม/แก้ไขผู้ใช้ */}
        {showForm && (
          <form
            className="permission-form"
            onSubmit={editingUserId ? handleUpdateUser : handleAddUser}
          >
            {/* เลือกรายชื่อจาก EILA เฉพาะตอนเพิ่ม user */}
            {!editingUserId && (
              <>
                <label>เลือกรายชื่อจาก EILA:</label>
                <select
                  required
                  value={selectedEilaUser?.Employee_Id || ''}
                  onChange={handleSelectEilaUser}
                >
                  <option value="">-- เลือกรายชื่อ --</option>
                  {eilaUsers.map((user) => (
                    <option key={user.Employee_Id} value={user.Employee_Id}>
                      {user.Firstname} {user.Lastname} ({user.Username})
                    </option>
                  ))}
                </select>
              </>
            )}

            {/* ช่องข้อมูลอื่นๆ ทั้งหมด readonly หรือ disabled */}
            <input
              name="username"
              placeholder="Username"
              value={formData.username}
              readOnly
              required
            />
            <input
              name="firstname"
              placeholder="Firstname"
              value={formData.firstname}
              readOnly
              required
            />
            <input
              name="lastname"
              placeholder="Lastname"
              value={formData.lastname}
              readOnly
              required
            />
            <input
              name="email"
              type="email"
              placeholder="Email"
              value={formData.email}
              readOnly
              required
            />
            <input
              name="phone"
              placeholder="Phone"
              value={formData.phone}
              readOnly
            />

            {/* ช่องรหัสผ่านสำหรับการแก้ไขผู้ใช้ */}
            {editingUserId && (
              <input
                name="password"
                placeholder="Password"
                value={formData.password}
                readOnly
                type="password"
              />
            )}

            {/* ช่อง Role เปิดให้แก้ไข */}
            <label>Role:</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              required
            >
              <option value="Editor">Editor</option>
              <option value="Submitter">Submitter</option>
            </select>

            <button type="submit" className="permission-save-btn">
              {editingUserId ? 'บันทึกการแก้ไข' : 'บันทึก'}
            </button>
          </form>
        )}

        {/* ตารางแสดงรายชื่อผู้ใช้ */}
        <table className="permission-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Fullname</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.User_Id}>
                <td>{user.Username}</td>  {/* col1 */}
                <td>{user.Firstname} {user.Lastname}</td>   {/* col2 */}
                <td>{user.Email}</td>   {/* col3 */}
                <td>{user.Role_Name}</td>   {/* col4 */}
                <td>    {/* col5 */}
                  <button onClick={() => startEdit(user)}>แก้ไข</button>
                  <button onClick={() => handleDeleteUser(user.User_Id)}>ลบ</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPermission;