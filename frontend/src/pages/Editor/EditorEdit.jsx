import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Sidebar from '../Sidebar';
import '../../css/editor.css';
import '../../css/Sidebar.css';

// ฟังก์ชันแปลงวันที่เป็นภาษาไทย
const formatThaiDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
};

// ฟังก์ชันแปลงเวลา
const formatThaiTime = (timeString) => {
  if (!timeString) return '-';
  const [hour, minute] = timeString.split(':');
  return `${hour}:${minute} น.`;
};

function EditorEdit() {
  const { newsId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();   // อ่าน "โหมด" จาก URL
  const [filePreviews, setFilePreviews] = useState([]);  // เก็บ URL Preview ไฟล์
  const mode = searchParams.get('mode');
  const isPublishMode = mode === 'publish';
  const [news, setNews] = useState(null);
  const [editorNotes, setEditorNotes] = useState('');
  const [newFiles, setNewFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/news/${newsId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setNews(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching news:', err);
        setLoading(false);
      }
    };
    fetchNews();
  }, [newsId, token]);

  const handleFileChange = (e) => {
    setNewFiles([...e.target.files]);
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

  const handleSaveAndSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('editorNotes', editorNotes);
    for (let i = 0; i < newFiles.length; i++) {
      formData.append('files', newFiles[i]);
    }
    try {
      await axios.put(`http://localhost:5000/api/news/${newsId}/submit-review`, formData, {
        headers: { 'Content-Type': 'multipart/form-data', 
        Authorization: `Bearer ${token}` },
      });
      alert('ส่งข่าวให้ผู้ฝากข่าวตรวจสอบเรียบร้อยแล้ว');
      navigate('/EditorMain');
    } catch (err) {
      console.error('Error submitting for review:', err);
      alert('เกิดข้อผิดพลาดในการส่งข้อมูล');
    }
  };

  // ฟังก์ชันใหม่สำหรับ "ยืนยันการเผยแพร่"
  const handlePublish = async (e) => {
    e.preventDefault();
    if (window.confirm('คุณต้องการยืนยันการเผยแพร่ข่าวนี้ใช่หรือไม่? ข่าวจะถูกเปลี่ยนสถานะเป็น "เสร็จสิ้น"')) {
      try {
        await axios.put(`http://localhost:5000/api/news/${newsId}/publish`, {}, { 
          headers: { Authorization: `Bearer ${token}` } });
        alert('เผยแพร่ข่าวเรียบร้อยแล้ว');
        navigate('/EditorMain');
      } catch (err) {
        alert('เกิดข้อผิดพลาดในการเผยแพร่ข่าว');
      }
    }
  };

  const handleDeleteFile = async (fileId, fileName) => {
    if (window.confirm(`คุณแน่ใจว่าต้องการลบไฟล์ "${fileName}" หรือไม่?`)) {
      try {
        await axios.delete(`http://localhost:5000/api/news/files/${fileId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // อัปเดต State ทันทีเพื่อให้ไฟล์หายไปจากหน้าจอ
        setNews(prevNews => ({
          ...prevNews,
          Files: prevNews.Files.filter(f => f.File_Id !== fileId)
        }));
      } catch (err) {
        console.error('ลบไฟล์ไม่สำเร็จ:', err);
        alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการลบไฟล์');
      }
    }
  };

  if (loading || !news) {
    return (
      <div className="editor-manage-layout">
        <Sidebar />
        <div className="editor-manage-content"><p>กำลังโหลดข้อมูล...</p></div>
      </div>
    );
  }

  // สร้าง Array แยกสำหรับไฟล์ของแต่ละ Role
  const submitterFiles = (news.Files || []).filter(file => file.Uploader_Role === 'Submitter');
  const editorFiles = (news.Files || []).filter(file => file.Uploader_Role === 'Editor');

  return (
    <div className="editor-manage-layout">
      <Sidebar />
      <div className="editor-manage-content">
        <div className="top-bar">
          <h2>{isPublishMode ? "ตรวจสอบก่อนเผยแพร่" : "จัดการข่าว"}</h2>
        </div>
        <div className="editor-edit-form-wrapper">
          {/* ใช้ isPublishMode ในการควบคุมฟอร์ม */}
          <form onSubmit={isPublishMode ? handlePublish : handleSaveAndSubmit}>
            <h3>{news.News_Name}</h3>
            
            {!isPublishMode && news.Feedback_Notes && (
              <div className="revision-notes-box">
                <strong>ข้อความที่ต้องแก้ไขจาก Submitter:</strong>
                <p>{news.Feedback_Notes}</p>
              </div>
            )}
            
            <div className="news-details-grid">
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
              <div className="detail-item"><strong>ผู้ฝากข่าว:</strong> {news.SubmitterName || '-'}</div>
            </div>
            <div className="attached-files-container">
              <p><strong>ไฟล์แนบต้นฉบับ (จาก Submitter):</strong></p>
              {submitterFiles.length > 0 ? (
                submitterFiles.map(file => (
                  <div key={file.File_Id} className="file-item-readonly">
                    <i className="fas fa-file-alt"></i>
                    <a href={`http://localhost:5000/api/news/files/${file.File_Id}/download`}>{file.File_Name}</a>
                  </div>
                ))
              ) : <p><i>ไม่มีไฟล์แนบต้นฉบับ</i></p>}
            </div>

            <div className="attached-files-container">
              <p><strong>ไฟล์แนบโดย Editor:</strong></p>
              {editorFiles.length > 0 ? (
                editorFiles.map(file => (
                  <div key={file.File_Id} className="file-item-editable">
                    <i className="fas fa-file-alt"></i>
                    <a href={`http://localhost:5000/api/news/files/${file.File_Id}/download`} className="file-name">{file.File_Name}</a>
                    {!isPublishMode && (
                       <button type="button" onClick={() => handleDeleteFile(file.File_Id, file.File_Name)} className="file-delete-btn">
                         <i className="fas fa-trash-alt"></i>
                       </button>
                    )}
                  </div>
                ))
              ) : <p><i>ยังไม่มีไฟล์ที่คุณแนบ</i></p>}
            </div>

            <hr />

            {!isPublishMode ? (
              <div className="editor-submit-work-form">
                <h4>ส่งงานเพื่อตรวจสอบ</h4>
                <div className="form-group">
                  <label>หมายเหตุถึง Submitter (ถ้ามี):</label>
                  <textarea rows="4" placeholder="เช่น ตรวจสอบความถูกต้อง..." value={editorNotes} onChange={(e) => setEditorNotes(e.target.value)}></textarea>
                </div>
                <div className="form-group">
                  <label>แนบไฟล์งาน:</label>
                  <input type="file" multiple onChange={handleFileChange} />
                </div>
                {filePreviews.length > 0 && (
                  <div className="file-preview-container">
                    <p>ไฟล์ที่จะอัปโหลด:</p>
                    {filePreviews.map((preview, index) => (
                      <div key={index} className="file-preview-item">
                        <i className="fas fa-file-alt"></i>
                        <a href={preview.url} target="_blank" rel="noopener noreferrer" className="file-name">{preview.name}</a>
                        <button type="button" onClick={() => handleRemoveNewFile(preview.name)} className="file-delete-btn">
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="form-button-group">
                   <button type="button" onClick={() => navigate('/EditorMain')}  className="back-button">
                      ย้อนกลับ
                   </button>
                   <button type="submit" className="editor-edit-save-button">
                      บันทึก
                   </button>
                </div>
              </div>
            ) : (
              // --- โหมดเผยแพร่ ---
              <div className="publish-confirm-section">
                <p>โปรดตรวจสอบความถูกต้องของข้อมูลและไฟล์แนบทั้งหมดอีกครั้งก่อนทำการเผยแพร่ข่าว</p>
                <div className="form-button-group">
                    <button type="button" onClick={() => navigate('/EditorMain')}  className="back-button">
                        ย้อนกลับ
                    </button>
                    <button type="submit" className="publish-confirm-button">
                        เผยแพร่สำเร็จ
                    </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditorEdit;