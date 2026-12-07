import initialLocations from '../data/locations';
import {MOCK_SCREEN_TOKENS} from '../data/infoscreen';
import {
  initialAdminClasses,
  initialInventory,
  initialLocationMetrics,
  initialLocationRooms,
  initialMembers,
  initialRentals,
  initialStaff,
} from '../data/adminMockData';

const ADMIN_STORAGE_KEY = 'moveit_admin_v1';

/**
 * Hydrates each location with a rooms array if missing from persisted data.
 *
 * @param {Array<Object>} locationList - Locations array.
 * @returns {Array<Object>} Normalized locations array with rooms.
 */
function hydrateLocations(locationList) {
  return (locationList || initialLocations).map((loc) => ({
    ...loc,
    rooms: Array.isArray(loc.rooms)
      ? loc.rooms
      : initialLocationRooms[loc.slug] || [],
  }));
}

/**
 * Normalizes legacy 'Personal Trainer' role names in persisted mock data to 'Ohjaaja'.
 *
 * @param {Array<Object>} staffList - Staff array.
 * @returns {Array<Object>} Normalized staff array.
 */
function normalizeStaffRoles(staffList) {
  return (staffList || initialStaff).map((member) =>
    member.role === 'Personal Trainer' ? {...member, role: 'Ohjaaja'} : member
  );
}

/**
 * Generates a clean URL slug from a location or city name.
 *
 * @param {string} value - Human-readable name (e.g. 'MoveIT Jyväskylä').
 * @param {Array<Object>} existingLocations - Current locations to guarantee uniqueness.
 * @returns {string} Unique lowercase ASCII slug.
 */
export function createLocationSlug(value, existingLocations = []) {
  const base = (value || 'toimipaikka')
    .toLowerCase()
    .replace(/^moveit\s+/i, '')
    .replaceAll('ä', 'a')
    .replaceAll('ö', 'o')
    .replaceAll('å', 'a')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'toimipaikka';

  const taken = new Set(existingLocations.map((loc) => loc.slug));
  if (!taken.has(base)) {
    return base;
  }

  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

/**
 * Loads the persisted admin mock store from localStorage, merged with defaults.
 * Will be replaced by /api/admin/* calls once backend is online.
 *
 * @returns {Object} Full admin state object.
 */
export function loadAdminState() {
  const defaults = {
    locations: hydrateLocations(initialLocations),
    locationMetrics: initialLocationMetrics,
    classes: initialAdminClasses,
    members: initialMembers,
    rentals: initialRentals,
    inventory: initialInventory,
    staff: normalizeStaffRoles(initialStaff),
  };

  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }
    const parsed = JSON.parse(raw);
    return {
      locations: hydrateLocations(parsed.locations),
      locationMetrics: parsed.locationMetrics || defaults.locationMetrics,
      classes: parsed.classes || defaults.classes,
      members: parsed.members || defaults.members,
      rentals: parsed.rentals || defaults.rentals,
      inventory: parsed.inventory || defaults.inventory,
      staff: normalizeStaffRoles(parsed.staff),
    };
  } catch {
    return defaults;
  }
}

/**
 * Persists the admin mock store to localStorage.
 *
 * @param {Object} state - Next admin state object.
 */
export function saveAdminState(state) {
  try {
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

/**
 * Resolves the opaque lobby infoscreen URL for a location slug.
 * In production this will call GET /api/locations/:slug/infoscreen-link.
 *
 * @param {string} locationSlug - Location slug ('helsinki' | 'espoo' | 'vantaa').
 * @param {boolean} [kiosk=true] - Appends ?kiosk=true for lobby TV use.
 * @returns {string | null} Relative infoscreen URL or null if not mapped.
 */
export function getLocationInfoScreenUrl(locationSlug, kiosk = true) {
  const entry = Object.entries(MOCK_SCREEN_TOKENS).find(
    ([, slug]) => slug === locationSlug
  );
  if (!entry) {
    return null;
  }

  const [token] = entry;
  return kiosk ? `/infonaytto/${token}?kiosk=true` : `/infonaytto/${token}`;
}

/**
 * Computes headline KPI stats for the Admin Dashboard overview from current state.
 *
 * @param {Object} adminState - Current admin state from loadAdminState().
 * @returns {Object} Computed overview statistics.
 */
export function computeAdminStats(adminState) {
  const baseActiveMembers = Object.values(
    adminState.locationMetrics || {}
  ).reduce((sum, item) => sum + (item.activeMembers || 0), 0);

  // Reflect newly added mock members on top of the chain-wide baseline.
  const addedMembersDelta = Math.max(
    0,
    (adminState.members?.length || 0) - initialMembers.length
  );
  const totalMembers = baseActiveMembers + addedMembersDelta;

  const classes = adminState.classes || [];
  const totalBooked = classes.reduce((sum, item) => sum + (item.booked || 0), 0);
  const totalCapacity = classes.reduce(
    (sum, item) => sum + (item.capacity || 0),
    0
  );
  const avgOccupancyPercent =
    totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;

  const upcomingRentals = (adminState.rentals || []).filter(
    (item) => item.status !== 'Palautettu'
  ).length;

  return {
    totalMembers,
    newMembersThisMonth: 34 + addedMembersDelta,
    totalClasses: classes.length,
    totalBookings: totalBooked,
    avgOccupancyPercent,
    activeLocations: (adminState.locations || []).length,
    upcomingRentals,
  };
}

/**
 * Returns display name for a location slug or 'Kaikki toimipaikat' for 'all'.
 *
 * @param {string} slug - Location slug or 'all'.
 * @param {Array<Object>} [locationList=initialLocations] - Available locations.
 * @returns {string} Human-readable location name.
 */
export function getLocationName(slug, locationList = initialLocations) {
  if (slug === 'all') {
    return 'Kaikki toimipaikat';
  }
  const found = locationList.find((loc) => loc.slug === slug);
  return found ? found.name : slug;
}
