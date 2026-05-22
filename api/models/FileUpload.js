import mongoose from 'mongoose';

const fileUploadSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User owner is required'],
      index: true, // Speeds up lookups when fetching files belonging to a specific user
    },
    fileName: {
      type: String,
      required: [true, 'File name is required'],
      trim: true,
    },
    fileType: {
      type: String,
      required: [true, 'File type is required'],
      enum: {
        values: ['pdf', 'image'],
        message: '{VALUE} is not a valid file type (pdf or image)',
      },
    },
    mimeType: {
      type: String,
      required: [true, 'MIME type is required'],
    },
    url: {
      type: String,
      required: [true, 'Public URL is required'],
    },
    path: {
      type: String,
      required: [true, 'Storage path is required'],
    },
    size: {
      type: Number,
      required: [true, 'File size is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['flight', 'hotel', 'train', 'visa', 'other'],
        message: '{VALUE} is not a valid category',
      },
      default: 'other',
    },
    parseStatus: {
      type: String,
      required: [true, 'Parse status is required'],
      enum: {
        values: ['pending', 'processing', 'completed', 'failed'],
        message: '{VALUE} is not a valid parse status',
      },
      default: 'pending',
    },
    parsedData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    parsedAt: {
      type: Date,
      default: null,
    },
    parseError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    minimize: false,
  }
);

const FileUpload = mongoose.model('FileUpload', fileUploadSchema);

export default FileUpload;
