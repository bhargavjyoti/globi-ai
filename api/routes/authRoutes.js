import express from 'express';
import {
  registerUser,
  verifyEmailOtp,
  resendOtp,
  loginUser,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';

const router = express.Router();

// Signup Route
router.post('/signup', registerUser);

// OTP Verification Route
router.post('/verify-otp', verifyEmailOtp);

// Resend OTP Route
router.post('/resend-otp', resendOtp);

// Login Route
router.post('/login', loginUser);

// Forgot Password Route
router.post('/forgot-password', forgotPassword);

// Reset Password Route
router.post('/reset-password', resetPassword);

export default router;
