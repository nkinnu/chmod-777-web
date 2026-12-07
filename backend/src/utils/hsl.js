// HSL Digitransit -haku. Selain ei puhu HSL:lle suoraan, joten API-avain pysyy palvelimella.
import config from '../config.js';
import {ApiError} from './errors.js';

const URL = 'https://api.digitransit.fi/routing/v2/hsl/gtfs/v1';
const KYSELY = `query ($id: String!) { stop(id: $id) { name
  stoptimesWithoutPatterns(numberOfDepartures: 6) {
    serviceDay realtimeDeparture realtime headsign trip { route { shortName } } } } }`;

const valimuisti = new Map(); // 30 s välimuisti, ettei HSL:ää kuormiteta turhaan
const kello = new Intl.DateTimeFormat('fi-FI', {hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Helsinki'});

export async function getDepartures(stopId) {
  if (!config.hslKey) throw new ApiError(503, 'TRANSIT_UNAVAILABLE', 'HSL-rajapinnan avain puuttuu palvelimelta');
  const vanha = valimuisti.get(stopId);
  if (vanha && Date.now() - vanha.at < 30000) return vanha.data;

  let json;
  try {
    const res = await fetch(URL, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'digitransit-subscription-key': config.hslKey},
      body: JSON.stringify({query: KYSELY, variables: {id: stopId}}),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`HSL vastasi ${res.status}`);
    json = await res.json();
  } catch (err) {
    console.error('HSL-virhe:', err.message);
    if (vanha) return vanha.data; // vanhaa dataa on parempi kuin ei mitään
    throw new ApiError(502, 'TRANSIT_UNAVAILABLE', 'Aikataulut eivät ole juuri nyt saatavilla');
  }

  const stop = json.data?.stop;
  if (!stop) throw new ApiError(404, 'NOT_FOUND', `Pysäkkiä ${stopId} ei löydy HSL:n datasta`);

  const data = {
    stop_name: stop.name,
    departures: stop.stoptimesWithoutPatterns.map((s) => {
      const aika = (s.serviceDay + s.realtimeDeparture) * 1000; // sekunteja vuorokauden alusta
      return {
        line: s.trip.route.shortName,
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
