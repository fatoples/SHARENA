const path = require('path');
const dotenv = require('dotenv');

// Load backend/.env first, then workspace root .env as fallback
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const JWT_SECRET = process.env.JWT_SECRET || 'sharena_super_secret_jwt_key_2026_dev_academic';

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.warn('[SHARENA Security] JWT_SECRET tidak ditemukan di environment production.');
}

module.exports = {
  JWT_SECRET
};
