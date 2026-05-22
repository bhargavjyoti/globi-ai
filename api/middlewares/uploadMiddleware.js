import multer from 'multer';

// Enforce in-memory storage to prevent local disk temporary writes
const storage = multer.memoryStorage();

// Multer upload safety boundaries: Max 5 files, Max 10MB per file (ceiling)
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB safety ceiling
  },
}).array('files', 5);

/**
 * Custom wrapper middleware to handle Multer errors and enforce granular validation
 */
export const validateUploads = (req, res, next) => {
  upload(req, res, (err) => {
    // 1. Handle Multer-specific errors
    if (err instanceof multer.MulterError) {
      res.status(400);
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return next(new Error('Max 5 files allowed'));
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new Error('File exceeds 10MB limit'));
      }
      return next(new Error(err.message));
    } else if (err) {
      res.status(500);
      return next(err);
    }

    // 2. Check if files were provided
    if (!req.files || req.files.length === 0) {
      res.status(400);
      return next(new Error('No files provided'));
    }

    // 3. Custom validation for MIME types and sizes
    const allowedMimeTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    for (const file of req.files) {
      // Auto-correct MIME type if client uploaded it as generic binary (octet-stream)
      if (file.mimetype === 'application/octet-stream') {
        const ext = file.originalname.split('.').pop().toLowerCase();
        if (ext === 'pdf') {
          file.mimetype = 'application/pdf';
        } else if (ext === 'jpg' || ext === 'jpeg') {
          file.mimetype = 'image/jpeg';
        } else if (ext === 'png') {
          file.mimetype = 'image/png';
        } else if (ext === 'webp') {
          file.mimetype = 'image/webp';
        }
      }

      // Validate MIME type
      if (!allowedMimeTypes.includes(file.mimetype)) {
        res.status(400);
        return next(new Error('Invalid file type'));
      }

      // Enforce granular size boundaries:
      // PDF: <= 10MB
      // Image: <= 5MB
      if (file.mimetype === 'application/pdf') {
        if (file.size > 10 * 1024 * 1024) {
          res.status(400);
          return next(new Error('PDF exceeds 10MB limit'));
        }
      } else {
        // It is an image (jpeg, png, webp)
        if (file.size > 5 * 1024 * 1024) {
          res.status(400);
          return next(new Error('Image exceeds 5MB limit'));
        }
      }
    }

    // Validation successful, proceed to controller
    next();
  });
};
