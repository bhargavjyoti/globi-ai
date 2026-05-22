import express from 'express';
import Itinerary from '../models/Itinerary.js';
import { asyncHandler } from '../middlewares/errorMiddleware.js';

const router = express.Router();

/**
 * @desc    Get public shared itinerary details (unauthenticated)
 * @route   GET /api/shared-itinerary/:shareId
 * @access  Public
 */
router.get('/:shareId', asyncHandler(async (req, res) => {
  const { shareId } = req.params;

  const itinerary = await Itinerary.findOne({ shareId });

  if (!itinerary) {
    res.status(404);
    throw new Error("Shared itinerary not found.");
  }

  if (!itinerary.isPublic) {
    res.status(403);
    throw new Error("This itinerary is private.");
  }

  // Redact all sensitive database details. Expose only generated travel content!
  const redactedItinerary = {
    title: itinerary.title,
    shortSummary: itinerary.shortSummary,
    startDate: itinerary.startDate,
    endDate: itinerary.endDate,
    cities: itinerary.cities,
    itineraryData: itinerary.itineraryData,
  };

  res.status(200).json({
    success: true,
    itinerary: redactedItinerary,
  });
}));

export default router;
