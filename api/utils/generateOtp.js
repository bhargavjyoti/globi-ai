/**
 * Generates a random 6-digit numeric string for OTP verification.
 * @returns {string} The generated OTP
 */
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export default generateOtp;
