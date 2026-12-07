import {ok} from '../../utils/response.js';
import {ApiError} from '../../utils/errors.js';
import {getDepartures} from '../../utils/hsl.js';
import {findLocation} from '../models/location-model.js';

// Toimipisteen HSL-pysäkin seuraavat lähdöt
export const getTransit = async (req, res) => {
  const loc = await findLocation(Number(req.params.locationId));
  if (!loc.is_active) throw new ApiError(404, 'NOT_FOUND', 'Toimipistettä ei löytynyt');
  if (!loc.hsl_stop_id) throw new ApiError(404, 'NOT_FOUND', 'Toimipisteelle ei ole määritetty HSL-pysäkkiä');
  res.json(ok(await getDepartures(loc.hsl_stop_id)));
};
