import { config as loadEnv } from 'dotenv';

loadEnv();

const databaseURL = process.env.DATABASE_URL;

if (!databaseURL) {
  throw new Error('DATABASE_URL is missing. Copy .env.example to .env first.');
}

export const dbConfig = {
  database: {
    databaseURL,
  },
};
