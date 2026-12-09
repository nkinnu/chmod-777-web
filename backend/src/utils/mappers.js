// Muuttaa tietokannan rivit API-suunnitelman JSON-muotoon.
import {hhmm, toIso} from './dates.js';

export const mapRoom = (r) => ({
  id: r.id,
  location_id: r.location_id,
  name: r.name,
  type: r.type,
  capacity: r.capacity,
});

export const mapLocation = (r, rooms = undefined) => {
  const mapped = {
    id: r.id,
    slug: r.slug || null,
    name: r.name,
    address: r.address,
    description_fi: r.description_fi,
    description_en: r.description_en,
    opening_hours: r.opening_hours,
    hsl_stop_id: r.hsl_stop_id,
    hsl_stop_id_2: r.hsl_stop_id_2 || null,
    screen_token: r.screen_token || null,
    daily_capacity: r.daily_capacity ?? 180,
    occupancy_percent: r.occupancy_percent ?? 0,
    is_active: !!r.is_active,
  };
  if (rooms !== undefined) mapped.rooms = rooms.map(mapRoom);
  return mapped;
};

export const mapClass = (r, date, booked) => ({
  id: r.id,
  location_id: r.location_id,
  room_id: r.room_id || null,
  room_name: r.room_name || '',
  title_fi: r.title_fi,
  title_en: r.title_en,
  description_fi: r.description_fi,
  description_en: r.description_en,
  instructor: r.instructor,
  weekday: r.weekday,
  start_time: hhmm(r.start_time),
  duration_minutes: r.duration_minutes,
  category: r.category,
  level: r.level,
  price: Number(r.price),
  capacity: r.capacity,
  date,
  booked_slots: booked,
  available_slots: Math.max(0, r.capacity - booked),
  tags: {
    is_beginner_friendly: !!r.is_beginner_friendly,
    is_equipment_included: !!r.is_equipment_included,
    is_wheelchair_accessible: !!r.is_wheelchair_accessible,
  },
});

export const mapProduct = (r) => ({
  id: r.id,
  location_id: r.location_id,
  title_fi: r.title_fi,
  title_en: r.title_en,
  category: r.category,
  price: Number(r.price),
  requires_size_selection: !!r.requires_size_selection,
  total_stock: r.total_stock ?? 10,
  available_stock: r.available_stock ?? 10,
  available: !!r.available,
});

export const mapAnnouncement = (r) => ({
  id: r.id,
  location_id: r.location_id,
  title_fi: r.title_fi,
  title_en: r.title_en,
  message_fi: r.message_fi,
  message_en: r.message_en,
  is_banner: !!r.is_banner,
  severity: r.severity || 'info',
  starts_at: toIso(r.starts_at),
  ends_at: toIso(r.ends_at),
  show_on_kiosk: !!r.show_on_kiosk,
  is_active: !!r.is_active,
});

export const mapBooking = (r, items, withUser = false) => {
  const booking = {
    booking_id: r.id,
    pickup_code: r.pickup_code,
    status: r.status,
    location_id: r.location_id,
    total_price: Number(r.total_price),
    class_info: {
      id: r.class_id,
      title: r.title_fi,
      title_en: r.title_en,
      date: r.event_date,
      time: hhmm(r.start_time),
    },
    rentals: items.map((i) => ({
      item: i.title_fi,
      item_en: i.title_en,
      size: i.notes || '-',
      quantity: i.quantity,
      price: Number((Number(i.unit_price) * i.quantity).toFixed(2)),
    })),
    created_at: toIso(r.created_at),
    updated_at: toIso(r.updated_at),
  };
  if (withUser) booking.user = {id: r.user_id, name: r.user_name, email: r.user_email};
  return booking;
};
