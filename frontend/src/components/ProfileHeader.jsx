import React, { useContext } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import { UserContext } from '../UserContext';
import { Link } from 'react-router-dom';

const ProfileHeader = () => {
    const { user } = useContext(UserContext);

    if (!user) {
        return null; // ไม่แสดงถ้าผู้ใช้ไม่ได้ล็อกอิน
    }

    const profileImagePath = user.profileImagePath 
        ? `http://localhost:5000/${user.profileImagePath}` 
        : null; // เปลี่ยนเป็น null เพื่อให้เงื่อนไขด้านล่างทำงาน

    return (
        <Link to="/profile" className="profile-header">
            {profileImagePath ? (
                // ถ้ามีรูปโปรไฟล์ ให้แสดงรูปภาพ
                <img src={profileImagePath} alt="Profile" className="profile-image-small" />
            ) : (
                // ถ้าไม่มีรูปโปรไฟล์ ให้แสดงไอคอน
                <FaUserCircle className="profile-icon" />
            )}
            <div className="user-info">
                {/* ส่วนนี้ยังคงแสดงผลเหมือนเดิมตามที่คุณคอมเมนต์ไว้ */}
            </div>
        </Link>
    );
};

export default ProfileHeader;