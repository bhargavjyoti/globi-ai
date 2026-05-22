import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import {
  generateItinerary,
  getUserItineraries,
  getItineraryById,
  deleteItinerary,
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

// DELETE single itinerary
router.delete('/:id', deleteItinerary);

export default router;
