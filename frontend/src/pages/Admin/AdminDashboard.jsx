import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../Sidebar';
import '../../css/admin.css';

import {
  PieChart, Pie, Cell,
  BarChart, Bar,
  LineChart, Line, 
  XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer,
  CartesianGrid 
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AA336A', '#3355AA'];

const getCurrentYearMonth = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  return `${year}-${month}`;
};

const AdminDashboard = () => {
  const [newsStats, setNewsStats] = useState({
    totalNews: 0,
    publishedNews: 0,
    totalSubmitters: 0,
    platforms: [],
    targets: [],
    categories: [],
    monthlyCounts: [],
    overdueTasks: 0,
    editorWorkload: [],       
    avgTurnaroundTime: 0,
    revisionRate: 0,
    editorLeaderboard: [],
    submitterLeaderboard: [],
  });
  const [selectedMonth, setSelectedMonth] = useState(getCurrentYearMonth()); // State สำหรับเก็บเดือนที่เลือก
  const token = localStorage.getItem('token');

useEffect(() => {
    const url = `http://localhost:5000/api/news/stats?yearMonth=${selectedMonth}`;
    axios.get(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setNewsStats(res.data))
      .catch(err => console.error('ดึงสถิติข่าวล้มเหลว:', err));
  }, [selectedMonth, token]); // ให้ fetch ใหม่เมื่อ selectedMonth เปลี่ยน

  // รวมจำนวนกลุ่มเป้าหมายเพื่อคำนวณ % สำหรับ bar chart
  const totalTargets = newsStats.targets.reduce((sum, t) => sum + t.count, 0);

  return (
    <div className="admin-dashboard-layout">
      <Sidebar />

      <div className="admin-dashboard-content">
        <div className="top-bar">
          <h2>Dashboard</h2>
        </div>
        <div className="admin-dashboard-stats-container">
          {/* ข่าวประชาสัมพันธ์ทั้งหมด */}
          <div className="admin-dashboard-stat-box">
            <h3>ข่าวประชาสัมพันธ์ทั้งหมด</h3>
            <p>{newsStats.totalNews} ข่าว</p>
          </div>

          {/* จำนวนข่าวที่เผยแพร่ */}
          <div className="admin-dashboard-stat-box">
            <h3>จำนวนข่าวที่เผยแพร่แล้ว</h3>
            <p>{newsStats.publishedNews} ข่าว</p>
          </div>

          {/* จำนวนผู้ฝาก */}
          <div className="admin-dashboard-stat-box">
            <h3>จำนวนผู้ฝากข่าว</h3>
            <p>{newsStats.totalSubmitters} คน</p>
          </div>

          {/* เพิ่มกล่อง KPI ใหม่ 3 กล่อง */}
          {/* กล่อง Overdue */}
          <div className="admin-dashboard-stat-box overdue">
            <h3>ข่าวที่เลยกำหนด</h3>
            <p>{newsStats.overdueTasks} รายการ</p>
          </div>

          {/* กล่องเวลาเฉลี่ย */}
          <div className="admin-dashboard-stat-box"> 
            <h3>เวลาเฉลี่ยในการทำงาน (วัน)</h3>
            <p>{newsStats.avgTurnaroundTime || 0}</p>
          </div>

          <div className="admin-dashboard-stat-box">
            <h3>อัตราการแก้ไข</h3>
            <p>{newsStats.revisionRate}%</p>
          </div>       

          {/* 4. Pie chart แพลตฟอร์ม */}
          <div className="admin-dashboard-stat-box1">
            <h3>จำนวนข่าวที่เผยแพร่บนแพลตฟอร์ม</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={newsStats.platforms}
                  dataKey="count"
                  nameKey="Platform_Name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {newsStats.platforms.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* 5. Horizontal Bar Chart กลุ่มเป้าหมาย */}
          <div className="admin-dashboard-stat-box1">
            <h3>กลุ่มเป้าหมาย</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                layout="vertical"
                data={newsStats.targets}
                margin={{ top: 20, right: 30, left: 100, bottom: 20 }}
              >
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="Target_Name" />
                <Tooltip />
                <Bar dataKey="count" fill="#00C49F" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* 6. Vertical Bar Chart ประเภทข่าว */}
          <div className="admin-dashboard-stat-box1">
            <h3>ประเภทข่าวประชาสัมพันธ์</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={newsStats.categories}
                margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
              >
                <XAxis dataKey="Category_Name" angle={-45} textAnchor="end" interval={0} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>

        {/* 7. Line Chart จำนวนข่าวประชาสัมพันธ์ต่อเดือน */}
          <div className="admin-dashboard-stat-box1">
            <h3>จำนวนการประชาสัมพันธ์รายเดือน</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={newsStats.monthlyCounts}
                margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#8884d8" 
                  strokeWidth={2}
                  activeDot={{ r: 8 }}
                  name="จำนวนข่าว"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

        {/* 8. กราฟภาระงาน Editor */}
          <div className="admin-dashboard-stat-box1"> 
            <h3>ภาระงานปัจจุบัน (Editor)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart layout="vertical" data={newsStats.editorWorkload} margin={{ top: 5, right: 20, left: 80, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="editorName" width={100} />
                <Tooltip />
                <Bar dataKey="activeTaskCount" name="จำนวนงาน" fill="#ffc658" />
              </BarChart>
            </ResponsiveContainer>
          </div>

        {/* 9.  Editor ที่เผยแพร่ข่าวสำเร็จมากที่สุด */}
          <div className="admin-dashboard-stat-box1">
            <h3>Top Editors (ประจำเดือน)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={newsStats.editorLeaderboard} layout="vertical" margin={{left: 100}}>
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip />
                <Bar dataKey="count" name="จำนวนข่าวที่ทำเสร็จ" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>

        {/* .  Editor ที่เผยแพร่ข่าวสำเร็จมากที่สุด */}
          <div className="admin-dashboard-stat-box1">
            <h3>Top Submitters (ประจำเดือน)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={newsStats.submitterLeaderboard} layout="vertical" margin={{left: 100}}>
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip />
                <Bar dataKey="count" name="จำนวนข่าวที่ฝาก" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;