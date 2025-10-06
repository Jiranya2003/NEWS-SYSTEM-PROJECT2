// src/pages/LoginPage.jsx
import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import '../css/login.css';
import { UserContext } from "../UserContext";

function LoginPage() {
  const [username, setUsername] = useState("");   // เก็บค่าชื่อผู้ใช้ที่ผู้ใช้กรอก
  const [password, setPassword] = useState("");   // เก็บค่ารหัสผ่านที่ผู้ใช้กรอก
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { setUser } = useContext(UserContext);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // ส่งข้อมูล username และ password ไปยัง backend
      const res = await axios.post(
        "http://localhost:5000/api/login",
        { username, password }
      );

      console.log("res.data:", res.data);

      if (res.data.message === "Login successful") {
        const user = res.data.user;
        const token = res.data.token; // ดึง token

        setUser(user); // เก็บใน Context
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("token", token); // เก็บ token

        const roleMap = {
          1: "/AdminMain",
          2: "/EditorMain",
          3: "/SubmitterMain",
        };

        console.log("Navigating to:", roleMap[user.roleId]);

        navigate(roleMap[user.roleId] || "/");
      } else {
        setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    }
  };

  return (
    <div className="login-container">
      <div className="login-content">
        <div className="logo">
          <img src="/img/psu_logo.png" alt="PSU Logo" />
        </div>
        <div className="login-box">
          <h2>Login</h2>
          <form onSubmit={handleLogin}>
            <div className="input-container">
              <i className="fas fa-user"></i>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter Username"
                required
              />
            </div>
            <div className="input-container">
              <i className="fas fa-lock"></i>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Password"
                required
              />
            </div>
            <button type="submit">Login</button>
          </form>
          {error && <p className="error">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export default LoginPage;