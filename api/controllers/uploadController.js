import mongoose from 'mongoose';
import FileUpload from '../models/FileUpload.js';
import Itinerary from '../models/Itinerary.js';
import supabase from '../config/supabase.js';
import { asyncHandler } from '../middlewares/errorMiddleware.js';
import { parseDocumentBackground } from '../utils/aiParser.js';

// Bucket name for travel files
const BUCKET_NAME = 'travel-documents';

/**
 * Helper to calculate user storage quota usage and daily generations
 */
const getStorageQuota = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const result = await FileUpload.aggregate([
    { $match: { user: userObjectId } },
    { $group: { _id: null, totalSize: { $sum: '$size' } } },
  ]);
  const totalStorageUsed = result.length > 0 ? result[0].totalSize : 0;
  const maxStorageLimit = 30 * 1024 * 1024; // 30MB in bytes
  const remainingStorage = Math.max(0, maxStorageLimit - totalStorageUsed);

  // Count itineraries generated in the last 24 hours
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const dailyGenerations = await Itinerary.countDocuments({
    user: userId,
    createdAt: { $gte: twentyFourHoursAgo }
  });

  // Find oldest generation in active window to compute exact next reset time
  const oldestGeneration = await Itinerary.findOne({
    user: userId,
    createdAt: { $gte: twentyFourHoursAgo }
  }).sort({ createdAt: 1 }).select('createdAt');

  const nextResetTime = oldestGeneration ? new Date(oldestGeneration.createdAt.getTime() + 24 * 60 * 60 * 1000) : null;

  return {
    totalStorageUsed,
    remainingStorage,
    maxStorageLimit,
    dailyGenerations,
    nextResetTime: nextResetTime ? nextResetTime.toISOString() : null,
  };
};

/**
 * @desc    Upload multiple files (PDF/Images) to Supabase and save details in MongoDB
 * @route   POST /api/uploads
 * @access  Private
 */
export const uploadFiles = asyncHandler(async (req, res) => {
  const files = req.files;
  const userId = req.user._id;

  // Calculate total size of files to upload
  const uploadTotalSize = files.reduce((sum, file) => sum + file.size, 0);

  // Fetch current quota usage
  const quota = await getStorageQuota(userId);

  // Enforce daily itinerary quota limit check
  if (quota.dailyGenerations >= 5) {
    res.status(429);
    throw new Error('Voyage quota limit reached for today. Uploads paused.');
  }

  // Enforce total 30MB limit check
  if (quota.totalStorageUsed + uploadTotalSize > quota.maxStorageLimit) {
    res.status(400);
    throw new Error('Storage limit of 30MB exceeded.');
  }

  // Validate category if sent in request body
  const reqCategory = req.body.category;
  let category = 'other';
  
  if (reqCategory) {
    const allowedCategories = ['flight', 'hotel', 'train', 'visa', 'other'];
    if (!allowedCategories.includes(reqCategory)) {
      res.status(400);
      throw new Error('Invalid category.');
    }
    category = reqCategory;
  }

  const uploadedRecords = [];

  try {
    for (const file of files) {
      const isPdf = file.mimetype === 'application/pdf';
      const fileType = isPdf ? 'pdf' : 'image';

      // 1. Generate unique path: userId/timestamp-filename
      const sanitizedFileName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `${userId}/${Date.now()}-${sanitizedFileName}`;

      // 2. Upload file buffer to Supabase
      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file.buffer, {
          contentType: file.mimetype,
          upsert: true,
        });

      if (uploadError) {
        console.error(`Supabase Upload Error:`, uploadError);
        res.status(500);
        throw new Error('Upload failed.');
      }

      // 3. Resolve Public URL from Supabase
      const { data: urlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(filePath);

      if (!urlData || !urlData.publicUrl) {
        res.status(500);
        throw new Error('Failed to resolve URL.');
      }

      // 4. Save metadata registry in MongoDB
      const fileRecord = await FileUpload.create({
        user: userId,
        fileName: file.originalname,
        fileType,
        mimeType: file.mimetype,
        url: urlData.publicUrl,
        path: filePath,
        size: file.size,
        category,
      });

      // Trigger background parsing asynchronously (non-blocking)
      parseDocumentBackground(fileRecord._id).catch((err) => {
        console.error(`[uploadController] Failed to initiate parsing for ${fileRecord._id}:`, err);
      });

      uploadedRecords.push({
        _id: fileRecord._id,
        fileName: fileRecord.fileName,
        fileType: fileRecord.fileType,
        category: fileRecord.category,
        url: fileRecord.url,
        parseStatus: fileRecord.parseStatus,
        parsedData: fileRecord.parsedData,
      });
    }

    const updatedQuota = await getStorageQuota(userId);

    res.status(201).json({
      success: true,
      message: 'Upload successful.',
      files: uploadedRecords,
      ...updatedQuota,
    });
  } catch (error) {
    console.error('File Processing Failure:', error.message);
    
    // Fallback status if not set
    if (res.statusCode === 200) {
      res.status(500);
    }
    
    throw new Error(error.message || 'Upload failed.');
  }
});

/**
 * @desc    Fetch files belonging to the authenticated user
 * @route   GET /api/uploads
 * @access  Private
 */
export const getUserFiles = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Retrieve files belonging strictly to the authenticated user, sorted newest first
  const files = await FileUpload.find({ user: userId })
    .select('_id fileName fileType url category size parseStatus parsedData parsedAt parseError createdAt')
    .sort({ createdAt: -1 });

  const quota = await getStorageQuota(userId);

  res.status(200).json({
    success: true,
    files,
    ...quota,
  });
});

/**
 * @desc    Delete a file (remove from MongoDB & Supabase Storage)
 * @route   DELETE /api/uploads/:id
 * @access  Private
 */
export const deleteFile = asyncHandler(async (req, res) => {
  const fileId = req.params.id;
  const userId = req.user._id;

  // 1. Locate file record in database
  const file = await FileUpload.findById(fileId);

  if (!file) {
    res.status(404);
    throw new Error('File not found.');
  }

  // 2. Ownership enforcement: check if the authenticated user owns this file
  if (file.user.toString() !== userId.toString()) {
    res.status(403);
    throw new Error('Not authorized.');
  }

  // 3. Remove file from Supabase Storage
  const { error: deleteError } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([file.path]);

  if (deleteError) {
    console.error('Supabase Deletion Failure:', deleteError);
    // Log the warning, but proceed with Mongoose removal to prevent orphaned entries in DB
  }

  // 4. Remove registry from MongoDB
  await file.deleteOne();

  const quota = await getStorageQuota(userId);

  res.status(200).json({
    success: true,
    message: 'File deleted.',
    ...quota,
  });
});
