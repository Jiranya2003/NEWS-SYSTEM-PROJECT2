import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../Sidebar';
import NewsDetail from '../NewsDetail';
import '../../css/editor.css';
import '../../css/Sidebar.css';

const statusFilters = [
  { label: 'ทั้งหมด', value: 'All' },
  { label: 'มอบหมายแล้ว', value: 'มอบหมายแล้ว' },
  { label: 'กำลังทำ', value: 'กำลังทำ' },
  { label: 'รอการตอบกลับ', value: 'รอการตอบกลับ' },
  { label: 'รอการแก้ไข', value: 'รอการแก้ไข' },
  { label: 'รอเผยแพร่', value: 'รอเผยแพร่' },
];

// แปลงวันที่/เวลา
const formatThaiDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
};


function EditorMain() {
  const navigate = useNavigate();
  const [newsList, setNewsList] = useState([]);   // เก็บข้อมูลข่าวที่ได้รับมอบหมายที่ดึงมาจาก API
  const [loading, setLoading] = useState(true);   // เก็บสถานะการโหลดข้อมูล (true = กำลังโหลด, false = โหลดเสร็จแล้ว)
  const [selectedNews, setSelectedNews] = useState(null); // modal 
  const [filter, setFilter] = useState('All'); // เพิ่ม State สำหรับเก็บ Filter ปัจจุบัน
  const token = localStorage.getItem('token');

 // ให้ useEffect ให้ทำงานเมื่อ filter เปลี่ยน
  useEffect(() => {
    setLoading(true);
    // สร้าง URL พร้อม query parameter
    const url = `http://localhost:5000/api/news/assigned?status=${filter}`;

    axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((res) => {
      setNewsList(res.data);
      setLoading(false);
    })
    .catch((err) => {
      console.error('Error fetching assigned news:', err);
      setLoading(false);
    });
  }, [token, filter]); // ให้ useEffect ทำงานใหม่เมื่อ filter เปลี่ยน

  // ดึงรายละเอียดข่าว
  const fetchNewsDetail = async (newsId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/news/${newsId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });
      setSelectedNews(res.data);
    } catch (err) {
      console.error('Error fetching news detail:', err);
    }
  };

  const closeModal = () => setSelectedNews(null);

  return (
    <div className="editor-main-layout">
      <Sidebar />

      <div className="editor-main-content">
        <div className="top-bar">
          <h2>ข่าวที่ได้รับมอบหมาย</h2>
        </div>

        <div className="filter-buttons">
          {statusFilters.map(({ label, value }) => (
            <button
              key={value}
              className={filter === value ? 'active' : ''}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="editor-main-news-section">
          {loading ? (
            <p className="editor-main-loading">กำลังโหลดข้อมูล...</p>
          ) : newsList.length === 0 ? (
            <p className="editor-main-empty">ไม่มีข่าวที่ได้รับมอบหมาย</p>
          ) : (
            <div className="editor-main-table-wrapper">
              <table className="editor-main-table">
                <thead>
                  <tr>
                    <th>ชื่อข่าว</th>
                    <th>สถานะ</th>
                    <th>วันที่อัปเดต</th>
                    <th>Deadline</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {newsList.map((news) => {
                    const isEditable = [2, 3, 7].includes(news.Status_Id);
                    const isPublishable = news.Status_Id === 5;

                    const isReviewingFeedback = news.Status_Id === 7;
                    const buttonText = isReviewingFeedback ? 'ตรวจสอบ' : 'แก้ไข';
                    const buttonClass = isReviewingFeedback ? 'feedback-button-main' : 'edit-button-main';

                  // Logic ตรวจสอบ Deadline ---
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const deadlineDate = news.Deadline ? new Date(news.Deadline) : null;

                    let rowClass = ''; // คลาสเริ่มต้นสำหรับแถว
                    // เช็คเฉพาะงานที่ยังไม่เสร็จ (สถานะไม่ใช่ รอเผยแพร่ หรือ เสร็จสิ้น)
                    if (deadlineDate && ![5, 6].includes(news.Status_Id)) {
                        const twoDaysFromNow = new Date(today);
                        twoDaysFromNow.setDate(today.getDate() + 2); // กำหนด "ใกล้ถึง" คือภายใน 2 วัน

                        if (deadlineDate <= today) {
                            rowClass = 'task-overdue'; // เลยกำหนด (แดง)
                        } else if (deadlineDate <= twoDaysFromNow) {
                            rowClass = 'task-due-soon'; // ใกล้ถึงกำหนด (เหลือง)
                        }
                    }

                    return (
                      <tr key={news.News_Id} className={rowClass}>
                        <td>{news.News_Name}</td>
                        <td>{news.Status_Name}</td>
                        <td>{formatThaiDate(news.Updated_At)}</td>
                        <td>{formatThaiDate(news.Deadline)}</td> {/* แสดง Deadline */}
                        <td>
                          <div className="action-buttons">
                            <button
                              className="details-button-main"
                              onClick={() => fetchNewsDetail(news.News_Id)}
                            >
                              รายละเอียด
                            </button>
                            
                            {isPublishable ? (
                              <button
                                className="publish-button-main"
                                onClick={() => navigate(`/EditorEdit/${news.News_Id}?mode=publish`)}
                              >
                                เผยแพร่
                              </button>
                            ) : (
                              <button
                                className={buttonClass}
                                disabled={!isEditable}
                                onClick={async () => {
                                  if (news.Status_Id === 2) { 
                                    try {
                                      await axios.put(`http://localhost:5000/api/news/${news.News_Id}/status`, 
                                        { Status_Id: 3 }, 
                                        { headers: { Authorization: `Bearer ${token}` } });
                                      setNewsList(prevList => prevList.map(item => item.News_Id === news.News_Id ? { ...item, Status_Id: 3, Status_Name: 'กำลังทำ' } : item));
                                    } catch (err) { console.error('Error updating status:', err); }
                                  }
                                  navigate(`/EditorEdit/${news.News_Id}`);
                                }}
                              >
                                {buttonText}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    <NewsDetail news={selectedNews} onClose={closeModal} />

    </div>
  );
}

export default EditorMain;