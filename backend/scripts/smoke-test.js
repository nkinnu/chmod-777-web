// End-to-end API test. Needs a running server, a seeded database and an admin account:
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/smoke-test.js
// Env: BASE_URL (default http://127.0.0.1:3000)
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin-password-123';
let passed = 0;
let failed = 0;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}
function check(name, cond, extra = '') {
  if (cond) { passed += 1; console.log(`  ok   ${name}`); } else { failed += 1; console.log(`  FAIL ${name} ${extra}`); }
}

(async () => {
  const stamp = Date.now();
  console.log('Health & public data');
  let r = await call('GET', '/health');
  check('health is ok', r.status === 200 && r.body.success);
  r = await call('GET', '/locations');
  check('2 active locations', r.status === 200 && r.body.data.length >= 2);
  r = await call('GET', '/locations/1');
  check('location 1 has hsl_stop_id', r.body.data.hsl_stop_id === 'HSL:1220411');
  check('Finnish characters survive (ö, ä)', r.body.data.description_fi.includes('köysikiipeilyhalli'), r.body.data.description_fi);
  r = await call('GET', '/locations/9999');
  check('unknown location is 404', r.status === 404 && r.body.error.code === 'NOT_FOUND');
  r = await call('GET', '/classes?location_id=1&weekday=wednesday');
  const wed = r.body.data;
  check('wednesday classes found', r.status === 200 && wed.length >= 2);
  const boulder = wed.find((c) => c.title_en.startsWith('Bouldering Basics'));
  check('class has date, slots and tags', boulder && boulder.date && boulder.available_slots === 15 && boulder.tags.is_wheelchair_accessible === true);
  r = await call('GET', '/classes?category=yoga');
  check('category filter', r.body.data.length >= 1 && r.body.data.every((c) => c.category === 'yoga'));
  r = await call('GET', '/classes?level=beginner');
  check('level filter includes beginner + all', r.body.data.every((c) => ['beginner', 'all'].includes(c.level)));
  r = await call('GET', '/classes?weekday=notaday');
  check('bad weekday is 400', r.status === 400 && r.body.error.code === 'VALIDATION_ERROR');
  r = await call('GET', '/products?category=gear_rental');
  const gear = r.body.data;
  const shoes = gear.find((p) => p.title_en.startsWith('Climbing Shoes'));
  const chalk = gear.find((p) => p.title_en === 'Chalk Bag');
  check('3 gear rental products', gear.length === 3 && shoes.requires_size_selection === true);

  console.log('Auth');
  const email = `test+${stamp}@example.com`;
  r = await call('POST', '/auth/register', { body: { name: 'Test User', email, password: 'password123' } });
  check('register 201 + token', r.status === 201 && !!r.body.data.token && r.body.data.user.role === 'customer');
  const customer = r.body.data.token;
  r = await call('POST', '/auth/register', { body: { name: 'Dup', email, password: 'password123' } });
  check('duplicate email 409', r.status === 409 && r.body.error.code === 'EMAIL_IN_USE');
  r = await call('POST', '/auth/register', { body: { name: 'X', email: 'nope', password: 'short' } });
  check('invalid register 400 with details', r.status === 400 && r.body.error.details.length === 2);
  r = await call('POST', '/auth/login', { body: { email, password: 'password123' } });
  check('login ok', r.status === 200 && !!r.body.data.token);
  r = await call('POST', '/auth/login', { body: { email, password: 'wrong-password' } });
  check('wrong password 401', r.status === 401 && r.body.error.code === 'INVALID_CREDENTIALS');
  r = await call('GET', '/auth/me', { token: customer });
  check('/auth/me returns user', r.status === 200 && r.body.data.email === email);
  r = await call('GET', '/auth/me');
  check('/auth/me without token 401', r.status === 401);
  r = await call('GET', '/auth/me', { token: 'garbage' });
  check('garbage token 401', r.status === 401);
  r = await call('GET', '/users', { token: customer });
  check('customer cannot list users (403)', r.status === 403);
  r = await call('GET', '/admin/bookings', { token: customer });
  check('customer cannot open admin queue (403)', r.status === 403);
  r = await call('POST', '/auth/login', { body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
  check('admin login', r.status === 200 && r.body.data.user.role === 'admin');
  const admin = r.body.data.token;
  r = await call('GET', '/users', { token: admin });
  check('admin can list users, no password hashes', r.status === 200 && !JSON.stringify(r.body).includes('password'));

  console.log('Bookings');
  const eventDate = boulder.date;
  r = await call('POST', '/bookings', { body: {} });
  check('booking without token 401', r.status === 401);
  const bookingBody = {
    location_id: 1, class_id: boulder.id, event_date: eventDate,
    items: [{ product_id: shoes.id, quantity: 1, notes: 'EU 42' }, { product_id: chalk.id, quantity: 1, notes: '' }],
  };
  r = await call('POST', '/bookings', { token: customer, body: bookingBody });
  check('booking 201, total 26.00, pickup code', r.status === 201 && r.body.data.total_price === 26 && /^#P-\d+$/.test(r.body.data.pickup_code) && r.body.data.status === 'received', JSON.stringify(r.body));
  check('rentals list sizes', r.body.data.rentals[0].size === 'EU 42' && r.body.data.rentals[1].size === '-');
  const bookingId = r.body.data.booking_id;
  r = await call('POST', '/bookings', { token: customer, body: bookingBody });
  check('same booking twice 409 ALREADY_BOOKED', r.status === 409 && r.body.error.code === 'ALREADY_BOOKED');
  r = await call('POST', '/bookings', { token: customer, body: { ...bookingBody, event_date: '2020-01-01' } });
  check('past date 400', r.status === 400);
  const nextDay = new Date(`${eventDate}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  r = await call('POST', '/bookings', { token: customer, body: { ...bookingBody, event_date: nextDay.toISOString().slice(0, 10) } });
  check('wrong weekday for the class rejected (400)', r.status === 400 && r.body.error.details[0].field === 'event_date');
  r = await call('POST', '/bookings', { token: customer, body: { ...bookingBody, location_id: 2 } });
  check('class not in chosen location rejected (400)', r.status === 400 && r.body.error.details[0].field === 'location_id');
  r = await call('GET', `/classes/${boulder.id}?date=${eventDate}`);
  check('booked_slots is now 1', r.body.data.booked_slots === 1 && r.body.data.available_slots === 14);
  r = await call('GET', '/bookings/my', { token: customer });
  check('/bookings/my lists it', r.body.data.length === 1 && r.body.data[0].booking_id === bookingId);
  r = await call('GET', `/bookings/${bookingId}`, { token: customer });
  check('owner can read booking', r.status === 200);
  const other = (await call('POST', '/auth/register', { body: { name: 'Other', email: `other+${stamp}@example.com`, password: 'password123' } })).body.data.token;
  r = await call('GET', `/bookings/${bookingId}`, { token: other });
  check('other customer cannot read it (403)', r.status === 403);

  console.log('Capacity & race condition');
  r = await call('POST', '/classes', {
    token: admin,
    body: { location_id: 1, title_fi: 'Testitunti', title_en: 'Test class', weekday: 'monday', start_time: '12:00', duration_minutes: 45, category: 'yoga', price: 10, capacity: 3, tags: { is_beginner_friendly: true } },
  });
  check('admin creates class (201)', r.status === 201 && r.body.data.capacity === 3 && r.body.data.tags.is_beginner_friendly === true && r.body.data.tags.is_equipment_included === false, JSON.stringify(r.body));
  const small = r.body.data;
  const users = [];
  for (let i = 0; i < 10; i += 1) {
    const reg = await call('POST', '/auth/register', { body: { name: `Racer ${i}`, email: `racer${i}+${stamp}@example.com`, password: 'password123' } });
    users.push(reg.body.data.token);
  }
  const results = await Promise.all(users.map((token) => call('POST', '/bookings', { token, body: { location_id: 1, class_id: small.id, event_date: small.date, items: [] } })));
  const okCount = results.filter((x) => x.status === 201).length;
  const fullCount = results.filter((x) => x.status === 409 && x.body.error.code === 'CLASS_FULL').length;
  check('10 simultaneous bookings, capacity 3 -> exactly 3 succeed', okCount === 3 && fullCount === 7, `ok=${okCount} full=${fullCount}`);
  r = await call('GET', `/classes/${small.id}?date=${small.date}`);
  check('class shows 0 available', r.body.data.available_slots === 0 && r.body.data.booked_slots === 3);

  console.log('Admin queue & status flow');
  r = await call('GET', '/admin/bookings?location_id=1&status=received', { token: admin });
  check('admin queue lists with user info', r.status === 200 && r.body.data.some((b) => b.booking_id === bookingId && b.user.email === email));
  r = await call('PATCH', `/admin/bookings/${bookingId}/status`, { token: admin, body: { status: 'completed' } });
  check('received -> completed is rejected (409)', r.status === 409 && r.body.error.code === 'INVALID_TRANSITION');
  r = await call('PATCH', `/admin/bookings/${bookingId}/status`, { token: admin, body: { status: 'prepared' } });
  check('received -> prepared ok', r.status === 200 && r.body.data.status === 'prepared');
  r = await call('GET', '/kiosk/1');
  check('kiosk aggregate shape', r.status === 200 && r.body.data.location.name === 'Pulse Pasila' && Array.isArray(r.body.data.todays_upcoming_classes) && Array.isArray(r.body.data.announcements) && Array.isArray(r.body.data.pickup_queue.ready_codes));
  r = await call('PATCH', `/admin/bookings/${bookingId}/status`, { token: admin, body: { status: 'completed' } });
  check('prepared -> completed ok', r.status === 200 && r.body.data.status === 'completed');
  r = await call('PATCH', `/bookings/${bookingId}/cancel`, { token: customer });
  check('completed booking cannot be cancelled (409)', r.status === 409);
  r = await call('PATCH', `/bookings/${results.find((x) => x.status === 201).body.data.booking_id}/cancel`, { token: admin });
  check('admin can cancel a booking', r.status === 200 && r.body.data.status === 'cancelled');
  r = await call('GET', `/classes/${small.id}?date=${small.date}`);
  check('cancelled seat is free again', r.body.data.available_slots === 1);

  console.log('Admin CRUD');
  r = await call('DELETE', `/classes/${small.id}`, { token: admin });
  check('deleting a class with bookings is 409 IN_USE', r.status === 409 && r.body.error.code === 'IN_USE');
  r = await call('PUT', `/classes/${boulder.id}`, { token: admin, body: { price: 19.5, tags: { is_equipment_included: true } } });
  check('partial class update keeps other tags', r.status === 200 && r.body.data.price === 19.5 && r.body.data.tags.is_equipment_included === true && r.body.data.tags.is_wheelchair_accessible === true, JSON.stringify(r.body));
  r = await call('PUT', `/classes/${boulder.id}`, { token: customer, body: { price: 1 } });
  check('customer cannot update class (403)', r.status === 403);
  r = await call('POST', '/products', { token: admin, body: { title_fi: 'Magnesium', title_en: 'Chalk', category: 'gear_rental', price: 2 } });
  check('create product', r.status === 201 && r.body.data.available === true);
  const newProduct = r.body.data.id;
  r = await call('PUT', `/products/${newProduct}`, { token: admin, body: { price: 2.5, available: false } });
  check('update product', r.status === 200 && r.body.data.price === 2.5 && r.body.data.available === false);
  r = await call('DELETE', `/products/${newProduct}`, { token: admin });
  check('delete unused product 204', r.status === 204);
  r = await call('POST', '/locations', { token: admin, body: { name: 'Pulse Test', hsl_stop_id: 'HSL:123' } });
  check('create location', r.status === 201);
  const newLoc = r.body.data.id;
  r = await call('DELETE', `/locations/${newLoc}`, { token: admin });
  check('archive location 204', r.status === 204);
  r = await call('GET', `/locations/${newLoc}`);
  check('archived location hidden from public (404)', r.status === 404);
  r = await call('GET', `/locations/${newLoc}`, { token: admin });
  check('archived location visible to admin', r.status === 200 && r.body.data.is_active === false);

  console.log('Announcements');
  r = await call('POST', '/announcements', { token: admin, body: { location_id: 1, title_fi: 'Huolto', title_en: 'Maintenance', message_fi: 'Seinä 2 kiinni', message_en: 'Wall 2 closed', ends_at: '2099-01-01T00:00:00Z' } });
  check('create announcement', r.status === 201 && r.body.data.ends_at === '2099-01-01T00:00:00Z', JSON.stringify(r.body));
  const ann = r.body.data.id;
  r = await call('POST', '/announcements', { token: admin, body: { title_fi: 'Vanha', title_en: 'Old', ends_at: '2020-01-01T00:00:00Z' } });
  const expired = r.body.data.id;
  r = await call('GET', '/announcements?location_id=1');
  check('public list: active only, expired hidden', r.body.data.some((a) => a.id === ann) && !r.body.data.some((a) => a.id === expired));
  r = await call('GET', '/announcements?include_inactive=true', { token: customer });
  check('include_inactive needs admin (403)', r.status === 403);
  r = await call('GET', '/announcements?include_inactive=true', { token: admin });
  check('admin sees expired too', r.body.data.some((a) => a.id === expired));
  r = await call('GET', '/kiosk/1');
  check('kiosk shows the new announcement', r.body.data.announcements.some((a) => a.id === ann));
  await call('DELETE', `/announcements/${ann}`, { token: admin });
  r = await call('DELETE', `/announcements/${expired}`, { token: admin });
  check('delete announcement 204', r.status === 204);

  console.log('Transit & errors');
  r = await call('GET', '/transit/1');
  check('transit: 503 without key, or 200/502 with key', [200, 502, 503].includes(r.status) && (r.status === 200 || r.body.error.code === 'TRANSIT_UNAVAILABLE'), `status ${r.status}`);
  r = await call('GET', '/nope');
  check('unknown API route 404 JSON', r.status === 404 && r.body.success === false);
  const raw = await fetch(`${BASE}/api/v1/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad json' });
  check('broken JSON body is 400', raw.status === 400);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
