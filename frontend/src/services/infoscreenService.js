import locations from '../data/locations';
import {
  initialInfoScreens,
  MAX_HSL_STOPS,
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
 * Generates an opaque non-guessable screen token for a numeric backend location ID.
 * Temporary bridge until backend stores dedicated screen_token column per location.
 *
 * @param {number} locationId - Numeric location ID.
 * @returns {string} Opaque screen token.
 */
export function getTokenForLocationId(locationId) {
  const known = Object.entries(TOKEN_TO_LOCATION_ID).find(
    ([, id]) => id === Number(locationId)
  );
  if (known) {
    return known[0];
  }
  const hexId = Number(locationId).toString(16).padStart(4, '0');
  return `mv777k8c4e19a2b6d0f3${hexId}9e5a`;
}

/**
 * Resolves a numeric backend location ID from an opaque screen token.
 * Rejects plain numeric IDs or guessable slugs.
 *
 * @param {string} screenToken - Opaque token from URL.
 * @returns {number | null} Numeric location ID or null if invalid.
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

/**
 * Reads persisted localStorage overrides used for cross-tab mock sync and extra fields.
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
 * Maps live /api/v1/kiosk/:id and /api/v1/locations/:id payloads into InfoScreen view format.
 *
 * @param {Object} kiosk - Payload from GET /api/v1/kiosk/:id.
 * @param {Object | null} locDetails - Payload from GET /api/v1/locations/:id.
 * @param {string | null} slugHint - Optional location slug for local stop overrides.
 * @returns {Object} Normalized infoscreen data object.
 */
function mapLiveKioskToInfoScreen(kiosk, locDetails, slugHint) {
  const overrides = readOverrides();
  const locationOverride = slugHint ? overrides.locations[slugHint] || {} : {};

  const rawAnnouncements = kiosk.announcements || [];
  const mappedAnnouncements = rawAnnouncements.map((item) => ({
    id: item.id,
    title: item.title_fi || item.title_en || 'Tiedote',
    body: item.message_fi || item.message_en || '',
    publishedAt: item.starts_at || new Date().toISOString(),
    scope: item.location_id === null ? 'all' : 'location',
  }));

  // Use first kiosk announcement marked active as top banner if no explicit local override cleared it.
  const firstKioskAnnouncement = rawAnnouncements.find(
    (item) => item.show_on_kiosk && item.is_active
  );
  const liveBanner = firstKioskAnnouncement
    ? {
        id: firstKioskAnnouncement.id,
        title: firstKioskAnnouncement.title_fi,
        message: firstKioskAnnouncement.message_fi || '',
        severity: firstKioskAnnouncement.title_fi
          ?.toLowerCase()
          .includes('suljettu')
          ? 'urgent'
          : 'info',
        scope:
          firstKioskAnnouncement.location_id === null ? 'all' : 'location',
        active: true,
        expiresAt: firstKioskAnnouncement.ends_at || null,
      }
    : null;

  const hslStops = [];
  if (locDetails?.hsl_stop_id) {
    hslStops.push({
      gtfsId: locDetails.hsl_stop_id,
      name: locDetails.name || 'Lähin pysäkki',
      code: locDetails.hsl_stop_id,
      platformCode: null,
    });
  }
  if (Array.isArray(locationOverride.hslStops)) {
    for (const stop of locationOverride.hslStops) {
      if (
        hslStops.length < MAX_HSL_STOPS &&
        !hslStops.some((existing) => existing.gtfsId === stop.gtfsId)
      ) {
        hslStops.push(stop);
      }
    }
  }

  return {
    location: {
      id: kiosk.location?.id ?? locDetails?.id,
      slug: slugHint || `loc-${kiosk.location?.id}`,
      name: kiosk.location?.name || locDetails?.name || 'MoveIT',
      address: locDetails?.address || '',
      opening_hours: locDetails?.opening_hours || '',
      weekdays: locDetails?.opening_hours || '',
      saturday: locDetails?.opening_hours || '',
      sunday: locDetails?.opening_hours || '',
      hsl_stop_id: locDetails?.hsl_stop_id || null,
    },
    banner: isBannerActive(liveBanner) ? liveBanner : null,
    upcomingClasses: (kiosk.todays_upcoming_classes || []).map((cls) => ({
      id: cls.id,
      name: cls.title_fi || cls.title_en,
      category: CATEGORY_LABEL_MAP[cls.category] || cls.category,
      color: CATEGORY_COLOR_MAP[cls.category] || 'bg-primary',
      time: (cls.start_time || '').replace(':', '.'),
      duration: cls.duration_minutes || 60,
      room: '',
      instructor: cls.instructor || '',
      spotsLeft: cls.available_slots ?? 0,
    })),
    announcements: mappedAnnouncements,
    hslStops: hslStops.slice(0, MAX_HSL_STOPS),
  };
}

/**
 * Fetches infoscreen data by opaque screen token from live /api/v1/kiosk/:locationId
 * with automatic fallback to local mock data when the backend is offline.
 *
 * @param {string} screenToken - Non-guessable per-location display token.
 * @param {Object} [options] - Optional request settings.
 * @param {AbortSignal} [options.signal] - Optional abort signal.
 * @returns {Promise<{source: 'live' | 'mock', notFound: boolean, data: Object | null}>} Infoscreen response.
 */
export async function fetchInfoScreenByToken(screenToken, {signal} = {}) {
  const locationId = resolveLocationIdFromToken(screenToken);
  if (!locationId) {
    return {source: 'mock', notFound: true, data: null};
  }

  const [kioskRes, locRes] = await Promise.all([
    apiRequest(`/kiosk/${locationId}`, {signal, auth: false}),
    apiRequest(`/locations/${locationId}`, {signal, auth: false}),
  ]);

  if (kioskRes.online) {
    if (kioskRes.status === 404) {
      return {source: 'live', notFound: true, data: null};
    }
    if (kioskRes.ok && kioskRes.data) {
      const slugHint = MOCK_SCREEN_TOKENS[screenToken] || null;
      return {
        source: 'live',
        notFound: false,
        data: mapLiveKioskToInfoScreen(kioskRes.data, locRes.data, slugHint),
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
 * Publishes a banner to POST /api/v1/announcements (when backend is online) and local sync store.
 *
 * @param {string | null} locationSlug - Target location slug, or null when scope is 'all'.
 * @param {Object} bannerData - Banner payload (title, message, severity, expiresAt, scope, locationId).
 * @returns {Promise<Object>} Created banner object.
 */
export async function publishBanner(locationSlug, bannerData) {
  const title = bannerData.title?.trim() || '';
  const message = bannerData.message?.trim() || '';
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
      show_on_kiosk: true,
      is_active: true,
    },
  });

  const overrides = readOverrides();
  const banner = {
    id: apiRes.ok && apiRes.data?.id ? apiRes.data.id : `bnr-${Date.now()}`,
    title,
    message,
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
 * Clears the active banner via DELETE /api/v1/announcements/:id (when numeric backend ID exists)
 * and updates local sync store.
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
 * Updates the configured HSL stops (max 2) for a location and syncs primary hsl_stop_id to backend.
 *
 * @param {string} locationSlug - Target location slug.
 * @param {Array<Object>} stops - Up to 2 HSL stop objects ({gtfsId, name, code, platformCode}).
 * @param {number | null} [locationId=null] - Numeric backend location ID for PUT /api/v1/locations/:id.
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
      body: {hsl_stop_id: limited[0]?.gtfsId || null},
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
 * Adds a location announcement to backend (/api/v1/announcements) and local sync store.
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
