import {
  MAX_HSL_STOPS,
  MOCK_HSL_DEPARTURE_TEMPLATES,
  MOCK_HSL_STOP_CATALOG,
} from '../data/infoscreen';
import {apiRequest} from './apiClient';

const DEFAULT_FALLBACK_DEPARTURES = [
  {line: '500', mode: 'BUS', headsign: 'Itäkeskus', offsetMinutes: 4, realtime: true},
  {line: '510', mode: 'BUS', headsign: 'Herttoniemi', offsetMinutes: 9, realtime: true},
  {line: '500', mode: 'BUS', headsign: 'Munkkivuori', offsetMinutes: 15, realtime: false},
  {line: '510', mode: 'BUS', headsign: 'Westendinasema', offsetMinutes: 21, realtime: true},
];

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
 * Fetches upcoming HSL departures for up to 2 stops via GET /api/v1/transit/by-token/:screenToken.
 * Falls back automatically to dynamic mock departures when the backend or HSL API key is unavailable.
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
  if (screenToken) {
    const res = await apiRequest(
      `/transit/by-token/${encodeURIComponent(screenToken)}`,
      {signal, auth: false}
    );

    if (res.online && res.ok && res.data) {
      const nowEpoch = Math.floor(Date.now() / 1000);
      const rawStops = Array.isArray(res.data.stops)
        ? res.data.stops
        : Array.isArray(res.data.departures)
          ? [
              {
                gtfsId: fallbackStops[0]?.gtfsId || 'live-1',
                stop_name: res.data.stop_name,
                departures: res.data.departures,
              },
            ]
          : [];

      if (rawStops.length > 0) {
        const mappedStops = rawStops.slice(0, MAX_HSL_STOPS).map((st, idx) => ({
          gtfsId: st.gtfsId || fallbackStops[idx]?.gtfsId || `live-${idx}`,
          name: st.stop_name || st.name || fallbackStops[idx]?.name || 'HSL-pysäkki',
          code: st.code || fallbackStops[idx]?.code || '',
          platformCode: st.platformCode || fallbackStops[idx]?.platformCode || null,
          departures: (st.departures || [])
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
        }));

        return {
          source: 'live',
          updatedAt: new Date().toISOString(),
          stops: mappedStops,
        };
      }
    }
  }

  return buildMockDepartures(fallbackStops, numberOfDepartures);
}

/**
 * Searches HSL stops via backend proxy GET /api/v1/transit/search?q=... or local catalog fallback.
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
