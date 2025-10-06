import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../Sidebar';
import '../../css/editor.css';
import '../../css/Sidebar.css';

// ฟังก์ชันสำหรับแปลงวันที่เป็นภาษาไทย
const formatThaiDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

function EditorHistory() {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/news/editor/history', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setHistoryList(res.data);
      } catch (err) {
        console.error('Error fetching editor history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [token]); // ให้ useEffect ทำงานเมื่อ token เปลี่ยน

  return (
    <div className="editor-history-layout">
      <Sidebar />

      <div className="editor-history-content">
        <div className="top-bar">
          <h2>ประวัติการทำงาน</h2>
        </div>

        <div className="editor-history-table-wrapper">
          {loading ? (
            <p>กำลังโหลดข้อมูล...</p>
          ) : historyList.length === 0 ? (
            <p>ไม่พบประวัติการทำงานที่เสร็จสิ้น</p>
          ) : (
            <table className="editor-history-table">
              <thead>
                <tr>
                  <th>ชื่อข่าว</th>
                  <th>วันที่อัปเดตล่าสุด</th>
                </tr>
              </thead>
              <tbody>
                {historyList.map((item) => (
                  <tr key={item.News_Id}>
                    <td>{item.News_Name}</td>
                    <td>{formatThaiDate(item.Updated_At)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default EditorHistory;