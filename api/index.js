import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import itineraryRoutes from './routes/itineraryRoutes.js';
import sharedItineraryRoutes from './routes/sharedItineraryRoutes.js';
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Standard middlewares
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Welcome Route for API
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to GlobiAI Travel Planner API!',
    version: '1.0.0',
    status: 'Operational',
  });
});

// Authentication Routes
app.use('/api/auth', authRoutes);

// File Upload Routes
app.use('/api/uploads', uploadRoutes);

// Itinerary Generation Routes
app.use('/api/itinerary', itineraryRoutes);

// Public Shared Itinerary Routes (Unauthenticated)
app.use('/api/shared-itinerary', sharedItineraryRoutes);

// Error handling middlewares
app.use(notFound);
app.use(errorHandler);

// Listen to Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
