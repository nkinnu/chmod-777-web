// Estää salasanan arvaamisen: 10 yritystä / 15 min / IP-osoite
import rateLimit from 'express-rate-limit';
import {fail} from '../utils/response.js';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json(fail('TOO_MANY_REQUESTS', 'Liian monta yritystä, yritä myöhemmin uudelleen')),
});
