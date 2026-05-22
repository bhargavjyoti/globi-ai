import mongoose from 'mongoose';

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
  },
  {
    timestamps: true,
    minimize: false, // Ensures empty structures inside Mixed types persist in MongoDB
  }
);

const Itinerary = mongoose.model('Itinerary', itinerarySchema);

export default Itinerary;
