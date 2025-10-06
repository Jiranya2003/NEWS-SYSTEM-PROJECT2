import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import Sidebar from '../Sidebar';
import { UserContext } from '../UserContext';
import { FaUserCircle } from 'react-icons/fa';
import '../css/profile.css';

const Profile = () => {
    const { user, setUser } = useContext(UserContext);
    const [profileData, setProfileData] = useState({
        profileImage: null
    });
    const [previewImage, setPreviewImage] = useState(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (user) {
            // ตั้งค่ารูปภาพปัจจุบันจาก backend
            if (user.profileImagePath) {
                setPreviewImage(`http://localhost:5000/${user.profileImagePath}`);
            } else {
                setPreviewImage(null); // กำหนดให้เป็น null ถ้าไม่มีรูปภาพ
            }
        }
    }, [user]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setProfileData(prevData => ({ ...prevData, profileImage: file }));
        setPreviewImage(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        // ตรวจสอบว่ามีการเลือกไฟล์รูปภาพหรือไม่
        if (!profileData.profileImage) {
            setMessage('กรุณาเลือกไฟล์รูปภาพเพื่ออัปโหลด');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('profileImage', profileData.profileImage);

            const response = await axios.put('http://localhost:5000/api/users/profile', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });

            // อัปเดตข้อมูลผู้ใช้ใน context และ local storage
            const updatedUserResponse = await axios.get('http://localhost:5000/api/users/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(updatedUserResponse.data);

            setMessage(response.data.message);
        } catch (err) {
            setMessage(err.response?.data?.message || 'เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์');
        }
    };

    if (!user) return <div>กรุณาเข้าสู่ระบบ</div>;

    return (
        <div className="profile-layout">
            <Sidebar />
            <div className="profile-content">
                <div className="profile-header">
                    <FaUserCircle className="profile-icon" />
                    <h2>ข้อมูลโปรไฟล์</h2>
                </div>
                <div className="user-info-display">
                    <div className="info-group">
                        <label>ชื่อจริง:</label>
                        <span>{user.firstname}</span>
                    </div>
                    <div className="info-group">
                        <label>นามสกุล:</label>
                        <span>{user.lastname}</span>
                    </div>
                </div>
                <form onSubmit={handleSubmit} className="profile-form">
                    <div className="form-group">
                        <label>รูปภาพโปรไฟล์</label>
                        <div className="profile-image-container">
                            {/* ✅ เพิ่มเงื่อนไขการแสดงผล */}
                            {previewImage ? (
                                <img
                                    src={previewImage}
                                    alt="Profile Preview"
                                    className="profile-image"
                                />
                            ) : (
                                <FaUserCircle className="profile-image-placeholder" />
                            )}
                            <input type="file" onChange={handleFileChange} />
                        </div>
                    </div>
                    <button type="submit" className="save-button">บันทึก</button>
                    {message && <p className="message">{message}</p>}
                </form>
            </div>
        </div>
    );
};

export default Profile;