// HSL Digitransit -haku. Selain ei puhu HSL:lle suoraan, joten API-avain pysyy palvelimella.
import config from '../config.js';
import {ApiError} from './errors.js';

const URL = 'https://api.digitransit.fi/routing/v2/hsl/gtfs/v1';
const KYSELY = `query ($id: String!) { stop(id: $id) { gtfsId name code platformCode
  stoptimesWithoutPatterns(numberOfDepartures: 6) {
    serviceDay realtimeDeparture realtime headsign trip { route { shortName mode } } } } }`;

const HAKUKYSELY = `query ($name: String!) { stops(name: $name) { gtfsId name code platformCode } }`;

const valimuisti = new Map(); // 30 s välimuisti, ettei HSL:ää kuormiteta turhaan
const kello = new Intl.DateTimeFormat('fi-FI', {hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Helsinki'});

async function postDigitransit(query, variables) {
  if (!config.hslKey) throw new ApiError(503, 'TRANSIT_UNAVAILABLE', 'HSL-rajapinnan avain puuttuu palvelimelta');
  const res = await fetch(URL, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'digitransit-subscription-key': config.hslKey},
    body: JSON.stringify({query, variables}),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`HSL vastasi ${res.status}`);
  return res.json();
}

export async function getDepartures(stopId) {
  if (!config.hslKey) throw new ApiError(503, 'TRANSIT_UNAVAILABLE', 'HSL-rajapinnan avain puuttuu palvelimelta');
  const vanha = valimuisti.get(stopId);
  if (vanha && Date.now() - vanha.at < 30000) return vanha.data;

  let json;
  try {
    json = await postDigitransit(KYSELY, {id: stopId});
  } catch (err) {
    console.error('HSL-virhe:', err.message);
    if (vanha) return vanha.data; // vanhaa dataa on parempi kuin ei mitään
    throw new ApiError(502, 'TRANSIT_UNAVAILABLE', 'Aikataulut eivät ole juuri nyt saatavilla');
  }

  const stop = json.data?.stop;
  if (!stop) throw new ApiError(404, 'NOT_FOUND', `Pysäkkiä ${stopId} ei löydy HSL:n datasta`);

  const data = {
    gtfsId: stop.gtfsId || stopId,
    stop_name: stop.name,
    code: stop.code || '',
    platformCode: stop.platformCode || null,
    departures: stop.stoptimesWithoutPatterns.map((s) => {
      const aika = (s.serviceDay + s.realtimeDeparture) * 1000;
      return {
        line: s.trip.route.shortName,
        mode: s.trip.route.mode || 'BUS',
        destination: s.headsign,
        departure_time: kello.format(aika),
        realtime: s.realtime,
        minutes_until: Math.max(0, Math.round((aika - Date.now()) / 60000)),
      };
    }),
  };
  valimuisti.set(stopId, {at: Date.now(), data});
  return data;
}

export async function searchStops(name) {
  const json = await postDigitransit(HAKUKYSELY, {name});
  const stops = Array.isArray(json.data?.stops) ? json.data.stops : [];
  return stops.slice(0, 12).map((s) => ({
    gtfsId: s.gtfsId,
    name: s.name,
    code: s.code || '',
    platformCode: s.platformCode || null,
  }));
}
