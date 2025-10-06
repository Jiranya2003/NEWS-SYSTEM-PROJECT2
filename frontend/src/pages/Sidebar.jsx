import React, { useContext } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import '../css/Sidebar.css';
import { UserContext } from "../UserContext";
import { FaPlusCircle, FaHistory, FaCommentDots, FaCheckCircle } from 'react-icons/fa';

function Sidebar({ onLogout }) {
  const navigate = useNavigate();
  const { user, setUser } = useContext(UserContext);
  const location = useLocation();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  if (!user) return null;

  const roleMap = {
    1: "Admin",
    2: "Editor",
    3: "Submitter",
  };

  const role = roleMap[user.roleId] || "Guest";
  const username = user.username || "Guest";

  const renderMenu = () => {
    if (role === "Admin") {
      return (
        <>
          <li>
            <NavLink to="/AdminMain" className="menu-link">ข่าวประชาสัมพันธ์</NavLink>
          </li>
          <li>
            <NavLink to="/AdminPermission" className="menu-link">จัดการสิทธิ์ผู้ใช้</NavLink>
          </li>
          <li>
            <NavLink to="/AdminAssign" className="menu-link">มอบหมายการทำงาน</NavLink>
          </li>
          <li>
            <NavLink to="/AdminDashboard" className="menu-link">Dashboard</NavLink>
          </li>
           <li>
            <NavLink to="/AdminHistory" className="menu-link">
              ประวัติข่าวที่เผยแพร่
            </NavLink>
          </li>
        </>
      );
    } else if (role === "Editor") {
      const isEditing = location.pathname.startsWith('/EditorEdit/');

      return (
        <>
          <li>
            <NavLink to="/EditorMain" className="menu-link">ข่าวที่ได้รับมอบหมาย</NavLink>
          </li>
          {isEditing && (
            <li>
              <NavLink 
                to={location.pathname}
                className="menu-link"
              >
                แก้ไขข่าว
              </NavLink>
            </li>
          )}
          <NavLink to="/EditorPublishedHistory" className="menu-link">
              ข่าวที่เผยแพร่แล้ว
           </NavLink>
          {/* <li>
            <NavLink to="/EditorHistory" className="menu-link">ประวัติการทำงาน</NavLink>
          </li> */}
        </>
      );
    } else if (role === "Submitter") {
      const pathParts = location.pathname.split('/');
      const isEditing = pathParts[1] === 'SubmitterAdd' && pathParts.length > 2;
      const isReviewing = location.pathname.startsWith('/SubmitterFeedback/');

      return (
        <>
          <li>
            <NavLink to="/SubmitterMain" className="menu-link">ประวัติการฝากข่าว</NavLink>
          </li>
          <li>
            <NavLink to="/SubmitterAdd" className="menu-link" end>
              ฝากข่าว
            </NavLink>
          </li>
          {isEditing && (
            <li>
              <NavLink 
                to={location.pathname}
                className="menu-link"
              >
                แก้ไขข่าว
              </NavLink>
            </li>
          )}
          {isReviewing && (
            <li>
              <NavLink 
                to={location.pathname}
                className="menu-link"
              >
                ตรวจสอบข่าว
              </NavLink>
            </li>
          )}
          <li>
            <NavLink to="/SubmitterHistory" className="menu-link">ข่าวที่เผยแพร่แล้ว</NavLink>
          </li>
        </>
      );
    }
    return null;
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <img src="/img/psu_logo.png" alt="PSU Logo" />
        </div>
      </div>
      <div className="sidebar-body">
        <ul>{renderMenu()}</ul>
      </div>
      <div className="sidebar-footer">
        <div className="user-info">
          <span>{username}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;