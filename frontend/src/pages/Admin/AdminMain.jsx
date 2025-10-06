// src/pages/Admin/AdminMain.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import NewsDetail from '../NewsDetail';
import '../../css/admin.css';
import Sidebar from '../Sidebar';

// ใช้ในการกรองข่าว
const statusFilters = [
  { label: 'ทั้งหมด', value: 'All' },
  { label: 'รอมอบหมาย', value: 'รอมอบหมาย' },
  { label: 'มอบหมายแล้ว', value: 'มอบหมายแล้ว' },
  { label: 'กำลังทำ', value: 'กำลังทำ' },
  { label: 'รอการตอบกลับ', value: 'รอการตอบกลับ' },
  { label: 'รอการแก้ไข', value: 'รอการแก้ไข' },
  { label: 'รอเผยแพร่', value: 'รอเผยแพร่' },
  { label: 'เสร็จสิ้น', value: 'เสร็จสิ้น' },
];

function AdminMain() {
  const [newsList, setNewsList] = useState([]);
  const [filter, setFilter] = useState('All');
  const [selectedNews, setSelectedNews] = useState(null);

  useEffect(() => {
    // ดึงข่าวทั้งหมด
    axios.get('http://localhost:5000/api/news')
      .then(res => setNewsList(res.data))
      .catch(err => console.error('เกิดข้อผิดพลาดในการดึงข่าว:', err));
  }, []);

  // กรองข่าวตามสถานะที่เลือก
  const filteredNews = filter === 'All'
    ? newsList
    : newsList.filter(news => news.StatusName === filter);

  // ดึงรายละเอียดข่าว
  const fetchNewsDetail = async (newsId) => {
    try {
      const token = localStorage.getItem('token'); 
      const res = await axios.get(`http://localhost:5000/api/news/${newsId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setSelectedNews(res.data);
    } catch (err) {
      console.error('Error fetching news detail:', err);
    }
  };

  const closeModal = () => setSelectedNews(null);

  return (
    <div className="admin-main-layout">
      <Sidebar />
      <div className="admin-main-content">
        <div className="top-bar">
          <h2>ข่าวประชาสัมพันธ์</h2>
        </div>
        {/* ปุ่มกรองตามสถานะ */}
        <div className="filter-buttons">
          {statusFilters.map(({ label, value }) => (
            <button
              key={value}
              className={filter === value ? 'active' : ''}
              onClick={() => {
                setFilter(value);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ตารางรายการข่าว */}
        <div className="news-table-container">
          <table className="news-table">
            <thead>
              <tr>
                <th>ชื่อข่าว</th>
                <th>ผู้รับผิดชอบ</th>
                <th>สถานะ</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredNews.length > 0 ? (
                filteredNews.map(news => (
                  <tr key={news.News_Id}>
                    <td>{news.News_Name}</td>
                    <td>
                      {news.Editor_Firstname ? `${news.Editor_Firstname} ${news.Editor_Lastname}` : '-'}
                    </td>
                    <td>
                      <span className={`status-pill status-${news.Status_Id}`}>
                        {news.StatusName || '-'}
                      </span>
                    </td>
                    {/* ปุ่มรายละเอียด */}
                    <td>
                      <button 
                        className="details-button"
                        onClick={() => fetchNewsDetail(news.News_Id)}
                      >
                        รายละเอียด
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="no-data-row">
                  <td colSpan="4" style={{ textAlign: 'center' }}>
                    ไม่มีข่าวในสถานะนี้
                  </td> 
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <NewsDetail news={selectedNews} onClose={closeModal} />
        
      </div>
    </div>
  );
};

export default AdminMain;