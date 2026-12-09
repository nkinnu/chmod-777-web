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

const ROLE_FI_TO_API = {
  Admin: 'admin',
  Frontdesk: 'frontdesk',
  Ohjaaja: 'ohjaaja',
};

function hydrateLocations(locationList) {
  return (locationList || initialLocations).map((loc) => ({
    ...loc,
    rooms: Array.isArray(loc.rooms)
      ? loc.rooms
      : initialLocationRooms[loc.slug] || [],
  }));
}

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

export function saveAdminState(state) {
  try {
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

function parseOpeningHours(openingHours = '', fallback = {}) {
  const maPe = openingHours.match(/Ma-Pe\s+([0-9.:-]+)/i)?.[1];
  const la = openingHours.match(/La\s+([0-9.:-]+)/i)?.[1];
  const su = openingHours.match(/Su\s+([0-9.:-]+)/i)?.[1];
  return {
    weekdays: maPe || fallback.weekdays || openingHours || '06.00-23.00',
    saturday: la || fallback.saturday || openingHours || '08.00-22.00',
    sunday: su || fallback.sunday || openingHours || '09.00-21.00',
  };
}

function mapBackendLocation(row, localLocations) {
  const existingById = localLocations.find((loc) => loc.id === row.id);
  const slug =
    row.slug ||
    existingById?.slug ||
    createLocationSlug(row.name, localLocations.filter((l) => l.id !== row.id));
  const cityMatch = (row.address || '').match(/\d{5}\s+([A-Za-zÅÄÖåäö-]+)/);
  const city = cityMatch
    ? cityMatch[1]
    : existingById?.city || row.name.split(' ').slice(-1)[0] || '';
  const hours = parseOpeningHours(row.opening_hours, existingById || {});

  return {
    id: row.id,
    slug,
    name: row.name,
    city,
    address: row.address || '',
    opening_hours: row.opening_hours || '',
    weekdays: hours.weekdays,
    saturday: hours.saturday,
    sunday: hours.sunday,
    hsl_stop_id: row.hsl_stop_id || null,
    hsl_stop_id_2: row.hsl_stop_id_2 || null,
    screen_token: row.screen_token || null,
    daily_capacity: row.daily_capacity ?? 180,
    occupancy_percent: row.occupancy_percent ?? 0,
    is_active: row.is_active !== false,
    rooms: Array.isArray(row.rooms)
      ? row.rooms
      : existingById?.rooms || initialLocationRooms[slug] || [],
  };
}

/**
 * Fetches live admin/frontdesk data from /api/v1 endpoints when the backend is online.
 *
 * @param {Object} currentState - Current local state.
 * @param {AbortSignal} [signal] - Optional abort signal.
 * @returns {Promise<{online: boolean, state: Object}>} Hydrated state.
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
        mapBackendLocation(row, [
          ...(currentState.locations || []),
          ...mappedLocations,
        ])
      );
    }
    next.locations = mappedLocations;

    const nextMetrics = {...(currentState.locationMetrics || {})};
    for (const loc of mappedLocations) {
      const cap = loc.daily_capacity || 180;
      const prev = nextMetrics[loc.slug] || {};
      nextMetrics[loc.slug] = {
        visitorsToday: Math.round((cap * (loc.occupancy_percent || 0)) / 100),
        dailyCapacity: cap,
        classOccupancyPercent: prev.classOccupancyPercent ?? 74,
        activeMembers: prev.activeMembers ?? 250,
      };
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
      locationSlug:
        slugByLocationId.get(cls.location_id) ||
        next.locations[0]?.slug ||
        'helsinki',
      name: cls.title_fi || cls.title_en,
      category: CATEGORY_EN_TO_FI[cls.category] || cls.category,
      backendCategory: cls.category,
      color: CATEGORY_COLOR_EN[cls.category] || 'bg-green-400',
      day: WEEKDAY_EN_TO_FI[cls.weekday] || cls.weekday,
      date: cls.date || '',
      time: (cls.start_time || '').replace(':', '.'),
      duration: cls.duration_minutes || 60,
      room: cls.room_name || (cls.level ? `Taso: ${cls.level}` : 'Sali 1'),
      roomId: cls.room_id || null,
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
      totalStock: prod.total_stock ?? 10,
      availableStock: prod.available_stock ?? (prod.available ? 10 : 0),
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
          slugByLocationId.get(b.location_id) ||
          next.locations[0]?.slug ||
          'helsinki',
        startDate: b.class_info?.date || '',
        dueDate: `${b.class_info?.date || ''} ${b.class_info?.time || ''}`.trim(),
        quantity:
          (b.rentals || []).reduce((s, r) => s + (r.quantity || 1), 0) || 1,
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
        phone: u.phone || '—',
        membershipPlan: u.membership_plan || 'Perus',
        locationSlug:
          (u.home_location_id && slugByLocationId.get(u.home_location_id)) ||
          next.locations[0]?.slug ||
          'helsinki',
        status: u.membership_status || 'Aktiivinen',
        joinedAt: (u.created_at || '').slice(0, 10),
      }));
    }

    if (staffUsers.length > 0) {
      next.staff = staffUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: ROLE_TO_FI[u.role] || 'Admin',
        locationSlug: u.home_location_id
          ? slugByLocationId.get(u.home_location_id) || 'all'
          : 'all',
        shiftStatus: u.shift_status || 'Paikalla',
      }));
    }
  }

  saveAdminState(next);
  return {online: true, state: next};
}

export function createLocationInBackend(locationData) {
  const openingHours = `Ma-Pe ${locationData.weekdays}, La ${locationData.saturday}, Su ${locationData.sunday}`;
  return apiRequest('/locations', {
    method: 'POST',
    body: {
      slug: locationData.slug,
      name: locationData.name,
      address: `${locationData.address}, ${locationData.city}`,
      description_fi: '',
      description_en: '',
      opening_hours: openingHours,
      hsl_stop_id: locationData.hsl_stop_id || null,
      hsl_stop_id_2: locationData.hsl_stop_id_2 || null,
      daily_capacity: Number(locationData.dailyCapacity) || 180,
      occupancy_percent: 0,
      is_active: true,
    },
  });
}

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

export function archiveLocationInBackend(id) {
  return apiRequest(`/locations/${id}`, {method: 'DELETE'});
}

export function createRoomInBackend(locationId, room) {
  return apiRequest(`/locations/${locationId}/rooms`, {
    method: 'POST',
    body: {
      name: room.name,
      type: room.type,
      capacity: Number(room.capacity) || 20,
    },
  });
}

export function updateRoomInBackend(locationId, roomId, fields) {
  return apiRequest(`/locations/${locationId}/rooms/${roomId}`, {
    method: 'PATCH',
    body: fields,
  });
}

export function deleteRoomInBackend(locationId, roomId) {
  return apiRequest(`/locations/${locationId}/rooms/${roomId}`, {
    method: 'DELETE',
  });
}

export function createClassInBackend(cls, locationId) {
  return apiRequest('/classes', {
    method: 'POST',
    body: {
      location_id: Number(locationId),
      room_id: cls.roomId || null,
      room_name: cls.room || '',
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

export function deleteClassInBackend(id) {
  return apiRequest(`/classes/${id}`, {method: 'DELETE'});
}

export function updateBookingStatusInBackend(bookingId, status) {
  return apiRequest(`/admin/bookings/${bookingId}/status`, {
    method: 'PATCH',
    body: {status},
  });
}

export function updateProductStockInBackend(productId, availableStock) {
  return apiRequest(`/products/${productId}`, {
    method: 'PUT',
    body: {
      available_stock: Number(availableStock),
      available: Number(availableStock) > 0,
    },
  });
}

export function createUserInBackend(userData) {
  return apiRequest('/users', {
    method: 'POST',
    body: {
      name: userData.name,
      email: userData.email,
      phone: userData.phone || '',
      role: ROLE_FI_TO_API[userData.role] || userData.role || 'customer',
      home_location_id: userData.homeLocationId || null,
      shift_status: userData.shiftStatus || 'Paikalla',
      membership_plan: userData.membershipPlan || null,
      membership_status: userData.status || 'Aktiivinen',
    },
  });
}

export function updateUserInBackend(id, fields) {
  const payload = {};
  if (fields.role) payload.role = ROLE_FI_TO_API[fields.role] || fields.role;
  if ('homeLocationId' in fields)
    payload.home_location_id = fields.homeLocationId;
  if (fields.shiftStatus) payload.shift_status = fields.shiftStatus;
  if (fields.membershipStatus)
    payload.membership_status = fields.membershipStatus;
  if (fields.membershipPlan) payload.membership_plan = fields.membershipPlan;

  return apiRequest(`/users/${id}`, {method: 'PATCH', body: payload});
}

export function deleteUserInBackend(id) {
  return apiRequest(`/users/${id}`, {method: 'DELETE'});
}

export function getLocationInfoScreenUrl(locationOrSlug, kiosk = true) {
  if (typeof locationOrSlug === 'object' && locationOrSlug?.screen_token) {
    return kiosk
      ? `/infonaytto/${locationOrSlug.screen_token}?kiosk=true`
      : `/infonaytto/${locationOrSlug.screen_token}`;
  }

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

export function getLocationName(slug, locationList = initialLocations) {
  if (slug === 'all') {
    return 'Kaikki toimipaikat';
  }
  const found = locationList.find((loc) => loc.slug === slug);
  return found ? found.name : slug;
}
