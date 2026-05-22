import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import {
  generateItinerary,
  getUserItineraries,
  getItineraryById,
  deleteItinerary,
  toggleItineraryShare,
} from '../controllers/itineraryController.js';

const router = express.Router();

// Enforce auth globally for all itinerary endpoints
router.use(protect);

// POST generate itinerary
router.post('/generate', generateItinerary);

// GET all itineraries
router.get('/', getUserItineraries);

// GET single itinerary
router.get('/:id', getItineraryById);

// PATCH toggle share itinerary
router.patch('/:id/share', toggleItineraryShare);

// DELETE single itinerary
router.delete('/:id', deleteItinerary);

export default router;
