// Asetukset luetaan .env-tiedostosta. Salaisuuksia ei koskaan kirjoiteta koodiin.
import dotenv from 'dotenv';

dotenv.config({quiet: true});

const puuttuu = ['DB_USER', 'DB_NAME', 'JWT_SECRET'].filter((k) => !process.env[k]);
if (puuttuu.length) {
  console.error(`.env-tiedostosta puuttuu: ${puuttuu.join(', ')}`);
  process.exit(1);
}

export default {
  port: Number(process.env.PORT) || 3000,
  production: process.env.NODE_ENV === 'production',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
  },
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  hslKey: process.env.DIGITRANSIT_API_KEY || '',
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
};
