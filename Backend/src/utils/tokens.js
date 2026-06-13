const jwt = require('jsonwebtoken');

const createToken = (userId) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is missing. Add it to Backend/.env.');
  }

  return jwt.sign({ id: userId }, secret, { expiresIn: '7d' });
};

module.exports = { createToken };
