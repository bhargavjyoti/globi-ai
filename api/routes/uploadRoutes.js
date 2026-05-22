import express from 'express';
import { uploadFiles, getUserFiles, deleteFile } from '../controllers/uploadController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validateUploads } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

// Enforce auth check globally on these routes
router.use(protect);

// Upload multi-files route
router.post('/', validateUploads, uploadFiles);

// Get user files history route
router.get('/', getUserFiles);

// Delete file route
router.delete('/:id', deleteFile);

export default router;
