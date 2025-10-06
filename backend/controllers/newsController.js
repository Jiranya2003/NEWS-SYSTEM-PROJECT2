const db = require('../db/db');
const fs = require('fs');
const path = require('path');
const sendEmail = require('../services/emailService');

// ดึงข่าวทั้งหมด
const getAllNews = async (req, res) => {
  const sql = `
    SELECT n.*, 
           u.Firstname AS Editor_Firstname, 
           u.Lastname AS Editor_Lastname, 
           s.Status_Name AS StatusName,
           n.Submit_Date
    FROM news n
    LEFT JOIN user u ON n.Editor_Id = u.User_Id
    LEFT JOIN status s ON n.Status_Id = s.Status_Id
    ORDER BY n.Publish_Date DESC
  `;
  try {
    const [results] = await db.query(sql);
    res.json(results);
  } catch (err) {
    console.error('Database error: ', err);
    res.status(500).json({ error: "Database error" });
  }
};

// ดึงข่าวที่สามารถมอบหมายได้
const getAssignableNews = async (req, res) => {
  const query = `
    SELECT 
      n.News_Id, 
      n.News_Name, 
      n.Status_Id, 
      n.Editor_Id, 
      n.Publish_Date, 
      n.Deadline,     
      s.Status_Name AS StatusName, 
      CONCAT(u.Firstname, ' ', u.Lastname) AS EditorName
    FROM news n
    LEFT JOIN status s ON n.Status_Id = s.Status_Id
    LEFT JOIN user u ON n.Editor_Id = u.User_Id
    WHERE n.Status_Id IN (1, 2)
  `;
  try {
    const [results] = await db.query(query);
    res.json(results);
  } catch (err) {
    console.error('Error fetching assignable news: ', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลข่าว' });
  }
};

// มอบหมายข่าวให้ editor
const assignNewsToEditor = async (req, res) => {
  const { editorId, deadline } = req.body;
  const { id } = req.params;

  if (!editorId) return res.status(400).json({ message: 'โปรดเลือกผู้รับผิดชอบ' });
  if (!deadline) return res.status(400).json({ message: 'โปรดกำหนด Deadline' });

  const updateQuery = `
    UPDATE news SET Editor_Id = ?, Status_Id = 2, Deadline = ? WHERE News_Id = ?
  `;

 try {
    // ดึง Publish_Date ของข่าวนี้มาก่อน
    const [[news]] = await db.query("SELECT Publish_Date FROM news WHERE News_Id = ?", [id]);
    if (!news) {
      return res.status(404).json({ message: 'ไม่พบข่าวที่ต้องการมอบหมาย' });
    }

    // ทำ Server-side validation
    if (new Date(deadline) > new Date(news.Publish_Date)) {
      // ถ้า Deadline ผิด, ส่ง Error 400 พร้อมข้อความที่ชัดเจน
      return res.status(400).json({ message: 'Deadline ต้องเป็นวันก่อนวันที่เผยแพร่' });
    }

    // ถ้าทุกอย่างถูกต้อง, จึงทำการ UPDATE
    const updateQuery = `UPDATE news SET Editor_Id = ?, Status_Id = 2, Deadline = ? WHERE News_Id = ?`;
    await db.query(updateQuery, [editorId, deadline, id]);

    // ---  START: ส่วนของการส่งอีเมลแจ้งเตือน Editor ---
    try {
      // ค้นหาอีเมลของ Editor และชื่อข่าว
      const [[editor]] = await db.query("SELECT Email FROM user WHERE User_Id = ?", [editorId]);
      const [[news]] = await db.query("SELECT News_Name FROM news WHERE News_Id = ?", [id]);

      if (editor && editor.Email && news) {
        const subject = 'คุณได้รับมอบหมายงานใหม่';
        const html = `
          <h1>คุณได้รับมอบหมายให้ตรวจสอบข่าว</h1>
          <p>ข่าวหัวข้อ: "<b>${news.News_Name}</b>"</p>
          <p>กรุณาเข้าสู่ระบบเพื่อตรวจสอบและดำเนินการต่อไป</p>
        `;
        sendEmail(editor.Email, subject, html);
      }
    } catch (emailError) {
      console.error('Error sending assignment email to editor:', emailError);
    }
    // --- END: ส่วนของการส่งอีเมล ---

    res.json({ message: 'มอบหมายข่าวสำเร็จ' });
  } catch (err) {
    console.error('Error assigning news: ', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการมอบหมายข่าว' });
  }
};

// ดึงข่าวที่มอบหมายให้ editor
const getNewsAssignedToEditor = async (req, res) => {
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const editorId = req.user.userId;
  const { status } = req.query; // รับค่า status จาก query string

  let sql = `
    SELECT 
      n.*, 
      s.Status_Name, 
      u.Firstname AS Editor_Firstname, 
      u.Lastname AS Editor_Lastname
    FROM news n
    LEFT JOIN user u ON n.Editor_Id = u.User_Id
    LEFT JOIN status s ON n.Status_Id = s.Status_Id
    WHERE 
      n.Editor_Id = ? 
      AND n.Status_Id <> 6 
  `; // <> ไม่เท่ากับ 

  const params = [editorId];

  // เพิ่มเงื่อนไข WHERE ถ้ามีการส่ง status filter มา
  if (status && status !== 'All') {
    sql += ` AND s.Status_Name = ?`;
    params.push(status);
  }

  sql += ` ORDER BY n.Deadline ASC`; //เรียงตาม deadline

  try {
    const [results] = await db.query(sql, params);
    res.json(results);
  } catch (err) {
    console.error('Error fetching assigned news:', err);
    res.status(500).json({ message: "Error fetching assigned news" });
  }
};

// ดึงรายละเอียดข่าวตาม ID
const getNewsDetailById = async (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT n.*, 
           s.Status_Name, 
           t.Tone_Name, 
           t.Tone_Color,
           CONCAT(u1.Firstname, ' ', u1.Lastname) AS EditorName,
           CONCAT(u2.Firstname, ' ', u2.Lastname) AS SubmitterName,
           n.Submit_Date
    FROM news n
    LEFT JOIN status s ON n.Status_Id = s.Status_Id
    LEFT JOIN poster_tone t ON n.Tone_Id = t.Tone_Id
    LEFT JOIN user u1 ON n.Editor_Id = u1.User_Id
    LEFT JOIN user u2 ON n.Submitter_Id = u2.User_Id
    WHERE n.News_Id = ?`;

  try {
    const [results] = await db.query(sql, [id]);
    if (!results.length) return res.status(404).json({ message: 'News not found' });

    const news = results[0];

    // ดึง Category ที่เกี่ยวข้องกับข่าว
    const [categories] = await db.query(
      `SELECT c.Category_Name
       FROM news_category nc
       JOIN category c ON nc.Category_Id = c.Category_Id
       WHERE nc.News_Id = ?`, [id]
    );

    // ดึงแพลตฟอร์มที่เกี่ยวข้อง
    const [platforms] = await db.query(
      `SELECT p.Platform_Name
       FROM news_platform np
       JOIN platform p ON np.Platform_Id = p.Platform_Id
       WHERE np.News_Id = ?`, [id]
    );

    // ดึงกลุ่มเป้าหมาย
    const [targets] = await db.query(
      `SELECT t.Target_Name
       FROM news_target nt
       JOIN target t ON nt.Target_Id = t.Target_Id
       WHERE nt.News_Id = ?`, [id]
    );

    // ดึงไฟล์แนบ
    const [files] = await db.query(
      `SELECT 
         nf.File_Id, 
         nf.File_Name, 
         nf.File_Path,
         r.Role_Name AS Uploader_Role
       FROM news_file nf
       LEFT JOIN user u ON nf.Uploader_Id = u.User_Id
       LEFT JOIN role r ON u.Role_Id = r.Role_Id
       WHERE nf.News_Id = ?`,
      [id]
    );

    news.Files = files; // ส่งข้อมูลไฟล์ทั้งหมดไปให้ Frontend
    news.Categories = categories.map(c => c.Category_Name);
    news.Platforms = platforms.map(p => p.Platform_Name);
    news.Targets = targets.map(t => t.Target_Name);


    res.json(news);
  } catch (err) {
    console.error('Error fetching news detail:', err);
    res.status(500).json({ message: 'Error fetching news detail' });
  }
};

// เพิ่มข่าวใหม่
const addNews = async (req, res) => {
  console.log('Data received at backend:', req.body);

  const Submitter_Id = req.user.userId;

  // ✅ ดึงข้อมูลจาก req.body.formData ซึ่งถูกส่งมาเป็น JSON string
  const parsedFormData = JSON.parse(req.body.formData || '{}');

  const {
    News_Name,
    Details,
    Publish_Date,
    Event_Start,
    Event_End,
    Time_Start,
    Time_End,
    Location,
    Request_Design,
    Tone_Id,
    Targets = [],
    Platforms = [],
    Categories = []
  } = parsedFormData;

  // กำหนดวันที่ปัจจุบันเพื่อเก็บลงใน Submit_Date
  const Submit_Date = new Date().toISOString().split('T')[0];  // จัดรูปแบบวันที่ (yyyy-mm-dd)

  if (!News_Name || !Details || !Publish_Date) {
    return res.status(400).json({ message: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' });
  }

  if (Request_Design === 1 && !Tone_Id) {
    return res.status(400).json({ message: 'กรุณาเลือกโทนสีโปสเตอร์' });
  }

  try {
    const sql = `
      INSERT INTO news (
        News_Name,
        Details,
        Publish_Date,
        Event_Start,
        Event_End,
        Time_Start,
        Time_End,
        Location,
        Request_Design,
        Submitter_Id,
        Status_Id,
        Tone_Id,
        Submit_Date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      News_Name,
      Details,
      Publish_Date,
      Event_Start || null,
      Event_End || null,
      Time_Start || null,
      Time_End || null,
      Location || null,
      Request_Design || 0,
      Submitter_Id,
      1, // Status_Id = 1 (รอมอบหมาย)
      Request_Design === 1 ? Tone_Id : null,
      Submit_Date // เก็บวันที่ฝากข่าว
    ];

    const [insertResult] = await db.query(sql, values);
    const newsId = insertResult.insertId;

    if (Targets.length) {
      const targetValues = Targets.map(targetId => [newsId, targetId]);
      await db.query(`INSERT INTO news_target (News_Id, Target_Id) VALUES ?`, [targetValues]);
    }

    if (Platforms.length) {
      const platformValues = Platforms.map(platformId => [newsId, platformId]);
      await db.query(`INSERT INTO news_platform (News_Id, Platform_Id) VALUES ?`, [platformValues]);
    }

    if (Categories.length) {
      const categoryValues = Categories.map(categoryId => [newsId, categoryId]);
      await db.query(`INSERT INTO news_category (News_Id, Category_Id) VALUES ?`, [categoryValues]);
    }

    // เพิ่มการอัปโหลดไฟล์เข้า news_file
    // ✅ ตรวจสอบว่ามีไฟล์ถูกส่งมาหรือไม่ (ใช้ req.files ไม่ใช่ files)
    const files = req.files;  // ✅ เพิ่มบรรทัดนี้เพื่อเข้าถึงไฟล์จาก multer
    if (files && files.length > 0) {
      const fileValues = files.map(file => [
        newsId,
        file.originalname,
        file.path.replace(/\\/g, '/') // ✅ แก้ path เป็นรูปแบบ Unix สำหรับ cross-platform
      ]);
      await db.query(`INSERT INTO news_file (News_Id, File_Name, File_Path) VALUES ?`, [fileValues]);
    }

    // ---  START: ส่วนของการส่งอีเมลแจ้งเตือน Admin ---
    try {
      // ✅ แก้ไข SQL ให้ถูกต้องตาม Schema ของคุณ
      const sql_find_admin = `
        SELECT u.Email 
        FROM user u
        JOIN role r ON u.Role_Id = r.Role_Id
        WHERE r.Role_Name = 'Admin'
      `;
      const [[admin]] = await db.query(sql_find_admin);

      if (admin && admin.Email) {
        const subject = 'มีข่าวใหม่เข้าระบบรอการมอบหมาย';
        const html = `
          <h1>มีข่าวใหม่เข้าระบบ</h1>
          <p>ข่าวหัวข้อ: "<b>${News_Name}</b>" เพิ่งถูกส่งเข้าระบบ</p>
          <p>กรุณาเข้าสู่ระบบเพื่อตรวจสอบและมอบหมายงานต่อไป</p>
        `;
        sendEmail(admin.Email, subject, html);
      }
    } catch (emailError) {
      console.error('Error sending email to admin:', emailError);
    }
    // ---  END: ส่วนของการส่งอีเมล ---

    res.status(200).json({ message: 'เพิ่มข่าวสำเร็จ', newsId }); // ✅ ส่ง newsId กลับ frontend เผื่อใช้
  } catch (err) {
    console.error('Error adding news:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเพิ่มข่าว' });
  }
};

//ดึงข้อมูลโปสเตอร์โทน
const getPosterTones = async (req, res) => {
  try {
    const sql = `SELECT Tone_Id, Tone_Name, Tone_Color FROM poster_tone`;
    const [results] = await db.query(sql);

    if (!Array.isArray(results)) {
      return res.status(500).json({ message: 'รูปแบบข้อมูลผิดพลาด' });
    }

    res.json(results);
  } catch (err) {
    console.error('Error fetching poster tones:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงโทนสีโปสเตอร์' });
  }
};

const getMasterData = async (req, res) => {
  try {
    const [targets] = await db.query(`SELECT * FROM target`);
    const [platforms] = await db.query(`SELECT * FROM platform`);
    const [categories] = await db.query(`SELECT * FROM category`);

    res.json({
      targets,
      platforms,
      categories
    });
  } catch (err) {
    console.error('Error fetching master data:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการโหลดข้อมูล' });
  }
};

//ลบข่าว
const deleteNews = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('DELETE FROM news WHERE News_Id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'ไม่พบข่าวที่ต้องการลบ' });
    }

    res.status(200).json({ message: 'ลบข่าวสำเร็จ' });
  } catch (err) {
    console.error('Error deleting news:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการลบข่าว' });
  }
};

//แก้ไขข่าว
const updateNews = async (req, res) => {
  const { id } = req.params;

  const {
    News_Name,
    Details,
    Publish_Date,
    Event_Start,
    Event_End,
    Time_Start,
    Time_End,
    Location,
    Request_Design,
    Tone_Id,
    Targets = [],
    Platforms = [],
    Categories = []
  } = req.body;

  if (!News_Name || !Details || !Publish_Date) {
    return res.status(400).json({ message: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' });
  }

  if (Request_Design === 1 && !Tone_Id) {
    return res.status(400).json({ message: 'กรุณาเลือกโทนสีโปสเตอร์' });
  }

  try {
    const sql = `
      UPDATE news SET
        News_Name = ?, Details = ?, Publish_Date = ?, Event_Start = ?, Event_End = ?,
        Time_Start = ?, Time_End = ?, Location = ?, Request_Design = ?, Tone_Id = ?
      WHERE News_Id = ?
    `;

    const values = [
      News_Name, Details, Publish_Date, Event_Start || null, Event_End || null,
      Time_Start || null, Time_End || null, Location || null, Request_Design || 0,
      Request_Design === 1 ? Tone_Id : null, id
    ];

    await db.query(sql, values);

    // กรองค่าให้เป็นเฉพาะตัวเลขก่อน insert
    const filteredTargets = Array.isArray(Targets) ? Targets.filter(Number.isInteger) : [];
    const filteredPlatforms = Array.isArray(Platforms) ? Platforms.filter(Number.isInteger) : [];
    const filteredCategories = Array.isArray(Categories) ? Categories.filter(Number.isInteger) : [];

    // อัปเดตเป้าหมาย
    await db.query('DELETE FROM news_target WHERE News_Id = ?', [id]);
    if (filteredTargets.length > 0) {
      const targetValues = filteredTargets.map(targetId => [id, targetId]);
      await db.query(`INSERT INTO news_target (News_Id, Target_Id) VALUES ?`, [targetValues]);
    }

    // อัปเดตแพลตฟอร์ม
    await db.query('DELETE FROM news_platform WHERE News_Id = ?', [id]);
    if (filteredPlatforms.length > 0) {
      const platformValues = filteredPlatforms.map(platformId => [id, platformId]);
      await db.query(`INSERT INTO news_platform (News_Id, Platform_Id) VALUES ?`, [platformValues]);
    }

    // อัปเดตหมวดหมู่
    await db.query('DELETE FROM news_category WHERE News_Id = ?', [id]);
    if (filteredCategories.length > 0) {
      const categoryValues = filteredCategories.map(categoryId => [id, categoryId]);
      await db.query(`INSERT INTO news_category (News_Id, Category_Id) VALUES ?`, [categoryValues]);
    }

    // ✅ ส่วนที่จัดการไฟล์ถูกลบออกไปแล้ว

    res.status(200).json({ message: 'แก้ไขข่าวสำเร็จ' });
  } catch (err) {
    console.error('Error updating news:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการแก้ไขข่าว' });
  }
};

//แนบไฟล์ข่าว
const uploadFiles = async (req, res) => {
  try {
    const files = req.files; // array ของไฟล์ที่ multer อัปโหลดมาให้
    const { News_Id } = req.body;

    if (!News_Id) {
      return res.status(400).json({ message: "กรุณาระบุ News_Id" });
    }

    if (!files || files.length === 0) {
      return res.status(400).json({ message: "กรุณาอัปโหลดไฟล์อย่างน้อยหนึ่งไฟล์" });
    }

    // กำหนดประเภทไฟล์ที่อนุญาตให้สามารถอัปโหลดได้
    const allowedTypes = [
      'image/jpeg',  // JPG
      'image/png',   // PNG
      'image/gif',   // GIF
      'image/bmp',   // BMP
      'image/webp',  // WebP

      'application/pdf',  // PDF
      'application/msword', // DOC
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // DOCX
      'application/vnd.ms-excel', // XLS
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // XLSX
      'application/vnd.ms-powerpoint', // PPT
      'application/vnd.openxmlformats-officedocument.presentationml.presentation', // PPTX

      'audio/mpeg', // MP3
      'video/mp4',  // MP4
    ];

    // ตรวจสอบไฟล์ทั้งหมดว่ามีประเภทตรงกับประเภทที่อนุญาตหรือไม่
    for (const file of files) {
      if (!allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({ message: `ไฟล์ ${file.originalname} ไม่รองรับประเภทไฟล์` });
      }
    }

    // ดึงชื่อข่าวจากฐานข้อมูล
    const [newsRows] = await db.query(
      'SELECT News_Name FROM news WHERE News_Id = ?', [News_Id]
    );

    if (!newsRows || newsRows.length === 0) {
      return res.status(404).json({ message: "ไม่พบข่าวที่ระบุ" });
    }

    // ใช้ชื่อไฟล์ที่แนบมากับไฟล์เลย (ไม่ต้องเปลี่ยนชื่อไฟล์)
    const fileValues = files.map((file) => {
      return [
        News_Id,
        file.originalname, // ใช้ชื่อเดิมของไฟล์
        file.path
      ];
    });

    // SQL สำหรับ insert หลายแถวพร้อมกัน
    const sql = `
      INSERT INTO news_file (News_Id, File_Name, File_Path)
      VALUES ?
    `;

    const [result] = await db.query(sql, [fileValues]);

    // ส่งกลับ File_Id ของไฟล์ที่ถูกเพิ่ม
    const fileIds = result.insertId;  // ค่าของ File_Id ที่เพิ่มใหม่
    res.status(200).json({ message: "อัปโหลดไฟล์สำเร็จ", fileIds });
  } catch (error) {
    console.error('Error uploading files:', error);
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการอัปโหลดไฟล์" });
  }
};

// ดาวน์โหลดไฟล์ข่าว // maybe
const downloadNewsFile = async (req, res) => {
  const { fileId } = req.params;

  try {
    const [[fileRecord]] = await db.query(
      'SELECT File_Name, File_Path FROM news_file WHERE File_Id = ?',
      [fileId]
    );

    if (!fileRecord) {
      return res.status(404).json({ message: 'ไม่พบไฟล์' });
    }

    const filePath = path.join(__dirname, '..', fileRecord.File_Path);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'ไฟล์ไม่พบในระบบ' });
    }

    res.download(filePath, fileRecord.File_Name, (err) => {
      if (err) {
        console.error('❌ Error downloading file:', err);
        res.status(500).send('เกิดข้อผิดพลาดในการดาวน์โหลดไฟล์');
      }
    });
  } catch (err) {
    console.error('❌ Error during file download:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดาวน์โหลดไฟล์' });
  }
};

// ลบไฟล์แนบข่าว
const deleteNewsFile = async (req, res) => {
  const { fileId } = req.params;
  // ดึงข้อมูลผู้ใช้ที่กำลังร้องขอ (จาก Token)
  const currentUserId = req.user.userId;
  const currentUserRole = req.user.role;

  try {
    // ดึงข้อมูลไฟล์จากฐานข้อมูล พร้อมทั้ง Uploader_Id
    const [[fileRecord]] = await db.query(
      'SELECT File_Name, File_Path, Uploader_Id FROM news_file WHERE File_Id = ?',
      [fileId]
    );

    if (!fileRecord) {
      return res.status(404).json({ message: 'ไม่พบไฟล์ในระบบฐานข้อมูล' });
    }

    // ตรวจสอบสิทธิ์การลบ (Permission Check)
    // อนุญาตให้ลบได้ถ้า: 1. เป็นเจ้าของไฟล์เอง หรือ 2. เป็น Admin
    if (fileRecord.Uploader_Id !== currentUserId && currentUserRole !== 'Admin') {
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์ลบไฟล์นี้' });
    }

    const filePath = path.join(__dirname, '..', fileRecord.File_Path);

    // ปรับปรุง Logic: ถ้าไฟล์ไม่มีอยู่จริงในระบบ ก็ให้ลบจาก DB ไปเลย
    if (!fs.existsSync(filePath)) {
      await db.query('DELETE FROM news_file WHERE File_Id = ?', [fileId]);
      return res.status(200).send('ลบข้อมูลไฟล์สำเร็จ (แต่ไม่พบไฟล์ในระบบ)');
    }

    // ลบไฟล์จากระบบ (filesystem)
    fs.unlink(filePath, async (err) => {
      if (err) {
        console.error('⚠️ ลบไฟล์ไม่สำเร็จ:', err);
        return res.status(500).send('ลบไฟล์จากระบบไม่สำเร็จ');
      }

      // ลบไฟล์จากฐานข้อมูล
      await db.query('DELETE FROM news_file WHERE File_Id = ?', [fileId]);

      res.status(200).send('ลบไฟล์สำเร็จ');
    });
  } catch (err) {
    console.error('Error deleting file:', err);
    res.status(500).send('เกิดข้อผิดพลาดในการลบไฟล์แนบ');
  }
};

// Dashboard
const getNewsStats = async (req, res) => {
  try {
    // --- รับค่าเดือนและปีก่อน ---
    const { yearMonth } = req.query; // รับค่า YYYY-MM จาก frontend
    
    let targetDate;
    if (yearMonth) {
        // ถ้ามีการระบุเดือนมา, แปลง 'YYYY-MM' เป็น Date object
        targetDate = new Date(yearMonth + '-01');
    } else {
        // ถ้าไม่, ใช้เดือนและปีปัจจุบัน
        targetDate = new Date();
    }

    const year = targetDate.getFullYear();
    const month = targetDate.getMonth() + 1; // getMonth() คืนค่า 0-11
    // 1. ข่าวประชาสัมพันธ์ทั้งหมด 
    const [[{ totalNews }]] = await db.query(`SELECT COUNT(*) AS totalNews FROM news`);

    // 2. จำนวนข่าวที่เผยแพร่แล้ว (status_id = 6 สำหรับสถานะ "สำเร็จ")
    const [[{ publishedNews }]] = await db.query(`SELECT COUNT(*) AS publishedNews FROM news WHERE Status_Id = 6`);

    // 3. จำนวนผู้ฝากข่าว (role = 'submitter')
    const [[{ totalSubmitters }]] = await db.query(`
      SELECT COUNT(*) AS totalSubmitters 
      FROM user u
      JOIN role r ON u.Role_Id = r.Role_Id
      WHERE r.Role_Name = 'Submitter'
    `);

    // 4. จำนวนข่าวที่เผยแพร่บนแพลตฟอร์ม (แยกตามแพลตฟอร์ม)
    const [platformCounts] = await db.query(`
      SELECT p.Platform_Name, COUNT(np.News_Id) AS count
      FROM news_platform np
      JOIN platform p ON np.Platform_Id = p.Platform_Id
      GROUP BY p.Platform_Name
    `);

    // 5. กลุ่มเป้าหมาย (นับจำนวนข่าวแยกตามกลุ่มเป้าหมาย)
    const [targetCounts] = await db.query(`
      SELECT t.Target_Name, COUNT(nt.News_Id) AS count
      FROM news_target nt
      JOIN target t ON nt.Target_Id = t.Target_Id
      GROUP BY t.Target_Name
    `);

    // 6. ประเภทข่าวประชาสัมพันธ์ (นับจำนวนข่าวแยกตามประเภท)
    const [categoryCounts] = await db.query(`
      SELECT c.Category_Name, COUNT(nc.News_Id) AS count
      FROM news_category nc
      JOIN category c ON nc.Category_Id = c.Category_Id
      GROUP BY c.Category_Name
    `);

    // 7. จำนวนการประชาสัมพันธ์ต่อเดือน
    const [monthlyCounts] = await db.query(`
      WITH RECURSIVE months (month_num) AS (
        SELECT 1
        UNION ALL
        SELECT month_num + 1 FROM months WHERE month_num < 12
      )
      SELECT
        CASE months.month_num
            WHEN 1 THEN 'Jan' WHEN 2 THEN 'Feb' WHEN 3 THEN 'Mar'
            WHEN 4 THEN 'Apr' WHEN 5 THEN 'May' WHEN 6 THEN 'Jun'
            WHEN 7 THEN 'Jul' WHEN 8 THEN 'Aug' WHEN 9 THEN 'Sep'
            WHEN 10 THEN 'Oct' WHEN 11 THEN 'Nov' WHEN 12 THEN 'Dec'
        END AS month,
        IFNULL(news_counts.count, 0) AS count
      FROM months
      LEFT JOIN (
        SELECT
          MONTH(Publish_Date) AS month_num,
          COUNT(News_Id) AS count
        FROM news
        WHERE YEAR(Publish_Date) = YEAR(CURDATE())
        GROUP BY MONTH(Publish_Date)
      ) AS news_counts ON months.month_num = news_counts.month_num
      ORDER BY months.month_num;
    `);

    // 8. จำนวนข่าวที่เลยกำหนด (Overdue Tasks)
    const [[{ overdueTasks }]] = await db.query(`
      SELECT COUNT(*) AS overdueTasks 
      FROM news 
      WHERE Deadline < CURDATE() AND Status_Id NOT IN (6)
    `);

    // 9. จำนวนงานที่ค้างในมือของ Editor แต่ละคน
    const [editorWorkload] = await db.query(`
      SELECT
        CONCAT(u.Firstname, ' ', u.Lastname) AS editorName,
        COUNT(n.News_Id) AS activeTaskCount
      FROM user u
      LEFT JOIN news n ON u.User_Id = n.Editor_Id AND n.Status_Id NOT IN (1, 6)
      JOIN role r ON u.Role_Id = r.Role_Id
      WHERE r.Role_Name = 'Editor'
      GROUP BY u.User_Id, u.Firstname, u.Lastname
      ORDER BY activeTaskCount DESC
    `);

    // 10. เวลาเฉลี่ยในการทำข่าวจนเสร็จ (วัน)
    const [[{ avgTurnaroundTime }]] = await db.query(`
      SELECT ROUND(AVG(DATEDIFF(CAST(Updated_At AS DATE), Submit_Date)), 1) AS avgTurnaroundTime
      FROM news
      WHERE Status_Id = 6
    `);

    // 11. อัตราการส่งกลับมาแก้ไข (Revision Rate)
    const [[{ revisedCount }]] = await db.query(`SELECT COUNT(*) AS count FROM news WHERE Feedback_Notes IS NOT NULL AND Status_Id = 6`);
    const revisionRate = publishedNews > 0 ? Math.round((revisedCount / publishedNews) * 100) : 0;

    // 12. Editor ที่เผยแพร่ข่าวสำเร็จมากที่สุด (ประจำเดือนที่เลือก)
    const [editorLeaderboard] = await db.query(`
      SELECT CONCAT(u.Firstname, ' ', u.Lastname) AS name, COUNT(n.News_Id) AS count
      FROM news n
      JOIN user u ON n.Editor_Id = u.User_Id
      WHERE n.Status_Id = 6 AND YEAR(n.Updated_At) = ? AND MONTH(n.Updated_At) = ?
      GROUP BY n.Editor_Id
      ORDER BY count DESC
      LIMIT 5;
    `, [year, month]);

    // 13. Submitter ที่ฝากข่าวมากที่สุด (ประจำเดือนที่เลือก)
    const [submitterLeaderboard] = await db.query(`
      SELECT CONCAT(u.Firstname, ' ', u.Lastname) AS name, COUNT(n.News_Id) AS count
      FROM news n
      JOIN user u ON n.Submitter_Id = u.User_Id
      WHERE YEAR(n.Submit_Date) = ? AND MONTH(n.Submit_Date) = ?
      GROUP BY n.Submitter_Id
      ORDER BY count DESC
      LIMIT 5;
    `, [year, month]);

    res.json({
      totalNews,
      publishedNews,
      totalSubmitters,
      platforms: platformCounts,
      targets: targetCounts,
      categories: categoryCounts,
      monthlyCounts, // ข้อมูลนี้จะมี 12 เดือนพร้อมค่า 0 แล้ว
      overdueTasks,
      editorWorkload,
      avgTurnaroundTime
    });
  } catch (err) {
    console.error('Error fetching news stats:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงสถิติข่าว' });
  }
};

// เปลี่ยนสถานะข่าว (เฉพาะ Status_Id)
const updateNewsStatus = async (req, res) => {
  const { id } = req.params; // id คือ News_Id
  const { Status_Id } = req.body;

  if (!Status_Id) {
    return res.status(400).json({ message: "กรุณาระบุสถานะใหม่" });
  }

  try {
    await db.query(`UPDATE news SET Status_Id = ? WHERE News_Id = ?`, [Status_Id, id]);

    // --- START: ส่วนของการส่งอีเมลแจ้งเตือน Submitter ---
    try {
      // ค้นหาข้อมูลที่จำเป็น: อีเมล Submitter, ชื่อข่าว, ชื่อสถานะใหม่
      const sql = `
        SELECT 
          n.News_Name,
          u.Email AS SubmitterEmail,
          s.Status_Name
        FROM news n
        JOIN user u ON n.Submitter_Id = u.User_Id
        JOIN status s ON n.Status_Id = s.Status_Id
        WHERE n.News_Id = ?
      `;
      const [[newsInfo]] = await db.query(sql, [id]);

      if (newsInfo && newsInfo.SubmitterEmail) {
        const subject = `อัปเดตสถานะข่าวของคุณ: ${newsInfo.News_Name}`;
        const html = `
          <h1>สถานะข่าวของคุณมีการเปลี่ยนแปลง</h1>
          <p>ข่าวหัวข้อ: "<b>${newsInfo.News_Name}</b>"</p>
          <p>สถานะปัจจุบันคือ: <b>${newsInfo.Status_Name}</b></p>
          <p>คุณสามารถเข้าสู่ระบบเพื่อดูรายละเอียดเพิ่มเติม</p>
        `;
        sendEmail(newsInfo.SubmitterEmail, subject, html);
      }
    } catch (emailError) {
      console.error('Error sending status update email to submitter:', emailError);
    }
    // --- END: ส่วนของการส่งอีเมล ---

    res.status(200).json({ message: "อัปเดตสถานะข่าวสำเร็จ" });
  } catch (err) {
    console.error('Error updating news status:', err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการอัปเดตสถานะข่าว" });
  }
};

// ตรวจสอบข่าว
const submitForReview = async (req, res) => {
  const { id } = req.params;
  const files = req.files;
  
  // ✅ 1. รับ "หมายเหตุ" จาก Editor
  const { editorNotes } = req.body;

  try {
    // ✅ 2. อัปเดตเฉพาะ Status_Id และ Editor_Notes
    const updateSql = `UPDATE news SET 
        Status_Id = 4,
        Editor_Notes = ? 
      WHERE News_Id = ?`;
    await db.query(updateSql, [editorNotes, id]);

    // 3. ถ้ามีไฟล์ใหม่แนบมา ให้บันทึก (เหมือนเดิม)
    if (files && files.length > 0) {
      const uploaderId = req.user.userId; 
      const fileValues = files.map(file => [
        id, file.originalname, file.path.replace(/\\/g, '/'), uploaderId
      ]);
      await db.query(
        `INSERT INTO news_file (News_Id, File_Name, File_Path, Uploader_Id) VALUES ?`, 
        [fileValues]
      );
    }

    // 4. ส่งอีเมลแจ้งเตือน Submitter (เหมือนเดิม)
    const [[newsInfo]] = await db.query(`
      SELECT n.News_Name, u.Email AS SubmitterEmail 
      FROM news n JOIN user u ON n.Submitter_Id = u.User_Id 
      WHERE n.News_Id = ?`, [id]);
    
    if (newsInfo && newsInfo.SubmitterEmail) {
      const subject = `ข่าว "${newsInfo.News_Name}" ของคุณพร้อมให้ตรวจสอบแล้ว`;
      const html = `<h1>กรุณาตรวจสอบข่าว</h1><p>ข่าวหัวข้อ: "<b>${newsInfo.News_Name}</b>" ได้รับการดำเนินการและแนบไฟล์งานเรียบร้อยแล้ว</p><p><b>หมายเหตุจากทีมงาน:</b> ${editorNotes || 'ไม่มี'}</p><p>กรุณาเข้าสู่ระบบเพื่อตรวจสอบความถูกต้อง</p>`;
      sendEmail(newsInfo.SubmitterEmail, subject, html);
    }

    res.status(200).json({ message: 'ส่งข่าวเพื่อตรวจสอบสำเร็จ' });

  } catch (err) {
    console.error('Error submitting for review:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการส่งข้อมูลเพื่อตรวจสอบ' });
  }
};

// ประวัติการทำงานของทีมงาน
const getEditorHistory = async (req, res) => {
  const editorId = req.user.userId; 

  try {
    const sql = `
      SELECT
        n.News_Id,
        n.News_Name,
        n.Updated_At
      FROM news n
      JOIN status s ON n.Status_Id = s.Status_Id
      WHERE
        n.Editor_Id = ? AND s.Status_Id = 6
      ORDER BY
        n.Updated_At DESC
    `;
    
    const [results] = await db.query(sql, [editorId]);
    res.json(results);

  } catch (err) {
    console.error('Error fetching editor history:', err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการดึงข้อมูลประวัติ" });
  }
};

const approveNews = async (req, res) => {
  const { id } = req.params; // News_Id
  try {
    // เปลี่ยนสถานะเป็น "รอเผยแพร่" (ID=5)
    await db.query(`UPDATE news SET Status_Id = 5 WHERE News_Id = ?`, [id]);

    // ส่งอีเมลแจ้ง Editor
    const [[newsInfo]] = await db.query(`
      SELECT n.News_Name, u.Email AS EditorEmail 
      FROM news n JOIN user u ON n.Editor_Id = u.User_Id 
      WHERE n.News_Id = ?`, [id]);
    
    if (newsInfo && newsInfo.EditorEmail) {
      const subject = `ข่าว "${newsInfo.News_Name}" ได้รับการอนุมัติแล้ว`;
      const html = `<h1>ข่าวได้รับการอนุมัติ</h1>
                    <p>ข่าวหัวข้อ "<b>${newsInfo.News_Name}</b>" ที่คุณดูแล ได้รับการอนุมัติจากผู้ฝากข่าวแล้ว และอยู่ในสถานะ "รอเผยแพร่"</p>`;
      sendEmail(newsInfo.EditorEmail, subject, html);
    }
    res.status(200).json({ message: 'อนุมัติข่าวเรียบร้อย' });
  } catch (err) {
    console.error('Error approving news:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาด' });
  }
};

// Submitter ส่งกลับไปแก้ไข
const requestRevision = async (req, res) => {
  const { id } = req.params;
  const { notes } = req.body; // รับ comment จาก frontend
  const files = req.files;  // รับไฟล์ที่อาจแนบมาด้วย

  try {
    // เปลี่ยนสถานะกลับเป็น "รอการแก้ไข" และบันทึก comment
    await db.query(`UPDATE news SET Status_Id = 7, Feedback_Notes = ? WHERE News_Id = ?`, [notes, id]);

    if (files && files.length > 0) {
      const uploaderId = req.user.userId; // ID ของ Submitter ที่ login อยู่
      const fileValues = files.map(file => [
        id,
        file.originalname,
        file.path.replace(/\\/g, '/'),
        uploaderId 
      ]);
      await db.query(
        `INSERT INTO news_file (News_Id, File_Name, File_Path, Uploader_Id) VALUES ?`, 
        [fileValues]
      );
    }

    // ส่งอีเมลแจ้ง Editor
    const [[newsInfo]] = await db.query(`
      SELECT n.News_Name, u.Email AS EditorEmail 
      FROM news n JOIN user u ON n.Editor_Id = u.User_Id 
      WHERE n.News_Id = ?`, [id]);

    if (newsInfo && newsInfo.EditorEmail) {
      const subject = `มีคำขอแก้ไขสำหรับข่าว "${newsInfo.News_Name}"`;
      const html = `<h1>มีคำขอแก้ไขเพิ่มเติม</h1>
                    <p>ข่าวหัวข้อ "<b>${newsInfo.News_Name}</b>" ถูกส่งกลับมาพร้อมกับข้อความ:</p>
                    <p><i>${notes || 'ไม่มีข้อความ'}</i></p><p>กรุณาเข้าระบบเพื่อดำเนินการแก้ไข</p>`;
      sendEmail(newsInfo.EditorEmail, subject, html);
    }
    res.status(200).json({ message: 'ส่งกลับไปแก้ไขเรียบร้อย' });
  } catch (err) {
    console.error('Error requesting revision:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาด' });
  }
};

const publishNews = async (req, res) => {
  const { id } = req.params; // News_Id
  try {
    // 1. เปลี่ยนสถานะเป็น "เสร็จสิ้น" (ID=6)
    await db.query(`UPDATE news SET Status_Id = 6 WHERE News_Id = ?`, [id]);

    // 2. ส่งอีเมลแจ้ง Submitter
    const [[newsInfo]] = await db.query(`
      SELECT n.News_Name, u.Email AS SubmitterEmail 
      FROM news n JOIN user u ON n.Submitter_Id = u.User_Id 
      WHERE n.News_Id = ?`, [id]);
    
    if (newsInfo && newsInfo.SubmitterEmail) {
      const subject = `ข่าว "${newsInfo.News_Name}" ของคุณได้รับการเผยแพร่แล้ว`;
      const html = `<h1>ข่าวของคุณเผยแพร่แล้ว</h1>
                  <p>ข่าวหัวข้อ "<b>${newsInfo.News_Name}</b>" ที่คุณฝากไว้ ได้รับการเผยแพร่เรียบร้อยแล้ว</p>
                  <p>ขอขอบคุณที่ใช้บริการ</p>`;
      sendEmail(newsInfo.SubmitterEmail, subject, html);
    }
    res.status(200).json({ message: 'เผยแพร่ข่าวเรียบร้อย' });
  } catch (err) {
    console.error('Error publishing news:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเผยแพร่ข่าว' });
  }
};


// ประวัติการฝากข่าวของ Submitter
const getSubmitterHistory = async (req, res) => {
    const submitterId = req.user.userId;
    const { category, platform, target } = req.query;

    try {
        let sql = `
            SELECT
                n.News_Id,
                n.News_Name,
                n.Publish_Date,
                n.Submit_Date,
                s.Status_Name
            FROM news n
            JOIN status s ON n.Status_Id = s.Status_Id
        `;
        let params = [submitterId];
        const whereClauses = [`n.Submitter_Id = ?`, `s.Status_Id = 6`];

        if (category) {
            sql += ` JOIN news_category nc ON n.News_Id = nc.News_Id`;
            whereClauses.push(`nc.Category_Id = ?`);
            params.push(category);
        }
        if (platform) {
            sql += ` JOIN news_platform np ON n.News_Id = np.News_Id`;
            whereClauses.push(`np.Platform_Id = ?`);
            params.push(platform);
        }
        if (target) {
            sql += ` JOIN news_target nt ON n.News_Id = nt.News_Id`;
            whereClauses.push(`nt.Target_Id = ?`);
            params.push(target);
        }
        sql += ` WHERE ` + whereClauses.join(' AND ');
        sql += ` GROUP BY n.News_Id ORDER BY n.Publish_Date DESC`;

        const [results] = await db.query(sql, params);
        res.json(results);
    } catch (err) {
        console.error('Error fetching submitter history:', err);
        res.status(500).json({ message: "เกิดข้อผิดพลาดในการดึงข้อมูลประวัติ" });
    }
};


// ประวัติการฝากข่าวของ Admin
const getAdminPublishedHistory = async (req, res) => {
    const { category, platform, target } = req.query;

    try {
        let sql = `
            SELECT
                n.News_Id,
                n.News_Name,
                n.Submit_Date,
                n.Publish_Date,
                s.Status_Name,
                CONCAT(u.Firstname, ' ', u.Lastname) AS Submitter_Name
            FROM news n
            JOIN status s ON n.Status_Id = s.Status_Id
            JOIN user u ON n.Submitter_Id = u.User_Id
        `;
        let params = [];
        const whereClauses = [`s.Status_Id = 6`]; // สถานะ 'เผยแพร่แล้ว'

        if (category) {
            sql += ` JOIN news_category nc ON n.News_Id = nc.News_Id`;
            whereClauses.push(`nc.Category_Id = ?`);
            params.push(category);
        }
        if (platform) {
            sql += ` JOIN news_platform np ON n.News_Id = np.News_Id`;
            whereClauses.push(`np.Platform_Id = ?`);
            params.push(platform);
        }
        if (target) {
            sql += ` JOIN news_target nt ON n.News_Id = nt.News_Id`;
            whereClauses.push(`nt.Target_Id = ?`);
            params.push(target);
        }

        if (whereClauses.length > 0) {
            sql += ` WHERE ` + whereClauses.join(' AND ');
        }
        
        sql += ` GROUP BY n.News_Id ORDER BY n.Publish_Date DESC`;

        const [results] = await db.query(sql, params);
        res.json(results);
    } catch (err) {
        console.error('Error fetching admin published history:', err);
        res.status(500).json({ message: "เกิดข้อผิดพลาดในการดึงข้อมูลประวัติข่าว" });
    }
};

// ประวัติการฝากข่าวของ Editor
const getEditorPublishedHistory = async (req, res) => {
    const { category, platform, target } = req.query;

    try {
        let sql = `
            SELECT
                n.News_Id,
                n.News_Name,
                n.Submit_Date,
                n.Publish_Date,
                s.Status_Name,
                CONCAT(u.Firstname, ' ', u.Lastname) AS Submitter_Name
            FROM news n
            JOIN status s ON n.Status_Id = s.Status_Id
            LEFT JOIN user u ON n.Submitter_Id = u.User_Id
        `;
        let params = []; // แก้ไขให้เป็น array ว่างเหมือนของ Admin
        const whereClauses = [`s.Status_Id = 6`]; // ลบเงื่อนไข n.Editor_Id ออก

        if (category) {
            sql += ` JOIN news_category nc ON n.News_Id = nc.News_Id`;
            whereClauses.push(`nc.Category_Id = ?`);
            params.push(category);
        }
        if (platform) {
            sql += ` JOIN news_platform np ON n.News_Id = np.News_Id`;
            whereClauses.push(`np.Platform_Id = ?`);
            params.push(platform);
        }
        if (target) {
            sql += ` JOIN news_target nt ON n.News_Id = nt.News_Id`;
            whereClauses.push(`nt.Target_Id = ?`);
            params.push(target);
        }

        if (whereClauses.length > 0) {
            sql += ` WHERE ` + whereClauses.join(' AND ');
        }
        
        sql += ` GROUP BY n.News_Id ORDER BY n.Publish_Date DESC`;

        const [results] = await db.query(sql, params);
        res.json(results);
    } catch (err) {
        console.error('Error fetching editor published history:', err);
        res.status(500).json({ message: "เกิดข้อผิดพลาดในการดึงข้อมูลประวัติข่าว" });
    }
};

module.exports = {
    getAllNews,
    getAssignableNews,
    assignNewsToEditor,
    getNewsAssignedToEditor,
    getNewsDetailById,
    addNews,
    getPosterTones,
    getMasterData,
    deleteNews,
    updateNews,
    uploadFiles,
    downloadNewsFile,
    deleteNewsFile,
    getNewsStats,
    updateNewsStatus,
    submitForReview,
    getEditorHistory,
    approveNews,
    requestRevision,
    publishNews,
    getSubmitterHistory,
    getAdminPublishedHistory,
    getEditorPublishedHistory
};