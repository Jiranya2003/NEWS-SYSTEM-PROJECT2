import React from 'react';
import '../css/modal.css'; 

// แปลงวันที่/เวลา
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

function NewsDetail({ news, onClose }) {
  if (!news) {
    return null;
  }

  const submitterFiles = (news.Files || []).filter(file => file.Uploader_Role === 'Submitter');
  const editorFiles = (news.Files || []).filter(file => file.Uploader_Role === 'Editor');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {/* <span className="close-button" onClick={onClose}>&times;</span> */}
        {/* <h3>{news.News_Name}</h3> */}
        
        <div className="modal-header">
          <h3>{news.News_Name}</h3>
          <span className="close-button" onClick={onClose}>&times;</span>
        </div>
        
        <div className="modal-body">
            <p><strong>รายละเอียด:</strong> {news.Details}</p>
            <p><strong>วันที่เผยแพร่:</strong> {formatThaiDate(news.Publish_Date)}</p>
            <p><strong>วันเริ่มกิจกรรม:</strong> {formatThaiDate(news.Event_Start)}</p>
            <p><strong>วันสิ้นสุดกิจกรรม:</strong> {formatThaiDate(news.Event_End)}</p>
            <p><strong>เวลา:</strong> {formatThaiTime(news.Time_Start)} - {formatThaiTime(news.Time_End)}</p>
            <p><strong>สถานที่:</strong> {news.Location || '-'}</p>
            <p><strong>กลุ่มเป้าหมาย:</strong> {news.Targets?.join(', ') || '-'}</p>
            <p><strong>แพลตฟอร์ม:</strong> {news.Platforms?.join(', ') || '-'}</p>
            <p><strong>โทนโปสเตอร์:</strong> {news.Tone_Name || '-'}</p>
            <p><strong>ประเภทข่าว:</strong> {news.Categories?.join(', ') || '-'}</p>
            <p><strong>ผู้ฝากข่าว:</strong> {news.SubmitterName || '-'}</p>
            <p><strong>ผู้รับผิดชอบ:</strong> {news.EditorName || '-'}</p>

            {/* แสดงไฟล์ของ Submitter */}
            {submitterFiles.length > 0 && (
            <div className="attached-files-container">
                <p><strong>ไฟล์แนบ (จาก Submitter):</strong></p>
                <div className="attached-files">
                {submitterFiles.map((file, index) => {
                    const isImage = /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(file.File_Name);
                    const isPdf = /\.pdf$/i.test(file.File_Name);
                    const isWord = /\.docx?$/i.test(file.File_Name);
                    const isExcel = /\.xlsx?$/i.test(file.File_Name);
                    return (
                    <div key={file.File_Id || index} className="file-item">
                        <i className={
                        isImage ? 'fas fa-file-image' :
                        isPdf ? 'fas fa-file-pdf' :
                        isWord ? 'fas fa-file-word' :
                        isExcel ? 'fas fa-file-excel' :
                        'fas fa-file'
                        }></i>
                        <a href={`http://localhost:5000/api/news/files/${file.File_Id}/download`} className="file-link">
                        {file.File_Name}
                        </a>
                    </div>
                    );
                })}
                </div>
            </div>
            )}

            {/* แสดงไฟล์ของ Editor (เฉพาะเมื่อมีไฟล์เท่านั้น) */}
            {editorFiles.length > 0 && (
            <div className="attached-files-container">
                <p><strong>ไฟล์แนบ (จาก Editor):</strong></p>
                <div className="attached-files">
                {editorFiles.map((file, index) => {
                    const isImage = /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(file.File_Name);
                    const isPdf = /\.pdf$/i.test(file.File_Name);
                    const isWord = /\.docx?$/i.test(file.File_Name);
                    const isExcel = /\.xlsx?$/i.test(file.File_Name);

                    return (
                    <div key={file.File_Id || index} className="file-item">
                        <i className={
                        isImage ? 'fas fa-file-image' :
                        isPdf ? 'fas fa-file-pdf' :
                        isWord ? 'fas fa-file-word' :
                        isExcel ? 'fas fa-file-excel' :
                        'fas fa-file'
                        }></i>
                        <a href={`http://localhost:5000/api/news/files/${file.File_Id}/download`} className="file-link">
                        {file.File_Name}
                        </a>
                    </div>
                    );
                })}
                </div>
            </div>
            )}
        </div>
      </div>
    </div>
  );
}

export default NewsDetail;