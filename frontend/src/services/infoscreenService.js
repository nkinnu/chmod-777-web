import locations from '../data/locations';
import {
  initialInfoScreens,
  MAX_HSL_STOPS,
  MOCK_SCREEN_TOKENS,
} from '../data/infoscreen';

const STORAGE_KEY = 'moveit_infoscreen_v1';
const CHANNEL_NAME = 'moveit-infoscreen';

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

/**
 * Reads persisted localStorage overrides used for cross-tab mock sync before backend exists.
 *
 * @returns {Object} Stored overrides map.
 */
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

/**
 * Persists overrides and notifies any open infoscreen tabs via BroadcastChannel.
 *
 * @param {Object} nextState - Next overrides object.
 */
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

/**
 * Resolves mock infoscreen payload for a valid development screen token.
 *
 * @param {string} screenToken - Opaque screen token from the route.
 * @returns {{source: 'mock', notFound: boolean, data: Object | null}} Mock result.
 */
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

  // Prefer active urgent global banner, otherwise active local banner, otherwise active global banner.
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

/**
 * Fetches infoscreen data by opaque screen token from same-origin backend (/api/infoscreen/:screenToken).
 * Falls back to development mock resolution when the backend endpoint is not yet available.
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

  const url = `/api/infoscreen/${encodeURIComponent(screenToken)}`;

  try {
    const response = await fetch(url, {
      headers: {Accept: 'application/json'},
      signal,
    });

    if (isJsonResponse(response)) {
      if (response.status === 404 || response.status === 403) {
        return {source: 'live', notFound: true, data: null};
      }

      if (response.ok) {
        const payload = await response.json();
        return {
          source: 'live',
          notFound: false,
          data: {
            location: payload.location,
            banner: isBannerActive(payload.banner) ? payload.banner : null,
            upcomingClasses: payload.upcomingClasses || [],
            announcements: payload.announcements || [],
            hslStops: (payload.hslStops || []).slice(0, MAX_HSL_STOPS),
          },
        };
      }
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
  }

  return resolveMockInfoScreen(screenToken);
}

/**
 * Subscribes to live cross-tab infoscreen updates (for future admin/frontdesk desk integration).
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
 * Publishes a banner in mock storage (shared contract for future view/infoscreen-admin branch).
 *
 * @param {string | null} locationSlug - Target location slug, or null when scope is 'all'.
 * @param {Object} bannerData - Banner payload (title, message, severity, expiresAt, scope).
 * @returns {Object} Created banner object.
 */
export function publishBanner(locationSlug, bannerData) {
  const overrides = readOverrides();
  const banner = {
    id: `bnr-${Date.now()}`,
    title: bannerData.title?.trim() || '',
    message: bannerData.message?.trim() || '',
    severity: bannerData.severity === 'urgent' ? 'urgent' : 'info',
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
 * Clears the active banner in mock storage (shared contract for future view/infoscreen-admin branch).
 *
 * @param {string | null} locationSlug - Location slug, or null to clear global banner.
 */
export function clearBanner(locationSlug) {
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
 * Updates the configured HSL stops (max 2) for a location in mock storage
 * (shared contract for future view/infoscreen-admin branch).
 *
 * @param {string} locationSlug - Target location slug.
 * @param {Array<Object>} stops - Up to 2 HSL stop objects ({gtfsId, name, code, platformCode}).
 */
export function setLocationHslStops(locationSlug, stops) {
  const overrides = readOverrides();
  overrides.locations[locationSlug] = {
    ...(overrides.locations[locationSlug] || {}),
    hslStops: (stops || []).slice(0, MAX_HSL_STOPS),
  };
  writeOverrides(overrides);
}

/**
 * Updates announcements for a location in mock storage
 * (shared contract for future view/infoscreen-admin branch).
 *
 * @param {string} locationSlug - Target location slug.
 * @param {Array<Object>} announcements - List of announcement objects.
 */
export function saveAnnouncements(locationSlug, announcements) {
  const overrides = readOverrides();
  overrides.locations[locationSlug] = {
    ...(overrides.locations[locationSlug] || {}),
    announcements: announcements || [],
  };
  writeOverrides(overrides);
}
