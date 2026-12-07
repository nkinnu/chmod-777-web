import {
  MAX_HSL_STOPS,
  MOCK_HSL_DEPARTURE_TEMPLATES,
  MOCK_HSL_STOP_CATALOG,
} from '../data/infoscreen';
import {apiRequest} from './apiClient';
import {resolveLocationIdFromToken} from './infoscreenService';

const DEFAULT_FALLBACK_DEPARTURES = [
  {line: '500', mode: 'BUS', headsign: 'Itäkeskus', offsetMinutes: 4, realtime: true},
  {line: '510', mode: 'BUS', headsign: 'Herttoniemi', offsetMinutes: 9, realtime: true},
  {line: '500', mode: 'BUS', headsign: 'Munkkivuori', offsetMinutes: 15, realtime: false},
  {line: '510', mode: 'BUS', headsign: 'Westendinasema', offsetMinutes: 21, realtime: true},
];

/**
 * Infers HSL transport mode badge from line code when backend omits route mode.
 *
 * @param {string} line - Route short name (e.g. 'M1', 'A', '550', '20').
 * @returns {'BUS' | 'TRAM' | 'SUBWAY' | 'RAIL'} Inferred mode.
 */
function inferTransitMode(line = '') {
  const upper = String(line).toUpperCase();
  if (upper.startsWith('M')) {
    return 'SUBWAY';
  }
  if (/^[A-Z]$/.test(upper)) {
    return 'RAIL';
  }
  if (['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '13', '15', '550'].includes(upper)) {
    return 'TRAM';
  }
  return 'BUS';
}

/**
 * Generates dynamic mock departures relative to the current time for up to 2 stops.
 *
 * @param {Array<Object>} stops - Configured HSL stops for the location.
 * @param {number} count - Max departures per stop.
 * @returns {{source: 'mock', updatedAt: string, stops: Array<Object>}} Mock departure payload.
 */
function buildMockDepartures(stops, count) {
  const nowMs = Date.now();
  const nowEpoch = Math.floor(nowMs / 1000);

  const normalizedStops = (stops || []).slice(0, MAX_HSL_STOPS).map((stop) => {
    const templates =
      MOCK_HSL_DEPARTURE_TEMPLATES[stop.gtfsId] || DEFAULT_FALLBACK_DEPARTURES;

    const departures = templates.slice(0, count).map((item) => {
      const departureEpoch = nowEpoch + item.offsetMinutes * 60;
      return {
        line: item.line,
        mode: item.mode,
        headsign: item.headsign,
        departureEpoch,
        minutesUntil: item.offsetMinutes,
        realtime: item.realtime,
        delaySeconds: 0,
      };
    });

    return {
      gtfsId: stop.gtfsId,
      name: stop.name,
      code: stop.code || '',
      platformCode: stop.platformCode || null,
      departures,
    };
  });

  return {
    source: 'mock',
    updatedAt: new Date(nowMs).toISOString(),
    stops: normalizedStops,
  };
}

/**
 * Fetches upcoming HSL departures from GET /api/v1/transit/:locationId.
 * Falls back automatically to dynamic mock departures when the backend or HSL key is unavailable.
 *
 * @param {string} screenToken - Location's opaque infoscreen token.
 * @param {Array<Object>} fallbackStops - Stop metadata used for mock fallback and 2nd stop.
 * @param {Object} [options] - Optional request settings.
 * @param {number} [options.numberOfDepartures=5] - Number of departures per stop.
 * @param {AbortSignal} [options.signal] - Optional abort signal.
 * @returns {Promise<{source: 'live' | 'mock', updatedAt: string, stops: Array<Object>}>} Departure data.
 */
export async function fetchStopDepartures(
  screenToken,
  fallbackStops = [],
  {numberOfDepartures = 5, signal} = {}
) {
  const locationId = resolveLocationIdFromToken(screenToken);

  if (locationId) {
    const res = await apiRequest(`/transit/${locationId}`, {
      signal,
      auth: false,
    });

    if (res.online && res.ok && res.data && Array.isArray(res.data.departures)) {
      const nowEpoch = Math.floor(Date.now() / 1000);
      const primaryStopMeta = fallbackStops[0] || {};
      const liveStop = {
        gtfsId: primaryStopMeta.gtfsId || `live-${locationId}`,
        name: res.data.stop_name || primaryStopMeta.name || 'HSL-pysäkki',
        code: primaryStopMeta.code || '',
        platformCode: primaryStopMeta.platformCode || null,
        departures: res.data.departures
          .slice(0, numberOfDepartures)
          .map((dep) => ({
            line: dep.line,
            mode: dep.mode || inferTransitMode(dep.line),
            headsign: dep.destination || dep.headsign || '',
            departureEpoch: nowEpoch + (dep.minutes_until || 0) * 60,
            minutesUntil: dep.minutes_until,
            realtime: Boolean(dep.realtime),
            delaySeconds: 0,
          })),
      };

      const stops = [liveStop];
      // Preserve optional 2nd stop from local mock until backend stores hsl_stop_id_2
      if (fallbackStops.length > 1) {
        const secondaryMock = buildMockDepartures(
          [fallbackStops[1]],
          numberOfDepartures
        );
        if (secondaryMock.stops[0]) {
          stops.push(secondaryMock.stops[0]);
        }
      }

      return {
        source: 'live',
        updatedAt: new Date().toISOString(),
        stops: stops.slice(0, MAX_HSL_STOPS),
      };
    }
  }

  return buildMockDepartures(fallbackStops, numberOfDepartures);
}

/**
 * Searches HSL stops via backend proxy (when available) or local stop catalog fallback.
 *
 * @param {string} query - Stop name or short code query.
 * @param {Object} [options] - Optional request settings.
 * @param {AbortSignal} [options.signal] - Optional abort signal.
 * @returns {Promise<{source: 'live' | 'mock', stops: Array<Object>}>} Matching HSL stops.
 */
export async function searchHslStops(query, {signal} = {}) {
  const trimmed = (query || '').trim();
  if (!trimmed) {
    return {source: 'mock', stops: []};
  }

  const res = await apiRequest(
    `/transit/search?q=${encodeURIComponent(trimmed)}`,
    {signal}
  );
  if (res.online && res.ok && Array.isArray(res.data)) {
    return {source: 'live', stops: res.data};
  }

  const lower = trimmed.toLowerCase();
  const matches = MOCK_HSL_STOP_CATALOG.filter(
    (stop) =>
      stop.name.toLowerCase().includes(lower) ||
      stop.code.toLowerCase().includes(lower) ||
      stop.gtfsId.toLowerCase().includes(lower)
  );

  return {source: 'mock', stops: matches};
}
