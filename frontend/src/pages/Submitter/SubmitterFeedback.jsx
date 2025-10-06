// src/pages/Submitter/SubmitterFeedback.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../Sidebar';
import '../../css/submitter.css'; 

const formatThaiDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
};
const formatThaiTime = (timeString) => {
  if (!timeString) return '-';
  const [hour, minute] = timeString.split(':');
  return `${hour}:${minute} น.`;
};

function SubmitterFeedback() {
  const { newsId } = useParams();
  const navigate = useNavigate();
  const [news, setNews] = useState(null);
  const [notes, setNotes] = useState(''); // State สำหรับเก็บ comment
  const [newFiles, setNewFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);  // เก็บ URL Preview ไฟล์
  const token = localStorage.getItem('token');

  useEffect(() => {
    axios.get(`http://localhost:5000/api/news/${newsId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setNews(res.data))
      .catch(err => console.error(err));
  }, [newsId, token]);

  const handleFileChange = (e) => {
    setNewFiles(Array.from(e.target.files));
  };

  const handleRemoveNewFile = (fileNameToRemove) => {
      setNewFiles(prevFiles => prevFiles.filter(file => file.name !== fileNameToRemove));
    };
  
    // เพิ่ม useEffect ใหม่สำหรับสร้างและล้าง URL Preview
    useEffect(() => {
      // ถ้าไม่มีไฟล์ใหม่ที่เลือก ก็ให้ล้าง preview ออก
      if (newFiles.length === 0) {
        setFilePreviews([]);
        return;
      }
  
      // สร้าง URL ชั่วคราวสำหรับแต่ละไฟล์
      const newFilePreviews = newFiles.map(file => ({
        name: file.name,
        url: URL.createObjectURL(file)
      }));
  
      setFilePreviews(newFilePreviews);
  
      // Cleanup function: จะทำงานเมื่อ component unmount หรือ newFiles เปลี่ยน
      // เพื่อลบ URL ชั่วคราวออกจากหน่วยความจำ ป้องกัน memory leak
      return () => {
        newFilePreviews.forEach(preview => URL.revokeObjectURL(preview.url));
      };
    }, [newFiles]); // ให้ effect นี้ทำงานทุกครั้งที่ newFiles เปลี่ยน

  const handleApprove = async () => {
    if (window.confirm('คุณแน่ใจว่าต้องการอนุมัติข่าวนี้ให้เผยแพร่หรือไม่?')) {
      try {
        await axios.put(`http://localhost:5000/api/news/${newsId}/approve`, {}, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        alert('อนุมัติข่าวเรียบร้อย');
        navigate('/SubmitterMain');
      } catch (err) {
        alert('เกิดข้อผิดพลาดในการอนุมัติ');
      }
    }
  };

  const handleRequestRevision = async () => {
    if (!notes.trim()) {
      alert('กรุณาใส่ข้อความที่ต้องการให้แก้ไข');
      return;
    }
    if (window.confirm('คุณต้องการส่งกลับให้แก้ไขตามข้อความที่ระบุใช่หรือไม่?')) {
      try {
        // สร้าง FormData เพื่อส่งข้อมูลทั้งหมด
        const formData = new FormData();
        formData.append('notes', notes); // เพิ่มข้อความ feedback
        // เพิ่มไฟล์ใหม่ (ถ้ามี)
        for (let i = 0; i < newFiles.length; i++) {
          formData.append('files', newFiles[i]);
        }

        // ส่ง Request เป็น multipart/form-data
        await axios.put(`http://localhost:5000/api/news/${newsId}/request-revision`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`
          }
        });

        alert('ส่งกลับไปแก้ไขเรียบร้อย');
        navigate('/SubmitterMain');
      } catch (err) {
        console.error("Error requesting revision:", err);
        alert('เกิดข้อผิดพลาดในการส่งกลับ');
      }
    }
  };

  if (!news) return <p>กำลังโหลดข้อมูล...</p>;

   const editorFiles = (news.Files || []).filter(file => file.Uploader_Role === 'Editor');
   const submitterFiles = (news.Files || []).filter(file => file.Uploader_Role === 'Submitter');

  return (
    <div className="submitter-main-layout">
      <Sidebar />
      <div className="submitter-main-content">
        <div className="top-bar"><h2>ตรวจสอบข่าว: {news.News_Name}</h2></div>
        <div className="review-container">

          {/* แสดงหมายเหตุจาก Editor */}
          {news.Editor_Notes && (
            <div className="editor-notes-box">
              <strong>หมายเหตุจากทีมงาน:</strong>
              <p>{news.Editor_Notes}</p>
            </div>
          )}

          {/* ส่วนแสดงรายละเอียดข่าว */}
          <div className="news-details-grid">
            <div className="detail-item"><strong>ชื่อข่าว:</strong> {news.News_Name}</div>
            <div className="detail-item full-width"><strong>รายละเอียด:</strong> {news.Details}</div>
            <div className="detail-item"><strong>วันที่เผยแพร่:</strong> {formatThaiDate(news.Publish_Date)}</div>
            <div className="detail-item"><strong>สถานที่:</strong> {news.Location || '-'}</div>
            <div className="detail-item"><strong>วันเริ่มกิจกรรม:</strong> {formatThaiDate(news.Event_Start)}</div>
            <div className="detail-item"><strong>วันสิ้นสุดกิจกรรม:</strong> {formatThaiDate(news.Event_End)}</div>
            <div className="detail-item"><strong>เวลา:</strong> {formatThaiTime(news.Time_Start)} - {formatThaiTime(news.Time_End)}</div>
            <div className="detail-item"><strong>กลุ่มเป้าหมาย:</strong> {news.Targets?.join(', ') || '-'}</div>
            <div className="detail-item"><strong>แพลตฟอร์ม:</strong> {news.Platforms?.join(', ') || '-'}</div>
            <div className="detail-item"><strong>ประเภทข่าว:</strong> {news.Categories?.join(', ') || '-'}</div>
            <div className="detail-item"><strong>โทนสีโปสเตอร์:</strong> {news.Tone_Name || '-'}</div>
            <div className="detail-item"><strong>ผู้รับผิดชอบ:</strong> {news.EditorName || '-'}</div>
          </div>

          <div className="attached-files-container">
            <p><strong>ไฟล์แนบต้นฉบับ (จาก Submitter):</strong></p>
            {submitterFiles.length > 0 ? (
              submitterFiles.map(file => (
                <div key={file.File_Id} className="file-item">
                  <i className="fas fa-file-alt"></i>
                  <a href={`http://localhost:5000/api/news/files/${file.File_Id}/download`}>
                    {file.File_Name}
                  </a>
                </div>
              ))
            ) : <p><i>ไม่มีไฟล์แนบต้นฉบับ</i></p>}
          </div>

          <div className="attached-files-container">
            <p><strong>ไฟล์จาก Editor สำหรับตรวจสอบ:</strong></p>
            {editorFiles.length > 0 ? (
              editorFiles.map(file => (
                <div key={file.File_Id} className="file-item">
                  <i className="fas fa-file-alt"></i>
                  <a href={`http://localhost:5000/api/news/files/${file.File_Id}/download`}>
                    {file.File_Name}
                  </a>
                </div>
              ))
            ) : (
              <p><i>ไม่มีไฟล์ที่ Editor แนบมาเพื่อการตรวจสอบ</i></p>
            )}
          </div>

          <hr />

          <div className="review-actions">
            <h3>Feedback</h3>
            {/* ช่องสำหรับแนบไฟล์เพิ่มเติม */}
            <div className="form-group">
              <label>แนบไฟล์เพิ่มเติม (ถ้ามี):</label>
              <input type="file" multiple onChange={handleFileChange} />
            </div>
            {filePreviews.length > 0 && (
              <div className="attached-files-container">
                <p>ไฟล์ที่จะอัปโหลด:</p>
                {filePreviews.map((preview, index) => (
                  <div key={index} className="file-item">
                    <i className="fas fa-file-alt"></i>
                    <a href={preview.url} target="_blank" rel="noopener noreferrer" className="file-name">{preview.name}</a>
                    <button type="button" onClick={() => handleRemoveNewFile(preview.name)} className="del-file-btn">
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="form-group">
              <label>ข้อความสำหรับส่งกลับไปแก้ไข (ถ้ามี):</label>
              <textarea 
                rows="4" 
                placeholder="เช่น เพิ่มรายละเอียดเกี่ยวกับ..., แก้ไขวันที่..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
              ></textarea>
            </div>
            <div className="action-buttons">
                <button className="revision-button" onClick={handleRequestRevision}>ส่งกลับไปแก้ไข</button>
                <button className="approve-button" onClick={handleApprove}>อนุมัติให้เผยแพร่</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SubmitterFeedback;