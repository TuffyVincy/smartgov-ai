import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const rawSecret = process.env.JWT_SECRET || '';

if (nodeEnv === 'production' && rawSecret.length < 32) {
  throw new Error(
    'FATAL: JWT_SECRET must be set and at least 32 characters in production.'
  );
}

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  corsOrigins: allowedOrigins,
  jwtSecret: rawSecret || 'smartgov_dev_only_secret_replace_for_prod_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  aiApiKey: process.env.AI_API_KEY || '',
  aiModel: process.env.AI_MODEL || 'gemini-3.8-flash',
};
