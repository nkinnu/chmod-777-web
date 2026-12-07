import {ApiError} from '../../utils/errors.js';
import {ok} from '../../utils/response.js';
import {validate} from '../../utils/validate.js';
import {mapBooking} from '../../utils/mappers.js';
import {toIso} from '../../utils/dates.js';
import {createBooking, listBookings, findBookingRow, setBookingStatus} from '../models/booking-model.js';

// Hakee varaukset valmiiksi API-muotoon (tunti + varusteet + halutessa asiakas)
async function haeVaraukset(where, params, order, withUser = false) {
  const {bookings, items} = await listBookings(where, params, order);
  return bookings.map((b) => mapBooking(b, items.filter((i) => i.booking_id === b.id), withUser));
}

export const postBooking = async (req, res) => {
  const d = validate(req.body, {
    location_id: {type: 'int', required: true, min: 1},
    class_id: {type: 'int', required: true, min: 1},
    event_date: {type: 'date', required: true},
  });
  const items = (Array.isArray(req.body.items) ? req.body.items : []).map((item) =>
    validate(item, {
      product_id: {type: 'int', required: true, min: 1},
      quantity: {type: 'int', min: 1, max: 10, default: 1},
      notes: {type: 'string', max: 200, default: ''},
    }),
  );
  const id = await createBooking(req.user.id, d, items);
  const [varaus] = await haeVaraukset('b.id = ?', [id]);
  res.status(201).json(ok(varaus));
};

export const getMyBookings = async (req, res) => {
  res.json(ok(await haeVaraukset('b.user_id = ?', [req.user.id])));
};

// Oma varaus tai admin voi katsoa mitä tahansa
async function haeOmaTaiAdmin(req) {
  const [varaus] = await haeVaraukset('b.id = ?', [Number(req.params.id)], undefined, true);
  if (!varaus) throw new ApiError(404, 'NOT_FOUND', `Varausta ei löytynyt (id ${req.params.id})`);
  if (req.user.role !== 'admin' && varaus.user.id !== req.user.id) {
    throw new ApiError(403, 'FORBIDDEN', 'Voit katsoa vain omia varauksiasi');
  }
  return varaus;
}

export const getBooking = async (req, res) => {
  const varaus = await haeOmaTaiAdmin(req);
  if (req.user.role !== 'admin') delete varaus.user; // asiakkaalle ei tarvita omia tietoja uudestaan
  res.json(ok(varaus));
};

export const cancelBooking = async (req, res) => {
  const varaus = await haeOmaTaiAdmin(req);
  if (!['received', 'prepared'].includes(varaus.status)) {
    throw new ApiError(409, 'INVALID_STATE', `Varausta ei voi perua tilassa "${varaus.status}"`);
  }
  await setBookingStatus(varaus.booking_id, 'cancelled');
  const [paivitetty] = await haeVaraukset('b.id = ?', [varaus.booking_id]);
  res.json(ok(paivitetty));
};

// ---------- Respan jono (admin) ----------
export const getQueue = async (req, res) => {
  const q = validate(req.query, {
    location_id: {type: 'int', min: 1, coerce: true},
    status: {type: 'enum', values: ['received', 'prepared', 'completed', 'cancelled']},
    date: {type: 'date'},
  }, true);
  const where = ['1=1'];
  const params = [];
  for (const [kentta, sarake] of [['location_id', 'b.location_id'], ['status', 'b.status'], ['date', 'b.event_date']]) {
    if (q[kentta]) {
      where.push(`${sarake} = ?`);
      params.push(q[kentta]);
    }
  }
  // vanhin ensin: seuraava valmisteltava tilaus on listan alussa
  res.json(ok(await haeVaraukset(where.join(' AND '), params, 'b.event_date ASC, b.id ASC', true)));
};

// Sallitut tilasiirtymät: vastaanotettu -> valmisteltu -> kuitattu, peruutus kahdesta ensimmäisestä
const SIIRTYMAT = {
  received: ['prepared', 'cancelled'],
  prepared: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export const changeStatus = async (req, res) => {
  const {status} = validate(req.body, {
    status: {type: 'enum', required: true, values: ['prepared', 'completed', 'cancelled']},
  });
  const id = Number(req.params.id);
  const varaus = await findBookingRow(id);
  if (!SIIRTYMAT[varaus.status].includes(status)) {
    throw new ApiError(409, 'INVALID_TRANSITION', `Tilasiirtymä ${varaus.status} -> ${status} ei ole sallittu`, [
      {field: 'status', issue: `Sallitut: ${SIIRTYMAT[varaus.status].join(', ') || 'ei mitään'}`},
    ]);
  }
  await setBookingStatus(id, status);
  const u = await findBookingRow(id);
  res.json(ok({booking_id: u.id, pickup_code: u.pickup_code, status: u.status, updated_at: toIso(u.updated_at)}));
};
