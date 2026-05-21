import User from '../models/User.js';
import generateOtp from '../utils/generateOtp.js';
import generateToken from '../utils/generateToken.js';
import { sendVerificationOtpEmail, sendResetOtpEmail } from '../utils/sendEmail.js';
import { asyncHandler } from '../middlewares/errorMiddleware.js';

/**
 * @desc    Register a new user (Signup)
 * @route   POST /api/auth/signup
 * @access  Public
 */
export const registerUser = asyncHandler(async (req, res) => {
  const { name, tagline, email, password, confirmPassword } = req.body;

  // 1. Validation
  if (!name || !email || !password || !confirmPassword) {
    res.status(400);
    throw new Error('All fields are required');
  }

  if (password !== confirmPassword) {
    res.status(400);
    throw new Error('Passwords do not match');
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  // 2. Check if user already exists
  const existingUser = await User.findOne({ email });

  const otp = generateOtp();
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  if (existingUser) {
    if (existingUser.isVerified) {
      res.status(400);
      throw new Error('User already exists');
    } else {
      // Check Rate Limiting for unverified users trying to register again
      const rateLimit = existingUser.checkOtpRateLimit();
      if (rateLimit.limited) {
        res.status(429);
        throw new Error(rateLimit.reason);
      }

      // Update info and send fresh OTP
      existingUser.name = name;
      existingUser.tagline = tagline || 'Solo Traveler';
      existingUser.password = password; // Pre-save hook hashes this
      existingUser.otp = otp;
      existingUser.otpExpires = otpExpires;
      existingUser.otpTimestamps.push(new Date());

      await existingUser.save();
      await sendVerificationOtpEmail(email, name, otp);

      return res.status(200).json({
        success: true,
        message: 'OTP sent.',
      });
    }
  }

  // 3. Create unverified user
  const user = await User.create({
    name,
    tagline: tagline || 'Solo Traveler',
    email,
    password,
    isVerified: false,
    otp,
    otpExpires,
    otpTimestamps: [new Date()], // Track first OTP request timestamp
  });

  // 4. Send email OTP
  await sendVerificationOtpEmail(email, name, otp);

  res.status(201).json({
    success: true,
    message: 'OTP sent.',
  });
});

/**
 * @desc    Verify email OTP
 * @route   POST /api/auth/verify-otp
 * @access  Public
 */
export const verifyEmailOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    res.status(400);
    throw new Error('Email and OTP are required');
  }

  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error("Can't find the user");
  }

  if (user.isVerified) {
    res.status(400);
    throw new Error('Already verified. Please log in.');
  }

  // Check if OTP matches and is not expired
  if (user.otp !== otp || user.otpExpires < Date.now()) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }

  // Mark as verified
  user.isVerified = true;
  user.otp = null;
  user.otpExpires = null;
  await user.save();

  // Generate JWT token
  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Welcome onboard!',
    user: {
      _id: user._id,
      name: user.name,
      tagline: user.tagline,
      email: user.email,
      token,
    },
  });
});

/**
 * @desc    Resend OTP code
 * @route   POST /api/auth/resend-otp
 * @access  Public
 */
export const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    res.status(400);
    throw new Error('Email is required');
  }

  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error("Can't find the user");
  }

  if (user.isVerified) {
    res.status(400);
    throw new Error('Already verified.');
  }

  // Rate Limiting check
  const rateLimit = user.checkOtpRateLimit();
  if (rateLimit.limited) {
    res.status(429);
    throw new Error(rateLimit.reason);
  }

  const otp = generateOtp();
  user.otp = otp;
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  user.otpTimestamps.push(new Date());
  await user.save();

  await sendVerificationOtpEmail(email, user.name, otp);

  res.status(200).json({
    success: true,
    message: 'OTP sent.',
  });
});

/**
 * @desc    Authenticate User (Login)
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error("Can't find the user");
  }

  // Auto OTP Verification Flow for Unverified Users
  if (!user.isVerified) {
    const rateLimit = user.checkOtpRateLimit();
    if (rateLimit.limited) {
      return res.status(401).json({
        success: false,
        message: `Email not verified. ${rateLimit.reason}`,
        requireVerification: true,
        email: user.email,
      });
    }

    const otp = generateOtp();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    user.otpTimestamps.push(new Date());
    await user.save();

    await sendVerificationOtpEmail(user.email, user.name, otp);

    return res.status(401).json({
      success: false,
      message: 'Email not verified. We sent a new OTP.',
      requireVerification: true,
      email: user.email,
    });
  }

  // Match hashed password
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    res.status(401);
    throw new Error('Incorrect password');
  }

  // Generate JWT token
  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Login successful!',
    user: {
      _id: user._id,
      name: user.name,
      tagline: user.tagline,
      email: user.email,
      token,
    },
  });
});

/**
 * @desc    Forgot Password - Request reset OTP
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    res.status(400);
    throw new Error('Email is required');
  }

  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error("Can't find the user");
  }

  // Rate Limiting check
  const rateLimit = user.checkOtpRateLimit();
  if (rateLimit.limited) {
    res.status(429);
    throw new Error(rateLimit.reason);
  }

  const resetOtp = generateOtp();
  user.resetOtp = resetOtp;
  user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  user.otpTimestamps.push(new Date());
  await user.save();

  await sendResetOtpEmail(email, user.name, resetOtp);

  res.status(200).json({
    success: true,
    message: 'OTP sent.',
  });
});

/**
 * @desc    Reset Password using OTP
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword, confirmPassword } = req.body;

  if (!email || !otp || !newPassword || !confirmPassword) {
    res.status(400);
    throw new Error('All fields are required');
  }

  if (newPassword !== confirmPassword) {
    res.status(400);
    throw new Error('Passwords do not match');
  }

  if (newPassword.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error("Can't find the user");
  }

  // Check if reset OTP is valid and has not expired
  if (user.resetOtp !== otp || user.resetOtpExpires < Date.now()) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }

  // Update password and clear reset OTP fields
  user.password = newPassword; // Pre-save hook hashes this
  user.resetOtp = null;
  user.resetOtpExpires = null;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});
