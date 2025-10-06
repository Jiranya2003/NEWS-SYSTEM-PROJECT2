// src/pages/Submitter/SubmitterAdd.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../Sidebar';
import '../../css/submitter.css';
import '../../css/Sidebar.css';

// สร้าง State เริ่มต้นสำหรับฟอร์มเปล่า
const initialFormData = {
  News_Name: '',
  Details: '',
  Publish_Date: '',
  Event_Start: '',
  Event_End: '',
  Time_Start: '',
  Time_End: '',
  Location: '',
  Request_Design: 0,
  Tone_Id: null,
  Targets: [],
  Platforms: [],
  Categories: []
};

function SubmitterAdd() {
  const navigate = useNavigate();
  const { newsId } = useParams();

  // ใช้ initialState เป็นค่าเริ่มต้นของ State
  const [formData, setFormData] = useState(initialFormData);
  
  const [selectedNews, setSelectedNews] = useState(null);
  const [posterTones, setPosterTones] = useState([]);
  const [targets, setTargets] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);

  // useEffect สำหรับดึงข้อมูล Master Data (ทำงานครั้งเดียว)
  useEffect(() => {
    axios.get('http://localhost:5000/api/news/poster-tones')
      .then(res => setPosterTones(res.data || []))
      .catch(err => console.error('Error loading tones:', err));

    axios.get('http://localhost:5000/api/news/master-data')
      .then(res => {
        setTargets(res.data.targets || []);
        setPlatforms(res.data.platforms || []);
        setCategories(res.data.categories || []);
      })
      .catch(err => console.error('Error loading master data:', err));
  }, []);

  // useEffect สำหรับจัดการโหมด "เพิ่ม" (ไม่มี newsId) หรือ "แก้ไข" (มี newsId)
  useEffect(() => {
    const fetchNewsForEdit = async () => {
      // รอให้ master data โหลดเสร็จก่อน
      if (targets.length === 0 || platforms.length === 0 || categories.length === 0) return;
      
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`http://localhost:5000/api/news/${newsId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const news = res.data;

        const selectedTargetIds = (news.Targets || []).map(name => targets.find(t => t.Target_Name === name)?.Target_Id).filter(Boolean);
        const selectedPlatformIds = (news.Platforms || []).map(name => platforms.find(p => p.Platform_Name === name)?.Platform_Id).filter(Boolean);
        const selectedCategoryIds = (news.Categories || []).map(name => categories.find(c => c.Category_Name === name)?.Category_Id).filter(Boolean);

        setFormData({
          News_Name: news.News_Name || '',
          Details: news.Details || '',
          Publish_Date: news.Publish_Date ? news.Publish_Date.substring(0, 10) : '',
          Event_Start: news.Event_Start ? news.Event_Start.substring(0, 10) : '',
          Event_End: news.Event_End ? news.Event_End.substring(0, 10) : '',
          Time_Start: news.Time_Start || '',
          Time_End: news.Time_End || '',
          Location: news.Location || '',
          Request_Design: news.Request_Design || 0,
          Tone_Id: news.Tone_Id || null,
          Targets: selectedTargetIds,
          Platforms: selectedPlatformIds,
          Categories: selectedCategoryIds
        });
        setSelectedNews(news);
      } catch (err) {
        console.error('Error loading news detail:', err);
      }
    };

    // ✅ 3. หัวใจของการแก้ไข: ถ้ามี newsId ให้ดึงข้อมูล, ถ้าไม่มี ให้รีเซ็ตฟอร์ม
    if (newsId) {
      // --- โหมดแก้ไข ---
      fetchNewsForEdit();
    } else {
      // --- โหมดเพิ่มข่าว ---
      setFormData(initialFormData);
      setSelectedNews(null);
      setSelectedFiles([]);
      setError('');
      setSuccess('');
    }
  }, [newsId, targets, platforms, categories]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'Tone_Id' ? (value ? parseInt(value) : null) : value
    }));
  };

  const handleMultiSelect = (e, key) => {
    const value = parseInt(e.target.value);
    setFormData(prev => {
      const list = prev[key] || [];
      if (e.target.checked) {
        return { ...prev, [key]: [...list, value] };
      } else {
        return { ...prev, [key]: list.filter(item => item !== value) };
      }
    });
  };

  const handleDeleteFile = async (fileId, fileName) => {
    if (window.confirm(`คุณแน่ใจว่าต้องการลบไฟล์ "${fileName}" หรือไม่?`)) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(`http://localhost:5000/api/news/files/${fileId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSelectedNews(prev => ({
          ...prev,
          Files: prev.Files.filter(f => f.File_Id !== fileId)
        }));
      } catch (err) {
        console.error('ลบไฟล์ไม่สำเร็จ:', err);
        alert('เกิดข้อผิดพลาดในการลบไฟล์แนบ');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.Request_Design === 1 && !formData.Tone_Id) {
      setError('กรุณาเลือกโทนสีโปสเตอร์ด้วย');
      return;
    }

    const token = localStorage.getItem("token");

    try {
      if (newsId) {
        // --- โหมดแก้ไข ---
        await axios.put(`http://localhost:5000/api/news/${newsId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess('อัปเดตข่าวเรียบร้อยแล้ว');
        // อัปโหลดไฟล์เพิ่มเติม (ถ้ามี)
        if (selectedFiles.length > 0) {
          const uploadData = new FormData();
          selectedFiles.forEach(file => uploadData.append('files', file));
          uploadData.append('News_Id', newsId);
          await axios.post('http://localhost:5000/api/news/upload-files', uploadData, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
          });
        }
      } else {
        // --- โหมดเพิ่มข่าว ---
        const uploadData = new FormData();
        uploadData.append('formData', JSON.stringify(formData));
        selectedFiles.forEach(file => uploadData.append('files', file));

        await axios.post('http://localhost:5000/api/news/add', uploadData, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
        });
        setSuccess('บันทึกข่าวเรียบร้อยแล้ว');
      }

      setError('');
      setTimeout(() => navigate('/SubmitterMain'), 1500);

    } catch (err) {
      console.error('Error submitting news:', err);
      setError(err.response?.data?.message || 'เกิดข้อผิดพลาดในการบันทึกข่าว');
      setSuccess('');
    }
  };

  const renderInput = (label, name, type = 'text', required = false) => (
    <div className="submitter-add-form-group" key={name}>
      <label>{label}</label>
      {type === 'textarea' ? (
        <textarea name={name} value={formData[name] || ''} onChange={handleChange} required={required} rows={4} />
      ) : (
        <input type={type} name={name} value={formData[name] || ''} onChange={handleChange} required={required} />
      )}
    </div>
  );

  const renderCheckboxList = (label, items, key) => (
    <div className="submitter-add-form-group">
      <label>{label}</label>
      <div className="submitter-add-checkbox-group">
        {(items || []).map(item => (
          <label key={item.id} style={{ marginRight: '15px' }}>
            <input
              type="checkbox"
              value={item.id}
              checked={(formData[key] || []).includes(item.id)}
              onChange={(e) => handleMultiSelect(e, key)}
            /> {item.name}
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="submitter-add-layout">
      <Sidebar />
      <div className="submitter-add-content">
        <div className="top-bar">
          <h2>{newsId ? 'แก้ไขข่าว' : 'ฝากข่าวประชาสัมพันธ์'}</h2>
        </div>
        <div className="submitter-add-form-wrapper">
          {error && <p className="submitter-add-error">{error}</p>}
          {success && <p className="submitter-add-success">{success}</p>}

          <form onSubmit={handleSubmit}>
            {renderInput('ชื่อข่าว', 'News_Name', 'text', true)}
            {renderInput('รายละเอียด', 'Details', 'textarea', true)}
            {renderInput('วันที่เผยแพร่', 'Publish_Date', 'date', true)}
            {renderInput('วันเริ่มงาน', 'Event_Start', 'date')}
            {renderInput('วันสิ้นสุดงาน', 'Event_End', 'date')}
            {renderInput('เวลาเริ่มงาน', 'Time_Start', 'time')}
            {renderInput('เวลาสิ้นสุดงาน', 'Time_End', 'time')}
            {renderInput('สถานที่', 'Location')}

            <div className="submitter-add-form-group">
              <label>
                <input
                  type="checkbox"
                  name="Request_Design"
                  checked={formData.Request_Design === 1}
                  onChange={(e) => setFormData(prev => ({...prev, Request_Design: e.target.checked ? 1 : 0, Tone_Id: null }))}
                /> ต้องการให้ออกแบบโปสเตอร์
              </label>
            </div>
            {formData.Request_Design === 1 && (
              <div className="submitter-add-form-group">
                <label>โทนสีโปสเตอร์:</label>
                <select name="Tone_Id" value={formData.Tone_Id || ''} onChange={handleChange}>
                  <option value="">-- เลือกโทนสีที่ต้องการ --</option>
                  {posterTones.map(tone => (<option key={tone.Tone_Id} value={tone.Tone_Id}>{tone.Tone_Name}</option>))}
                </select>
              </div>
            )}
            {renderCheckboxList('กลุ่มเป้าหมาย', targets.map(t => ({ id: t.Target_Id, name: t.Target_Name })), 'Targets')}
            {renderCheckboxList('ช่องทางเผยแพร่', platforms.map(p => ({ id: p.Platform_Id, name: p.Platform_Name })), 'Platforms')}
            {renderCheckboxList('ประเภทข่าวข่าว', categories.map(c => ({ id: c.Category_Id, name: c.Category_Name })), 'Categories')}
            
            <div className="submitter-add-form-group">
              <label>{newsId ? 'แนบไฟล์เพิ่มเติม:' : 'แนบไฟล์:'}</label>
              <input type="file" multiple onChange={(e) => setSelectedFiles([...e.target.files])} />
            </div>
            
            {selectedNews?.Files?.length > 0 && (
              <div className="submitter-add-attachments">
                <p>ไฟล์แนบเดิม:</p>
                {selectedNews.Files.map((file) => (
                  <div key={file.File_Id} className="submitter-file-item">
                    <i className={'fas fa-file'}></i>
                    <p className="submitter-file-name">{file.File_Name}</p>
                    <button type="button" onClick={() => handleDeleteFile(file.File_Id, file.File_Name)} className="submitter-file-delete-btn">ลบ</button>
                  </div>
                ))}
              </div>
            )}
            <button type="submit" className="submitter-add-button">บันทึกข่าว</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SubmitterAdd;