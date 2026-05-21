import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Solo Traveler',
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: String,
      default: null,
    },
    otpExpires: {
      type: Date,
      default: null,
    },
    resetOtp: {
      type: String,
      default: null,
    },
    resetOtpExpires: {
      type: Date,
      default: null,
    },
    otpTimestamps: {
      type: [Date],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// 24-hour TTL index to automatically delete unverified accounts
userSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: 24 * 60 * 60, // 24 hours
    partialFilterExpression: { isVerified: false },
  }
);

// Check OTP rate limits (max 3/10m, 5/1h, 10/24h per email)
userSchema.methods.checkOtpRateLimit = function () {
  const now = new Date();
  const tenMinsAgo = new Date(now - 10 * 60 * 1000);
  const oneHourAgo = new Date(now - 60 * 60 * 1000);
  const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);

  // Keep only timestamps from the last 24 hours
  this.otpTimestamps = this.otpTimestamps.filter((t) => t >= oneDayAgo);

  const tenMinRequests = this.otpTimestamps.filter((t) => t >= tenMinsAgo).length;
  const hourRequests = this.otpTimestamps.filter((t) => t >= oneHourAgo).length;
  const dayRequests = this.otpTimestamps.length; // Already filtered for 24h

  if (tenMinRequests >= 3) {
    return { limited: true, reason: 'Too many requests. Try again in 10 minutes.' };
  }
  if (hourRequests >= 5) {
    return { limited: true, reason: 'Max 5 OTPs per hour. Please wait.' };
  }
  if (dayRequests >= 10) {
    return { limited: true, reason: 'Max 10 OTPs per day. Please wait.' };
  }

  return { limited: false };
};

// Encrypt password using bcryptjs pre-save middleware
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
