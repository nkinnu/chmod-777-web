// Kirjautumisen (JWT) ja roolien tarkistus
import jwt from 'jsonwebtoken';
import config from '../config.js';
import {ApiError} from '../utils/errors.js';

// Lukee tokenin "Authorization: Bearer <token>" -otsakkeesta. Palauttaa käyttäjän tai undefined.
function lueKayttaja(req) {
  const [tyyppi, token] = (req.headers.authorization || '').split(' ');
  if (tyyppi !== 'Bearer' || !token) return undefined;
  try {
    const {id, role} = jwt.verify(token, config.jwtSecret);
    return {id, role};
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'TOKEN_EXPIRED', 'Istunto on vanhentunut, kirjaudu uudelleen');
    }
    throw new ApiError(401, 'UNAUTHORIZED', 'Virheellinen tunniste');
  }
}

// Kirjautuminen vaaditaan
export const authenticate = (req, res, next) => {
  req.user = lueKayttaja(req);
  if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Kirjautuminen vaaditaan');
  next();
};

// Kirjautuminen valinnainen: req.user asetetaan vain, jos token on mukana
export const optionalAuth = (req, res, next) => {
  req.user = lueKayttaja(req);
  next();
};

// Vaatii tietyn roolin, esim. requireRole('admin')
export const requireRole =
  (...roolit) =>
  (req, res, next) => {
    if (!roolit.includes(req.user?.role)) {
      throw new ApiError(403, 'FORBIDDEN', 'Sinulla ei ole oikeutta tähän toimintoon');
    }
    next();
  };

// Reittien lyhenteet: kirjautunut admin, frontdesk/admin tai ohjaaja/admin
export const adminOnly = [authenticate, requireRole('admin')];
export const staffOrAdmin = [authenticate, requireRole('frontdesk', 'admin')];
export const trainerOrAdmin = [authenticate, requireRole('ohjaaja', 'admin')];
