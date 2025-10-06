const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const newsController = require("../controllers/newsController");

// --- Master Data ---
router.get('/poster-tones', newsController.getPosterTones);
router.get('/master-data', newsController.getMasterData);

// --- GET Routes ---
router.get("/", newsController.getAllNews);
router.get("/assignable", newsController.getAssignableNews);
router.get("/assigned", authenticateToken, newsController.getNewsAssignedToEditor);
router.get('/stats', authenticateToken, newsController.getNewsStats);
router.get('/:id', authenticateToken, newsController.getNewsDetailById);
router.get('/files/:fileId/download', newsController.downloadNewsFile);
// router.get("/editor/history", authenticateToken, newsController.getEditorHistory); //ประวัติการทำงานของ Editor
router.get("/admin/history", authenticateToken, newsController.getAdminPublishedHistory);
router.get("/submitter/history", authenticateToken, newsController.getSubmitterHistory);
router.get("/editor/history", authenticateToken, newsController.getEditorPublishedHistory);


// --- POST Routes ---
router.post("/add", authenticateToken, upload.array('files'), newsController.addNews);
router.post('/upload-files', authenticateToken, upload.array('files'), newsController.uploadFiles);

// --- PUT Routes ---
router.put("/:id/assign", newsController.assignNewsToEditor);
router.put("/:id/status", authenticateToken, newsController.updateNewsStatus);
router.put('/:id/submit-review', authenticateToken, upload.array('files'), newsController.submitForReview);
router.put('/:id', authenticateToken, upload.array('files'), newsController.updateNews);
router.put('/:id/approve', authenticateToken, newsController.approveNews);
router.put('/:id/request-revision', authenticateToken, upload.array('files'), newsController.requestRevision); // เหลือแค่บรรทัดนี้
router.put('/:id/publish', authenticateToken, newsController.publishNews);

// --- DELETE Routes ---
router.delete('/:id', authenticateToken, newsController.deleteNews);
router.delete('/files/:fileId', authenticateToken, newsController.deleteNewsFile);

module.exports = router;