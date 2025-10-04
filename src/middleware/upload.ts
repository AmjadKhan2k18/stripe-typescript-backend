import multer from 'multer';
import { Request } from 'express';

/**
 * File upload middleware using multer
 * Stores files in memory as Buffer objects for direct upload to Stripe
 */

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter to accept only specific file types
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // Acceptable file types for verification documents
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'application/pdf',
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Invalid file type. Only JPEG, JPG, PNG, GIF, and PDF files are allowed.'
      )
    );
  }
};

// Configure multer with options
export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
});

// Single file upload middleware
export const uploadSingle = upload.single('file');

// Error handler for multer errors
export const handleUploadError = (
  error: any,
  req: Request,
  res: any,
  next: any
) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: {
          error: {
            type: 'file_upload_error',
            message: 'File size exceeds the 10MB limit',
          },
        },
      });
    }
    return res.status(400).json({
      success: false,
      error: {
        error: {
          type: 'file_upload_error',
          message: error.message,
        },
      },
    });
  }

  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        error: {
          type: 'file_upload_error',
          message: error.message || 'File upload failed',
        },
      },
    });
  }

  next();
};
