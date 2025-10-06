// src/pages/Submitter/SubmitterMain.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../Sidebar';
import NewsDetail from '../NewsDetail';
import '../../css/submitter.css';

// แปลงวันที่
const formatThaiDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
};
function SubmitterMain() {
  const [newsList, setNewsList] = useState([]);
  const [selectedNews, setSelectedNews] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/news', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNewsList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNewsDetail = async (newsId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/news/${newsId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSelectedNews(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (newsId) => {
    if (window.confirm('คุณแน่ใจว่าต้องการลบข่าวนี้หรือไม่?')) {
        try {
        await axios.delete(`http://localhost:5000/api/news/${newsId}`, {
            headers: {
            Authorization: `Bearer ${token}`,
            },
        });
        fetchNews(); // โหลดใหม่หลังลบ
        } catch (err) {
        console.error('เกิดข้อผิดพลาดในการลบข่าว:', err);
        alert('เกิดข้อผิดพลาดในการลบข่าว กรุณาลองใหม่อีกครั้ง');
        }
    }
  };

  const handleAddNews = () => {
    navigate('/SubmitterAdd');
  };

  const handleEdit = (newsId) => {
    navigate(`/SubmitterAdd/${newsId}`);
  };

  const closeModal = () => setSelectedNews(null);

  return (
    <div className="submitter-main-layout">
      <Sidebar />

      <div className="submitter-main-content">
        <div className="top-bar">
          <h2>ประวัติการฝากข่าว</h2>
          <button className="add-news-btn" onClick={handleAddNews}>
            + เพิ่มข่าว
          </button>
        </div>

        <div className="table-wrapper">
            <table className="submitter-main-table">
              <thead>
                  <tr>
                  <th>ชื่อข่าว</th>
                  <th>วันที่ฝากข่าว</th>
                  <th>สถานะ</th>
                  <th>Actions</th>
                  </tr>
              </thead>
              <tbody>
                {newsList.map((news) => {
                  // เช็คสถานะต่างๆ
                  const isActionable = news.Status_Id === 1 || news.Status_Id === 2;
                  const isReviewable = news.Status_Id === 4;

                  return (
                    <tr key={news.News_Id}>
                      <td>{news.News_Name}</td>
                      <td>{formatThaiDate(news.Submit_Date)}</td>
                      <td>{news.StatusName || 'รอตรวจสอบ'}</td>
                      
                      {/* แก้ไขการแสดงผลปุ่มทั้งหมดใน td นี้ */}
                      <td>
                        <button onClick={() => fetchNewsDetail(news.News_Id)}>รายละเอียด</button>
                        
                        {/* --- แสดงปุ่มสำหรับสถานะที่แก้ไขได้ --- */}
                        {isActionable && (
                          <>
                            <button onClick={() => handleEdit(news.News_Id)}>แก้ไข</button>
                            <button onClick={() => handleDelete(news.News_Id)}>ลบ</button>
                          </>
                        )}

                        {/* --- แสดงปุ่มสำหรับสถานะที่ต้องตรวจสอบ --- */}
                        {isReviewable && (
                          <button className="review-button" onClick={() => navigate(`/SubmitterFeedback/${news.News_Id}`)}>
                            ตรวจสอบ
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
        </div>

        <NewsDetail news={selectedNews} onClose={closeModal} />

      </div>
    </div>
  );
}

export default SubmitterMain;