import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../Sidebar';
import NewsDetail from '../NewsDetail';
import '../../css/admin.css';

// แปลงวันที่/เวลา
const formatThaiDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
};

const AdminAssign = () => {
  const [newsList, setNewsList] = useState([]);
  const [editNewsId, setEditNewsId] = useState(null);
  const [selectedEditor, setSelectedEditor] = useState('');
  const [editors, setEditors] = useState([]);
  const [selectedNews, setSelectedNews] = useState(null); // สำหรับ Modal
  const [deadline, setDeadline] = useState('');  //deadline

  useEffect(() => {
    fetchNews();
    fetchEditors();
  }, []);

  const token = localStorage.getItem('token');

  const fetchNews = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/news/assignable', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setNewsList(res.data);
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  };

  const fetchEditors = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users/editors/active-news-count', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setEditors(res.data);
    } catch (error) {
      console.error('Error fetching editors:', error);
    }
  };


  const handleAssign = async (newsId, publishDate) => {
    // เพิ่มการตรวจสอบ Deadline
    if (!selectedEditor) {
      alert('กรุณาเลือกผู้รับผิดชอบ');
      return;
    }
    if (!deadline) {
      alert('กรุณากำหนด Deadline');
      return;
    }
    if (new Date(deadline) > new Date(publishDate)) {
      alert('Deadline ต้องเป็นวันก่อนวันที่เผยแพร่ (Publish Date)');
      return;
    }

    try {
      await axios.put(`http://localhost:5000/api/news/${newsId}/assign`, {
        editorId: selectedEditor,
        deadline: deadline, //  ส่ง Deadline ไปให้ Backend
      });
      alert('มอบหมายสำเร็จ');
      cancelEdit();
      fetchNews();
    } catch (err) {
      console.error("Error assigning news:", err);
      // แสดงข้อความ Error ที่ส่งมาจาก Backend โดยตรง
      const errorMessage = err.response?.data?.message || 'เกิดข้อผิดพลาดในการมอบหมาย';
      alert(errorMessage);
    }
  };

  const startEdit = (newsItem) => {
    setEditNewsId(newsItem.News_Id);
    setSelectedEditor(newsItem.Editor_Id || '');
    setDeadline(newsItem.Deadline ? newsItem.Deadline.substring(0, 10) : ''); // ตั้งค่า Deadline เดิม (ถ้ามี)
  };

  const cancelEdit = () => {
    setEditNewsId(null);
    setSelectedEditor('');
    setDeadline(''); // รีเซ็ต Deadline
  };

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
      console.error('เกิดข้อผิดพลาดในการดึงรายละเอียดข่าว:', err);
    }
  };

  // ปิด Modal
  const closeModal = () => setSelectedNews(null);


  return (
    <div className="admin-main-layout">
      <Sidebar />
      <div className="assign-content-area">
        <div className="top-bar">
          <h2>มอบหมายการทำงาน</h2>
        </div>

        <table className="assign-table">
          <thead>
            <tr>
              <th>ชื่อข่าว</th>
              <th>สถานะ</th>
              <th>วันที่เผยแพร่</th> 
              {/* <th>Deadline</th> */}
              <th>ผู้รับผิดชอบ & Deadline</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>   {/* ข้อมูลแต่ละแถวจะแสดงจาก newsList.map */}
            {newsList.map(news => (   
              <tr key={news.News_Id}>
                <td
                    style={{ cursor: 'pointer', color: 'blue' }}
                    onClick={() => fetchNewsDetail(news.News_Id)}
                  >
                    {news.News_Name}    {/* col1 */}
                </td>
                <td>{news.StatusName}</td>  {/* col2 */}
                <td>{formatThaiDate(news.Publish_Date)}</td>    {/* col3 */}
                <td>
                  {editNewsId === news.News_Id ? (
                    <div className="assign-edit-mode">
                      <select value={selectedEditor} onChange={e => setSelectedEditor(e.target.value)}>
                        <option value="">-- เลือก Editor --</option>
                        {editors.map(ed => (
                          <option key={ed.User_Id} value={ed.User_Id}>
                            {ed.Firstname} {ed.Lastname} ({ed.AssignedNewsCount || 0})
                          </option>
                        ))}
                      </select>
                      {/* เพิ่ม Input สำหรับ Deadline */}
                      <input 
                        type="date"
                        value={deadline}
                        onChange={e => setDeadline(e.target.value)}
                      />
                    </div>
                  ) : (
                    news.EditorName ? `${news.EditorName} (ส่ง ${formatThaiDate(news.Deadline)})` : '-'
                  )}
                </td> {/* col4 */}
                <td>    {/* col5 */}
                  {editNewsId === news.News_Id ? (
                    <>
                      <button className="save-button" onClick={() => handleAssign(news.News_Id)}>บันทึก</button>
                      <button className="cancel-button" onClick={cancelEdit}>ยกเลิก</button>
                    </>
                  ) : (
                    news.Editor_Id
                      ? <button className="edit-button" onClick={() => startEdit(news)}>แก้ไข</button>
                      : <button className="assign-button" onClick={() => startEdit(news)}>มอบหมาย</button>
                  )} {/* ถ้ามี editor = แก้ไข, ถ้าไม่มี = มอบหมาย , ? เป็น if */}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <NewsDetail news={selectedNews} onClose={closeModal} />
        
      </div>
    </div>
  );
};

export default AdminAssign;