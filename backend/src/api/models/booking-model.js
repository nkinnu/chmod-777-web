import pool, {findOrFail} from '../../utils/database.js';
import {ApiError} from '../../utils/errors.js';
import {hhmm, weekdayOf, helsinkiNow} from '../../utils/dates.js';

// Hakee varaukset ja niiden varusteet. where/order ovat meidän omia kiinteitä SQL-pätkiä, arvot menevät params-listaan.
export const listBookings = async (where, params, order = 'b.event_date DESC, b.id DESC') => {
  const [bookings] = await pool.query(
    `SELECT b.*, c.title_fi, c.title_en, c.start_time, u.name AS user_name, u.email AS user_email
       FROM bookings b
       JOIN classes c ON c.id = b.class_id
       JOIN users u ON u.id = b.user_id
      WHERE ${where} ORDER BY ${order}`,
    params,
  );
  if (!bookings.length) return {bookings, items: []};
  const [items] = await pool.query(
    `SELECT bi.*, p.title_fi, p.title_en
       FROM booking_items bi JOIN products p ON p.id = bi.product_id
      WHERE bi.booking_id IN (?) ORDER BY bi.id`,
    [bookings.map((b) => b.id)],
  );
  return {bookings, items};
};

export const findBookingRow = (id) => findOrFail('bookings', id, 'Varaus');

export const setBookingStatus = (id, status) => pool.query('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);

// Respan jono aulanäyttöä varten
export const listPickupQueue = async (locationId, date) => {
  const [rows] = await pool.query(
    `SELECT pickup_code, status FROM bookings
      WHERE location_id = ? AND event_date = ? AND status IN ('received', 'prepared') ORDER BY id`,
    [locationId, date],
  );
  return rows;
};

// Uuden varauksen luonti. KAIKKI tapahtuu yhdessä transaktiossa, ja tunnin rivi lukitaan (FOR UPDATE).
// Näin kaksi ihmistä ei voi varata viimeistä paikkaa yhtä aikaa.
// d = {location_id, class_id, event_date}, items = [{product_id, quantity, notes}]
export const createBooking = async (userId, d, items) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Tunti (lukitaan)
    const [tunnit] = await conn.query('SELECT * FROM classes WHERE id = ? FOR UPDATE', [d.class_id]);
    const tunti = tunnit[0];
    if (!tunti) throw new ApiError(404, 'NOT_FOUND', `Tunti ei löytynyt (id ${d.class_id})`);

    // 2. Perustarkistukset
    if (tunti.location_id !== d.location_id) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Tunti ei kuulu valittuun toimipisteeseen', [
        {field: 'location_id', issue: `Tunti kuuluu toimipisteeseen ${tunti.location_id}`},
      ]);
    }
    if (weekdayOf(d.event_date) !== tunti.weekday) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Päivämäärä ei vastaa tunnin viikonpäivää', [
        {field: 'event_date', issue: `Tunti pidetään päivänä ${tunti.weekday}`},
      ]);
    }
    const now = helsinkiNow();
    if (d.event_date < now.date || (d.event_date === now.date && hhmm(tunti.start_time) <= now.time)) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Tunti on jo alkanut tai mennyt', [
        {field: 'event_date', issue: 'Valitse tuleva ajankohta'},
      ]);
    }

    // 3. Onko tilaa?
    const [[{n}]] = await conn.query(
      `SELECT COUNT(*) AS n FROM bookings WHERE class_id = ? AND event_date = ? AND status <> 'cancelled'`,
      [tunti.id, d.event_date],
    );
    if (Number(n) >= tunti.capacity) {
      throw new ApiError(409, 'CLASS_FULL', 'Varauksen tekeminen epäonnistui: Tunti on jo täynnä.', [
        {field: 'class_id', issue: `Kapasiteetti ${n}/${tunti.capacity} saavutettu`},
      ]);
    }

    // 4. Ei tuplavarausta
    const [tuplat] = await conn.query(
      `SELECT id FROM bookings WHERE user_id = ? AND class_id = ? AND event_date = ? AND status <> 'cancelled'`,
      [userId, tunti.id, d.event_date],
    );
    if (tuplat.length) {
      throw new ApiError(409, 'ALREADY_BOOKED', 'Olet jo varannut paikan tälle tunnille', [
        {field: 'class_id', issue: `Varaus #${tuplat[0].id} on jo olemassa`},
      ]);
    }

    // 5. Varusteet: tarkistetaan olemassaolo, saatavuus ja toimipiste, lasketaan hinta
    let yhteensa = Number(tunti.price);
    const rivit = [];
    for (const [i, item] of items.entries()) {
      const [[p]] = await conn.query('SELECT * FROM products WHERE id = ?', [item.product_id]);
      const field = `items.${i}.product_id`;
      if (!p) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Tuotetta ei löydy', [
          {field, issue: `Tuotetta ${item.product_id} ei ole olemassa`},
        ]);
      }
      if (!p.available) {
        throw new ApiError(409, 'PRODUCT_UNAVAILABLE', 'Tuote ei ole saatavilla', [
          {field, issue: `${p.title_fi} ei ole juuri nyt saatavilla`},
        ]);
      }
      if (p.location_id !== null && p.location_id !== tunti.location_id) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Tuote ei kuulu valittuun toimipisteeseen', [
          {field, issue: `${p.title_fi} ei ole saatavilla tässä toimipisteessä`},
        ]);
      }
      yhteensa += Number(p.price) * item.quantity;
      rivit.push([p.id, item.quantity, p.price, item.notes]);
    }

    // 6. Tallennus
    const [r] = await conn.query(
      `INSERT INTO bookings (user_id, location_id, class_id, event_date, status, total_price)
       VALUES (?, ?, ?, ?, 'received', ?)`,
      [userId, tunti.location_id, tunti.id, d.event_date, yhteensa.toFixed(2)],
    );
    const id = r.insertId;
    // Noutokoodi tehdään varauksen numerosta: #P-104
    await conn.query('UPDATE bookings SET pickup_code = ? WHERE id = ?', [`#P-${String(id).padStart(3, '0')}`, id]);
    for (const rivi of rivit) {
      await conn.query(
        'INSERT INTO booking_items (booking_id, product_id, quantity, unit_price, notes) VALUES (?, ?, ?, ?, ?)',
        [id, ...rivi],
      );
    }

    await conn.commit();
    return id;
  } catch (err) {
    await conn.rollback(); // jokin meni pieleen -> mitään ei tallenneta
    throw err;
  } finally {
    conn.release();
  }
};
