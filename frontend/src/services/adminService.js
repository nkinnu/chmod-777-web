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
import {apiRequest} from './apiClient';
import {getTokenForLocationId} from './infoscreenService';

const ADMIN_STORAGE_KEY = 'moveit_admin_v1';

const WEEKDAY_EN_TO_FI = {
  monday: 'Maanantai',
  tuesday: 'Tiistai',
  wednesday: 'Keskiviikko',
  thursday: 'Torstai',
  friday: 'Perjantai',
  saturday: 'Lauantai',
  sunday: 'Sunnuntai',
};

const WEEKDAY_FI_TO_EN = Object.fromEntries(
  Object.entries(WEEKDAY_EN_TO_FI).map(([en, fi]) => [fi, en])
);

const CATEGORY_EN_TO_FI = {
  boulder: 'Boulder',
  rope: 'Köysikiipeily',
  yoga: 'Liikkuvuus',
  gym: 'Voima',
  spinning: 'Kestävyys',
};

const CATEGORY_FI_TO_EN = {
  Voima: 'gym',
  Kestävyys: 'spinning',
  Liikkuvuus: 'yoga',
  Boulder: 'boulder',
  Köysikiipeily: 'rope',
};

const CATEGORY_COLOR_EN = {
  boulder: 'bg-amber-400',
  rope: 'bg-orange-400',
  yoga: 'bg-sky-300',
  gym: 'bg-green-400',
  spinning: 'bg-red-400',
};

const BOOKING_STATUS_TO_FI = {
  received: 'Tulossa',
  prepared: 'Käytössä',
  completed: 'Palautettu',
  cancelled: 'Peruttu',
};

const ROLE_TO_FI = {
  admin: 'Admin',
  frontdesk: 'Frontdesk',
  ohjaaja: 'Ohjaaja',
  instructor: 'Ohjaaja',
};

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
  const base =
    (value || 'toimipaikka')
      .toLowerCase()
      .replace(/^(moveit|pulse)\s+/i, '')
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
 * Persists the admin state cache to localStorage.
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
 * Maps a live backend location row into the frontend admin location shape.
 *
 * @param {Object} row - Location object from /api/v1/locations.
 * @param {Array<Object>} localLocations - Existing local locations for room preservation.
 * @returns {Object} Normalized frontend location.
 */
function mapBackendLocation(row, localLocations) {
  const existingById = localLocations.find((loc) => loc.id === row.id);
  const slug =
    existingById?.slug ||
    createLocationSlug(row.name, localLocations.filter((l) => l.id !== row.id));
  const cityMatch = (row.address || '').match(/\d{5}\s+([A-Za-zÅÄÖåäö-]+)/);
  const city = cityMatch
    ? cityMatch[1]
    : existingById?.city || row.name.split(' ').slice(-1)[0] || '';

  return {
    id: row.id,
    slug,
    name: row.name,
    city,
    address: row.address || '',
    opening_hours: row.opening_hours || '',
    weekdays: existingById?.weekdays || row.opening_hours || '06.00-23.00',
    saturday: existingById?.saturday || row.opening_hours || '08.00-22.00',
    sunday: existingById?.sunday || row.opening_hours || '09.00-21.00',
    hsl_stop_id: row.hsl_stop_id || null,
    is_active: row.is_active !== false,
    rooms: existingById?.rooms || initialLocationRooms[slug] || [],
  };
}

/**
 * Fetches live admin data from /api/v1 endpoints when the backend is online,
 * merging with local rooms/metrics extensions not yet present in MariaDB.
 *
 * @param {Object} currentState - Current local admin state.
 * @param {AbortSignal} [signal] - Optional abort signal.
 * @returns {Promise<{online: boolean, state: Object}>} Hydrated admin state.
 */
export async function fetchLiveAdminState(currentState, signal) {
  const [locRes, classRes, productRes, bookingsRes, usersRes] =
    await Promise.all([
      apiRequest('/locations', {signal}),
      apiRequest('/classes', {signal}),
      apiRequest('/products', {signal}),
      apiRequest('/admin/bookings', {signal}),
      apiRequest('/users', {signal}),
    ]);

  if (!locRes.online) {
    return {online: false, state: currentState};
  }

  const next = {...currentState};

  if (locRes.ok && Array.isArray(locRes.data) && locRes.data.length > 0) {
    const mappedLocations = [];
    for (const row of locRes.data) {
      mappedLocations.push(
        mapBackendLocation(row, [...(currentState.locations || []), ...mappedLocations])
      );
    }
    next.locations = mappedLocations;

    const nextMetrics = {...(currentState.locationMetrics || {})};
    for (const loc of mappedLocations) {
      if (!nextMetrics[loc.slug]) {
        nextMetrics[loc.slug] = {
          visitorsToday: 0,
          dailyCapacity: 180,
          classOccupancyPercent: 0,
          activeMembers: 0,
        };
      }
    }
    next.locationMetrics = nextMetrics;
  }

  const slugByLocationId = new Map(
    (next.locations || []).map((loc) => [loc.id, loc.slug])
  );

  if (classRes.ok && Array.isArray(classRes.data)) {
    next.classes = classRes.data.map((cls) => ({
      id: cls.id,
      locationId: cls.location_id,
      locationSlug: slugByLocationId.get(cls.location_id) || next.locations[0]?.slug || 'helsinki',
      name: cls.title_fi || cls.title_en,
      category: CATEGORY_EN_TO_FI[cls.category] || cls.category,
      backendCategory: cls.category,
      color: CATEGORY_COLOR_EN[cls.category] || 'bg-green-400',
      day: WEEKDAY_EN_TO_FI[cls.weekday] || cls.weekday,
      date: cls.date || '',
      time: (cls.start_time || '').replace(':', '.'),
      duration: cls.duration_minutes || 60,
      room: cls.level ? `Taso: ${cls.level}` : 'Sali 1',
      instructor: cls.instructor || '—',
      capacity: cls.capacity || 0,
      booked: cls.booked_slots || 0,
      price: cls.price ?? 0,
    }));
  }

  if (productRes.ok && Array.isArray(productRes.data)) {
    next.inventory = productRes.data.map((prod) => ({
      id: prod.id,
      name: prod.title_fi || prod.title_en,
      category:
        prod.category === 'gear_rental'
          ? 'Väline'
          : prod.category === 'pass'
            ? 'Kortti'
            : 'Valmennus',
      locationSlug: prod.location_id
        ? slugByLocationId.get(prod.location_id) || 'all'
        : 'all',
      price: prod.price,
      totalStock: prod.available ? 10 : 0,
      availableStock: prod.available ? 10 : 0,
      available: Boolean(prod.available),
    }));
  }

  if (bookingsRes.ok && Array.isArray(bookingsRes.data)) {
    next.rentals = bookingsRes.data.map((b) => {
      const rentalSummary = (b.rentals || [])
        .map((r) => `${r.item} x${r.quantity}`)
        .join(', ');
      return {
        id: b.booking_id,
        bookingId: b.booking_id,
        pickupCode: b.pickup_code,
        backendStatus: b.status,
        itemName: rentalSummary || b.class_info?.title || 'Varaus',
        category: b.rentals?.length ? 'Väline + tunti' : 'Tuntivaraus',
        customerName: b.user?.name || 'Asiakas',
        locationSlug:
          slugByLocationId.get(b.location_id) || next.locations[0]?.slug || 'helsinki',
        startDate: b.class_info?.date || '',
        dueDate: `${b.class_info?.date || ''} ${b.class_info?.time || ''}`.trim(),
        quantity: (b.rentals || []).reduce((s, r) => s + (r.quantity || 1), 0) || 1,
        status: BOOKING_STATUS_TO_FI[b.status] || b.status,
      };
    });
  }

  if (usersRes.ok && Array.isArray(usersRes.data)) {
    const customers = usersRes.data.filter((u) => u.role === 'customer');
    const staffUsers = usersRes.data.filter((u) => u.role !== 'customer');

    if (customers.length > 0) {
      next.members = customers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: '—',
        membershipPlan: 'Perus',
        locationSlug: next.locations[0]?.slug || 'helsinki',
        status: 'Aktiivinen',
        joinedAt: (u.created_at || '').slice(0, 10),
      }));
    }

    if (staffUsers.length > 0) {
      next.staff = staffUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: ROLE_TO_FI[u.role] || 'Admin',
        locationSlug: 'all',
        shiftStatus: 'Paikalla',
      }));
    }
  }

  saveAdminState(next);
  return {online: true, state: next};
}

/**
 * Creates a new location in backend POST /api/v1/locations when online.
 *
 * @param {Object} locationData - Frontend location payload.
 * @returns {Promise<{online: boolean, ok: boolean, data: Object | null, error: Object | null}>} API result.
 */
export function createLocationInBackend(locationData) {
  const openingHours = `Ma-Pe ${locationData.weekdays}, La ${locationData.saturday}, Su ${locationData.sunday}`;
  return apiRequest('/locations', {
    method: 'POST',
    body: {
      name: locationData.name,
      address: `${locationData.address}, ${locationData.city}`,
      description_fi: '',
      description_en: '',
      opening_hours: openingHours,
      hsl_stop_id: locationData.hsl_stop_id || null,
      occupancy_percent: 0,
      is_active: true,
    },
  });
}

/**
 * Updates a location's address and opening hours in backend PUT /api/v1/locations/:id.
 *
 * @param {number} id - Numeric location ID.
 * @param {Object} fields - Updated location fields.
 * @returns {Promise<Object>} API result.
 */
export function updateLocationInBackend(id, fields) {
  const openingHours = `Ma-Pe ${fields.weekdays}, La ${fields.saturday}, Su ${fields.sunday}`;
  return apiRequest(`/locations/${id}`, {
    method: 'PUT',
    body: {
      address: fields.address,
      opening_hours: openingHours,
    },
  });
}

/**
 * Archives a location in backend DELETE /api/v1/locations/:id.
 *
 * @param {number} id - Numeric location ID.
 * @returns {Promise<Object>} API result.
 */
export function archiveLocationInBackend(id) {
  return apiRequest(`/locations/${id}`, {method: 'DELETE'});
}

/**
 * Creates a guided class in backend POST /api/v1/classes.
 *
 * @param {Object} cls - Frontend class payload.
 * @param {number} locationId - Numeric backend location ID.
 * @returns {Promise<Object>} API result.
 */
export function createClassInBackend(cls, locationId) {
  return apiRequest('/classes', {
    method: 'POST',
    body: {
      location_id: Number(locationId),
      title_fi: cls.name,
      title_en: cls.name,
      description_fi: cls.room ? `Tila: ${cls.room}` : '',
      description_en: cls.room ? `Room: ${cls.room}` : '',
      instructor: cls.instructor,
      weekday: WEEKDAY_FI_TO_EN[cls.day] || 'monday',
      start_time: (cls.time || '17:00').replace('.', ':'),
      duration_minutes: Number(cls.duration) || 60,
      category: CATEGORY_FI_TO_EN[cls.category] || 'gym',
      level: 'all',
      price: Number(cls.price) || 12,
      capacity: Number(cls.capacity) || 20,
    },
  });
}

/**
 * Deletes a guided class in backend DELETE /api/v1/classes/:id.
 *
 * @param {number} id - Numeric class ID.
 * @returns {Promise<Object>} API result.
 */
export function deleteClassInBackend(id) {
  return apiRequest(`/classes/${id}`, {method: 'DELETE'});
}

/**
 * Advances a booking status via PATCH /api/v1/admin/bookings/:id/status.
 *
 * @param {number} bookingId - Backend booking ID.
 * @param {'prepared' | 'completed' | 'cancelled'} status - Next backend status.
 * @returns {Promise<Object>} API result.
 */
export function updateBookingStatusInBackend(bookingId, status) {
  return apiRequest(`/admin/bookings/${bookingId}/status`, {
    method: 'PATCH',
    body: {status},
  });
}

/**
 * Resolves the opaque lobby infoscreen URL for a location slug or location object.
 *
 * @param {string | Object} locationOrSlug - Location slug or location object with id/slug.
 * @param {boolean} [kiosk=true] - Appends ?kiosk=true for lobby TV use.
 * @returns {string | null} Relative infoscreen URL or null if not mapped.
 */
export function getLocationInfoScreenUrl(locationOrSlug, kiosk = true) {
  const slug =
    typeof locationOrSlug === 'string' ? locationOrSlug : locationOrSlug?.slug;
  const id =
    typeof locationOrSlug === 'object' ? locationOrSlug?.id : undefined;

  const entry = Object.entries(MOCK_SCREEN_TOKENS).find(
    ([, locSlug]) => locSlug === slug
  );
  const token = entry
    ? entry[0]
    : id
      ? getTokenForLocationId(id)
      : null;

  if (!token) {
    return null;
  }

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
    (item) => item.status !== 'Palautettu' && item.status !== 'Peruttu'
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
