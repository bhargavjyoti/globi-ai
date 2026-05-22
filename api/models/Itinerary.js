import mongoose from 'mongoose';
import { nanoid } from 'nanoid';

const itinerarySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User owner is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Itinerary title is required'],
      trim: true,
    },
    shortSummary: {
      type: String,
      required: [true, 'Short summary is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    cities: {
      type: [String],
      default: [],
    },
    itineraryData: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Itinerary data object is required'],
    },
    sourceDocuments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FileUpload',
      },
    ],
    isPublic: {
      type: Boolean,
      default: false,
    },
    shareId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
  },
  {
    timestamps: true,
    minimize: false, // Ensures empty structures inside Mixed types persist in MongoDB
  }
);

// Pre-save hook to generate clean 10-character shareId automatically
itinerarySchema.pre('save', function () {
  if (!this.shareId) {
    this.shareId = nanoid(10);
  }
});

const Itinerary = mongoose.model('Itinerary', itinerarySchema);

export default Itinerary;
