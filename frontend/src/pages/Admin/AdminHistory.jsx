import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Sidebar from '../Sidebar';
import '../../css/admin.css'; 
import { FaBars } from 'react-icons/fa';
import NewsDetail from '../NewsDetail';

const AdminHistory = () => {
    // States for news data
    const [completedNews, setCompletedNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedNews, setSelectedNews] = useState(null);
    const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);

    // States for filter values and master data
    const [masterData, setMasterData] = useState({ categories: [], platforms: [], targets: [] });
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedPlatform, setSelectedPlatform] = useState('');
    const [selectedTarget, setSelectedTarget] = useState('');

    const filterMenuRef = useRef(null);

    // Fetch master data for filters
    useEffect(() => {
        const fetchMasterData = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/news/master-data');
                setMasterData(response.data);
            } catch (err) {
                console.error("Error fetching master data:", err);
            }
        };
        fetchMasterData();
    }, []);

    // Fetch ALL completed news for Admin
    useEffect(() => {
        const fetchCompletedNews = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setError('ไม่พบ token. กรุณาเข้าสู่ระบบใหม่');
                    setLoading(false);
                    return;
                }

                // Build query string from filter states
                const params = new URLSearchParams();
                if (selectedCategory) params.append('category', selectedCategory);
                if (selectedPlatform) params.append('platform', selectedPlatform);
                if (selectedTarget) params.append('target', selectedTarget);

                // Endpoint for Admin
                const response = await axios.get(
                    `http://localhost:5000/api/news/admin/history?${params.toString()}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setCompletedNews(response.data);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching completed news:', err);
                setError('ไม่สามารถดึงข้อมูลประวัติข่าวที่เสร็จสิ้นแล้วได้');
                setLoading(false);
            }
        };
        fetchCompletedNews();
    }, [selectedCategory, selectedPlatform, selectedTarget]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (filterMenuRef.current && !filterMenuRef.current.contains(event.target)) {
                setIsFilterMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleViewDetails = async (newsId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:5000/api/news/${newsId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setSelectedNews(response.data);
        } catch (err) {
            console.error('Error fetching news details:', err);
            setError('ไม่สามารถดึงข้อมูลรายละเอียดข่าวได้');
        }
    };

    const handleCloseModal = () => {
        setSelectedNews(null);
    };

    if (loading) return <div className="loading">กำลังโหลดข้อมูล...</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
        <div className="submitter-main-layout">
            <Sidebar />
            <div className="submitter-main-content">
                <div className="top-bar">
                    <div className="header-left">
                        <h2>
                            ข่าวที่เผยแพร่แล้ว (Editor)
                        </h2>
                    </div>

                    <div className="header-right">
                        <div className="filter-menu-container" ref={filterMenuRef}>
                            <button className="menu-toggle" onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}>
                                <FaBars style={{ color: '#0078A0' }} />
                            </button>
                            {isFilterMenuOpen && (
                                <div className="filter-dropdown">
                                    <div className="filter-group">
                                        <label>ประเภทข่าว</label>
                                        <select onChange={(e) => setSelectedCategory(e.target.value)} value={selectedCategory}>
                                            <option value="">ทั้งหมด</option>
                                            {masterData.categories.map(cat => (
                                                <option key={cat.Category_Id} value={cat.Category_Id}>{cat.Category_Name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="filter-group">
                                        <label>แพลตฟอร์ม</label>
                                        <select onChange={(e) => setSelectedPlatform(e.target.value)} value={selectedPlatform}>
                                            <option value="">ทั้งหมด</option>
                                            {masterData.platforms.map(plat => (
                                                <option key={plat.Platform_Id} value={plat.Platform_Id}>{plat.Platform_Name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="filter-group">
                                        <label>กลุ่มเป้าหมาย</label>
                                        <select onChange={(e) => setSelectedTarget(e.target.value)} value={selectedTarget}>
                                            <option value="">ทั้งหมด</option>
                                            {masterData.targets.map(tar => (
                                                <option key={tar.Target_Id} value={tar.Target_Id}>{tar.Target_Name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {completedNews.length > 0 ? (
                    <table className="submitter-main-table">
                        <thead>
                            <tr>
                                <th>ชื่อข่าว</th>
                                <th>ผู้ส่ง</th>
                                <th>วันที่ส่ง</th>
                                <th>วันที่เผยแพร่</th>
                                <th>สถานะ</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {completedNews.map((news) => (
                                <tr key={news.News_Id}>
                                    <td>{news.News_Name}</td>
                                    <td>{news.Submitter_Name}</td>
                                    <td>{new Date(news.Submit_Date).toLocaleDateString()}</td>
                                    <td>{new Date(news.Publish_Date).toLocaleDateString()}</td>
                                    <td>
                                        <span className="status-badge published">{news.Status_Name}</span>
                                    </td>
                                    <td>
                                        <button onClick={() => handleViewDetails(news.News_Id)} className="detail-button">
                                            รายละเอียด
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p>ยังไม่มีข่าวที่เผยแพร่แล้วในขณะนี้</p>
                )}
                {selectedNews && <NewsDetail news={selectedNews} onClose={handleCloseModal} />}
            </div>
        </div>
    );
};

export default AdminHistory;