import {
  MAX_HSL_STOPS,
  MOCK_HSL_DEPARTURE_TEMPLATES,
  MOCK_HSL_STOP_CATALOG,
} from '../data/infoscreen';

const DEFAULT_FALLBACK_DEPARTURES = [
  {line: '500', mode: 'BUS', headsign: 'Itäkeskus', offsetMinutes: 4, realtime: true},
  {line: '510', mode: 'BUS', headsign: 'Herttoniemi', offsetMinutes: 9, realtime: true},
  {line: '500', mode: 'BUS', headsign: 'Munkkivuori', offsetMinutes: 15, realtime: false},
  {line: '510', mode: 'BUS', headsign: 'Westendinasema', offsetMinutes: 21, realtime: true},
];

/**
 * Checks whether a Fetch Response contains JSON payload (guards against SPA HTML fallback).
 *
 * @param {Response} response - Fetch response object.
 * @returns {boolean} True when response is JSON.
 */
function isJsonResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  return contentType.toLowerCase().includes('application/json');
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
 * Fetches upcoming HSL departures for a location's configured stops via the same-origin backend API.
 * Falls back automatically to dynamic mock departures when the backend endpoint is not yet deployed.
 *
 * @param {string} screenToken - Location's opaque infoscreen token.
 * @param {Array<Object>} fallbackStops - Stop metadata used for mock fallback.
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
  const safeToken = encodeURIComponent(screenToken);
  const url = `/api/infoscreen/${safeToken}/departures?count=${numberOfDepartures}`;

  try {
    const response = await fetch(url, {
      headers: {Accept: 'application/json'},
      signal,
    });

    if (response.ok && isJsonResponse(response)) {
      const payload = await response.json();
      if (Array.isArray(payload.stops)) {
        return {
          source: payload.source || 'live',
          updatedAt: payload.updatedAt || new Date().toISOString(),
          stops: payload.stops.slice(0, MAX_HSL_STOPS),
        };
      }
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
  }

  return buildMockDepartures(fallbackStops, numberOfDepartures);
}

/**
 * Searches HSL stops via the backend proxy (/api/hsl/stops) for future admin/frontdesk use.
 * Falls back to a local mock stop catalog when the backend is unavailable.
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

  try {
    const response = await fetch(
      `/api/hsl/stops?q=${encodeURIComponent(trimmed)}`,
      {
        headers: {Accept: 'application/json'},
        signal,
      }
    );

    if (response.ok && isJsonResponse(response)) {
      const payload = await response.json();
      if (Array.isArray(payload.stops)) {
        return {source: 'live', stops: payload.stops};
      }
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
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
