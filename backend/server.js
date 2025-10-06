const express = require("express");
const cors = require("cors");
require("dotenv").config();
const db = require("./db/db");
const { startDeadlineChecker } = require('./services/cronJobs');

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

// ปล่อยให้ multer จัดการ multipart/form-data
// ใช้ express.json() เฉพาะที่ไม่ใช่ multipart
app.use((req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  if (contentType.startsWith('application/json')) {
    express.json()(req, res, next);
  } else {
    next();
  }
});

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoute = require("./routes/auth");
const currentUserRoutes = require('./routes/currentUser');
const userRoutes = require("./routes/userRoutes");
const newsRoutes = require("./routes/newsRoutes");

app.use("/api", authRoute);
app.use('/api', currentUserRoutes);
app.use("/api/users", userRoutes);
app.use("/api/news", newsRoutes);


// เริ่มการทำงานของ Cron Job
startDeadlineChecker();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});

app.use("/users", userRoutes);

