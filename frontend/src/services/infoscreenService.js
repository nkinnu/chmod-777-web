import locations from '../data/locations';
import {
  initialInfoScreens,
  MAX_HSL_STOPS,
  MOCK_HSL_STOP_CATALOG,
  MOCK_SCREEN_TOKENS,
} from '../data/infoscreen';
import {apiRequest} from './apiClient';

const STORAGE_KEY = 'moveit_infoscreen_v1';
const CHANNEL_NAME = 'moveit-infoscreen';

const TOKEN_TO_LOCATION_ID = {
  f4c9a2e7b81d4e60a3f5c912d84e7b10: 1,
  '9b2e6d41c7a54f83b109e6d2a4c8f351': 2,
  '3e8a1c59d4b247f69e02a7c5b1d9e482': 3,
};

const CATEGORY_COLOR_MAP = {
  boulder: 'bg-amber-400',
  rope: 'bg-orange-400',
  yoga: 'bg-sky-400',
  gym: 'bg-green-400',
  spinning: 'bg-red-400',
};

const CATEGORY_LABEL_MAP = {
  boulder: 'Boulder',
  rope: 'Köysikiipeily',
  yoga: 'Jooga',
  gym: 'Voima',
  spinning: 'Spinning',
};

/**
 * Resolves an opaque screen token for a location object or numeric location ID.
 * Uses the DB screen_token when present.
 *
 * @param {number | Object} locationOrId - Location object or numeric location ID.
 * @returns {string} Opaque screen token.
 */
export function getTokenForLocationId(locationOrId) {
  if (typeof locationOrId === 'object' && locationOrId?.screen_token) {
    return locationOrId.screen_token;
  }
  const id =
    typeof locationOrId === 'object' ? locationOrId?.id : Number(locationOrId);
  const known = Object.entries(TOKEN_TO_LOCATION_ID).find(
    ([, mappedId]) => mappedId === Number(id)
  );
  if (known) {
    return known[0];
  }
  const hexId = Number(id || 1).toString(16).padStart(4, '0');
  return `mv777k8c4e19a2b6d0f3${hexId}9e5a`;
}

/**
 * Resolves a numeric backend location ID from a known development token.
 *
 * @param {string} screenToken - Opaque token from URL.
 * @returns {number | null} Numeric location ID or null.
 */
export function resolveLocationIdFromToken(screenToken) {
  if (!screenToken) {
    return null;
  }
  if (TOKEN_TO_LOCATION_ID[screenToken]) {
    return TOKEN_TO_LOCATION_ID[screenToken];
  }
  const match = screenToken.match(/^mv777k8c4e19a2b6d0f3([0-9a-f]{4})9e5a$/);
  if (match) {
    const parsed = Number.parseInt(match[1], 16);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

/**
 * Checks whether a banner is currently active and has not expired.
 *
 * @param {Object | null} banner - Banner object.
 * @param {number} [nowMs=Date.now()] - Reference timestamp in milliseconds.
 * @returns {boolean} True when the banner should be shown.
 */
export function isBannerActive(banner, nowMs = Date.now()) {
  if (!banner || banner.active === false) {
    return false;
  }

  if (banner.expiresAt) {
    const expiresMs = Date.parse(banner.expiresAt);
    if (!Number.isNaN(expiresMs) && expiresMs <= nowMs) {
      return false;
    }
  }

  return Boolean(banner.title || banner.message);
}

function readOverrides() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {locations: {}, globalBanner: null};
    }
    const parsed = JSON.parse(raw);
    return {
      locations: parsed.locations || {},
      globalBanner: parsed.globalBanner || null,
    };
  } catch {
    return {locations: {}, globalBanner: null};
  }
}

function writeOverrides(nextState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota errors in private browsing modes.
  }

  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage({type: 'INFOSCREEN_UPDATED', updatedAt: Date.now()});
    channel.close();
  }
}

function enrichStopMetadata(gtfsId) {
  const known = MOCK_HSL_STOP_CATALOG.find((s) => s.gtfsId === gtfsId);
  if (known) {
    return known;
  }
  return {gtfsId, name: gtfsId, code: gtfsId, platformCode: null};
}

function resolveMockInfoScreen(screenToken) {
  const locationSlug = MOCK_SCREEN_TOKENS[screenToken];
  if (!locationSlug) {
    return {source: 'mock', notFound: true, data: null};
  }

  const location = locations.find((item) => item.slug === locationSlug);
  const defaults = initialInfoScreens[locationSlug];

  if (!location || !defaults) {
    return {source: 'mock', notFound: true, data: null};
  }

  const overrides = readOverrides();
  const locationOverride = overrides.locations[locationSlug] || {};

  const localBanner =
    'banner' in locationOverride ? locationOverride.banner : defaults.banner;
  const globalBanner = overrides.globalBanner;

  let effectiveBanner = null;
  if (isBannerActive(globalBanner) && globalBanner.severity === 'urgent') {
    effectiveBanner = globalBanner;
  } else if (isBannerActive(localBanner)) {
    effectiveBanner = localBanner;
  } else if (isBannerActive(globalBanner)) {
    effectiveBanner = globalBanner;
  }

  const hslStops = (
    locationOverride.hslStops ||
    defaults.hslStops ||
    []
  ).slice(0, MAX_HSL_STOPS);

  const announcements =
    locationOverride.announcements || defaults.announcements || [];

  return {
    source: 'mock',
    notFound: false,
    data: {
      location,
      banner: effectiveBanner,
      upcomingClasses: defaults.upcomingClasses || [],
      announcements,
      hslStops,
    },
  };
}

function mapLiveKioskToInfoScreen(kiosk) {
  const loc = kiosk.location || {};
  const liveBanner = kiosk.banner
    ? {
        id: kiosk.banner.id,
        title: kiosk.banner.title_fi || kiosk.banner.title_en || '',
        message: kiosk.banner.message_fi || kiosk.banner.message_en || '',
        severity: kiosk.banner.severity || 'info',
        scope: kiosk.banner.location_id === null ? 'all' : 'location',
        active: kiosk.banner.is_active !== false,
        expiresAt: kiosk.banner.ends_at || null,
      }
    : null;

  const stopIds = [loc.hsl_stop_id, loc.hsl_stop_id_2].filter(Boolean);
  const hslStops = stopIds.slice(0, MAX_HSL_STOPS).map(enrichStopMetadata);

  return {
    location: {
      id: loc.id,
      slug: loc.slug || `loc-${loc.id}`,
      name: loc.name || 'MoveIT',
      address: loc.address || '',
      opening_hours: loc.opening_hours || '',
      weekdays: loc.opening_hours || '',
      saturday: loc.opening_hours || '',
      sunday: loc.opening_hours || '',
      hsl_stop_id: loc.hsl_stop_id || null,
      hsl_stop_id_2: loc.hsl_stop_id_2 || null,
    },
    banner: isBannerActive(liveBanner) ? liveBanner : null,
    upcomingClasses: (kiosk.todays_upcoming_classes || []).map((cls) => ({
      id: cls.id,
      name: cls.title_fi || cls.title_en,
      category: CATEGORY_LABEL_MAP[cls.category] || cls.category,
      color: CATEGORY_COLOR_MAP[cls.category] || 'bg-primary',
      time: (cls.start_time || '').replace(':', '.'),
      duration: cls.duration_minutes || 60,
      room: cls.room_name || '',
      instructor: cls.instructor || '',
      spotsLeft: cls.available_slots ?? 0,
    })),
    announcements: (kiosk.announcements || []).map((item) => ({
      id: item.id,
      title: item.title_fi || item.title_en || 'Tiedote',
      body: item.message_fi || item.message_en || '',
      publishedAt: item.starts_at || new Date().toISOString(),
      scope: item.location_id === null ? 'all' : 'location',
    })),
    hslStops,
  };
}

/**
 * Fetches infoscreen data by opaque screen token via GET /api/v1/kiosk/by-token/:screenToken
 * with automatic fallback to local mock data when the backend is offline.
 *
 * @param {string} screenToken - Non-guessable per-location display token.
 * @param {Object} [options] - Optional request settings.
 * @param {AbortSignal} [options.signal] - Optional abort signal.
 * @returns {Promise<{source: 'live' | 'mock', notFound: boolean, data: Object | null}>} Infoscreen response.
 */
export async function fetchInfoScreenByToken(screenToken, {signal} = {}) {
  if (!screenToken) {
    return {source: 'mock', notFound: true, data: null};
  }

  const res = await apiRequest(
    `/kiosk/by-token/${encodeURIComponent(screenToken)}`,
    {signal, auth: false}
  );

  if (res.online) {
    if (res.status === 404) {
      return {source: 'live', notFound: true, data: null};
    }
    if (res.ok && res.data) {
      return {
        source: 'live',
        notFound: false,
        data: mapLiveKioskToInfoScreen(res.data),
      };
    }
  }

  return resolveMockInfoScreen(screenToken);
}

/**
 * Subscribes to live cross-tab infoscreen updates.
 *
 * @param {Function} onUpdate - Callback invoked when infoscreen settings change.
 * @returns {Function} Unsubscribe cleanup function.
 */
export function subscribeInfoScreenUpdates(onUpdate) {
  let channel = null;

  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.addEventListener('message', onUpdate);
  }

  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY) {
      onUpdate();
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    if (channel) {
      channel.removeEventListener('message', onUpdate);
      channel.close();
    }
    window.removeEventListener('storage', handleStorage);
  };
}

/**
 * Publishes a lobby banner to POST /api/v1/announcements (is_banner: true) and local sync store.
 *
 * @param {string | null} locationSlug - Target location slug, or null when scope is 'all'.
 * @param {Object} bannerData - Banner payload (title, message, severity, expiresAt, scope, locationId).
 * @returns {Promise<Object>} Created banner object.
 */
export async function publishBanner(locationSlug, bannerData) {
  const title = bannerData.title?.trim() || '';
  const message = bannerData.message?.trim() || '';
  const severity = bannerData.severity === 'urgent' ? 'urgent' : 'info';
  const locationId =
    bannerData.scope === 'all' || !locationSlug
      ? null
      : bannerData.locationId ?? null;

  const apiRes = await apiRequest('/announcements', {
    method: 'POST',
    body: {
      location_id: locationId,
      title_fi: title,
      title_en: title,
      message_fi: message,
      message_en: message,
      is_banner: true,
      severity,
      show_on_kiosk: true,
      is_active: true,
    },
  });

  const overrides = readOverrides();
  const banner = {
    id: apiRes.ok && apiRes.data?.id ? apiRes.data.id : `bnr-${Date.now()}`,
    title,
    message,
    severity,
    scope: bannerData.scope === 'all' ? 'all' : 'location',
    active: true,
    publishedAt: new Date().toISOString(),
    expiresAt: bannerData.expiresAt || null,
  };

  if (banner.scope === 'all' || !locationSlug) {
    overrides.globalBanner = banner;
  } else {
    overrides.locations[locationSlug] = {
      ...(overrides.locations[locationSlug] || {}),
      banner,
    };
  }

  writeOverrides(overrides);
  return banner;
}

/**
 * Clears the active banner via DELETE /api/v1/announcements/:id and updates local sync store.
 *
 * @param {string | null} locationSlug - Location slug, or null to clear global banner.
 * @param {number | string} [bannerId] - Optional backend announcement ID to delete.
 */
export async function clearBanner(locationSlug, bannerId) {
  if (typeof bannerId === 'number') {
    await apiRequest(`/announcements/${bannerId}`, {method: 'DELETE'});
  }

  const overrides = readOverrides();

  if (!locationSlug) {
    overrides.globalBanner = null;
  } else {
    overrides.locations[locationSlug] = {
      ...(overrides.locations[locationSlug] || {}),
      banner: null,
    };
  }

  writeOverrides(overrides);
}

/**
 * Updates the configured HSL stops (max 2) for a location and syncs both hsl_stop_id
 * and hsl_stop_id_2 to PUT /api/v1/locations/:id.
 *
 * @param {string} locationSlug - Target location slug.
 * @param {Array<Object>} stops - Up to 2 HSL stop objects ({gtfsId, name, code, platformCode}).
 * @param {number | null} [locationId=null] - Numeric backend location ID.
 */
export async function setLocationHslStops(
  locationSlug,
  stops,
  locationId = null
) {
  const limited = (stops || []).slice(0, MAX_HSL_STOPS);

  if (locationId) {
    await apiRequest(`/locations/${locationId}`, {
      method: 'PUT',
      body: {
        hsl_stop_id: limited[0]?.gtfsId || null,
        hsl_stop_id_2: limited[1]?.gtfsId || null,
      },
    });
  }

  const overrides = readOverrides();
  overrides.locations[locationSlug] = {
    ...(overrides.locations[locationSlug] || {}),
    hslStops: limited,
  };
  writeOverrides(overrides);
}

/**
 * Adds or deletes a non-banner location announcement in backend (/api/v1/announcements)
 * and updates local sync store.
 *
 * @param {string} locationSlug - Target location slug.
 * @param {Array<Object>} announcements - Updated announcements list.
 * @param {Object} [syncAction] - Optional backend sync descriptor ({type: 'add'|'delete', item, locationId, id}).
 */
export async function saveAnnouncements(
  locationSlug,
  announcements,
  syncAction = null
) {
  if (syncAction?.type === 'add' && syncAction.item) {
    await apiRequest('/announcements', {
      method: 'POST',
      body: {
        location_id: syncAction.locationId ?? null,
        title_fi: syncAction.item.title,
        title_en: syncAction.item.title,
        message_fi: syncAction.item.body,
        message_en: syncAction.item.body,
        is_banner: false,
        severity: 'info',
        show_on_kiosk: true,
        is_active: true,
      },
    });
  } else if (
    syncAction?.type === 'delete' &&
    typeof syncAction.id === 'number'
  ) {
    await apiRequest(`/announcements/${syncAction.id}`, {method: 'DELETE'});
  }

  const overrides = readOverrides();
  overrides.locations[locationSlug] = {
    ...(overrides.locations[locationSlug] || {}),
    announcements: announcements || [],
  };
  writeOverrides(overrides);
}
