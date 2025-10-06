const multer = require('multer');
const path = require('path');

// จัดการชื่อไฟล์ให้มีนามสกุลและไม่ซ้ำกัน
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // เก็บไว้ในโฟลเดอร์ uploads/
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);  // ดึง .jpg, .pdf ฯลฯ
    const base = path.basename(file.originalname, ext); // ตัดนามสกุลออก
    const timestamp = Date.now(); // timestamp ป้องกันชื่อซ้ำ
    cb(null, `${base}-${timestamp}${ext}`);
  }
});

// ฟิลเตอร์ประเภทไฟล์ที่รองรับ
const allowedTypes = [
  'image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/webp',
  'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'audio/mpeg', 'video/mp4'
];

const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`ไม่รองรับประเภทไฟล์: ${file.originalname}`), false);
  }
};

const upload = multer({ storage, fileFilter });

module.exports = upload;