import {ok} from '../../utils/response.js';
import {ApiError} from '../../utils/errors.js';
import {getDepartures, searchStops} from '../../utils/hsl.js';
import {findLocation, findLocationByToken} from '../models/location-model.js';

async function loadLocationTransit(loc) {
  const stopIds = [loc.hsl_stop_id, loc.hsl_stop_id_2].filter(Boolean);
  if (!stopIds.length) {
    throw new ApiError(404, 'NOT_FOUND', 'Toimipisteelle ei ole määritetty HSL-pysäkkiä');
  }

  const results = await Promise.all(stopIds.map((stopId) => getDepartures(stopId)));
  const primary = results[0];

  return {
    stop_name: primary.stop_name,
    departures: primary.departures,
    stops: results,
  };
}

// Toimipisteen HSL-pysäkkien (1-2 kpl) seuraavat lähdöt
export const getTransit = async (req, res) => {
  const loc = await findLocation(Number(req.params.locationId));
  if (!loc.is_active) throw new ApiError(404, 'NOT_FOUND', 'Toimipistettä ei löytynyt');
  res.json(ok(await loadLocationTransit(loc)));
};

export const getTransitByToken = async (req, res) => {
  const loc = await findLocationByToken(req.params.screenToken);
  res.json(ok(await loadLocationTransit(loc)));
};

export const searchTransitStops = async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json(ok([]));
  res.json(ok(await searchStops(q)));
};
