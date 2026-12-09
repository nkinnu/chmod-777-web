// Virheenkäsittelijät. Liitetään app.js:ssä viimeisiksi.
import config from '../config.js';
import {ApiError} from '../utils/errors.js';
import {fail} from '../utils/response.js';

export const notFoundHandler = (req, res) => {
  res.status(404).json(fail('NOT_FOUND', 'Reittiä ei löydy'));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.status).json(fail(err.code, err.message, err.details));
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json(fail('INVALID_JSON', 'Pyynnön JSON on virheellinen'));
  }
  // MariaDB-virheet
  if (err.errno === 1062) return res.status(409).json(fail('DUPLICATE', 'Arvo on jo käytössä'));
  if (err.errno === 1451) {
    return res.status(409).json(fail('IN_USE', 'Kohdetta ei voi poistaa, koska sitä käytetään varauksissa'));
  }
  if (err.errno === 1452) return res.status(400).json(fail('INVALID_REFERENCE', 'Viitattua kohdetta ei ole olemassa'));

  console.error(err);
  return res.status(500).json(fail('INTERNAL_ERROR', config.production ? 'Palvelinvirhe' : err.message));
};
