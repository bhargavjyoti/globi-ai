import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from './errorMiddleware.js';

/**
 * Protect routes - Enforce JWT validation and email verification
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Retrieve token from Authorization header (Bearer <token>)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Decode token to extract user ID
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user from DB, omitting the password field
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('User not found');
      }

      // Enforce email verification check
      if (!req.user.isVerified) {
        res.status(403);
        throw new Error('Email verification required');
      }

      // Successfully authorized
      next();
    } catch (error) {
      console.error(`Authorization Error: ${error.message}`);
      res.status(401);
      throw new Error(error.message === 'Email verification required' ? 'Email verification required' : 'Not authorized');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, token missing');
  }
});
