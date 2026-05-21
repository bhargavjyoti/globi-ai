import jwt from 'jsonwebtoken';

/**
 * Sign and generate a JWT token for a given user ID
 * @param {string} id - The user ID
 * @returns {string} The signed JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

export default generateToken;
