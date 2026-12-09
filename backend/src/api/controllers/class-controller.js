import {ApiError} from '../../utils/errors.js';
import {ok} from '../../utils/response.js';
import {validate} from '../../utils/validate.js';
import {mapClass} from '../../utils/mappers.js';
import {WEEKDAYS, hhmm, weekdayOf, helsinkiNow, nextDate} from '../../utils/dates.js';
import {listClasses, findClass, addClass, editClass, removeClass, countBooked} from '../models/class-model.js';
import {findUserById} from '../models/user-model.js';

const CATEGORIES = ['boulder', 'rope', 'yoga', 'gym', 'spinning'];
const LEVELS = ['beginner', 'intermediate', 'pro', 'all'];

const spec = {
  location_id: {type: 'int', required: true, min: 1},
  room_id: {type: 'int', min: 1, nullable: true},
  room_name: {type: 'string', max: 100, default: ''},
  title_fi: {type: 'string', required: true, max: 150},
  title_en: {type: 'string', required: true, max: 150},
  description_fi: {type: 'string', max: 2000, default: ''},
  description_en: {type: 'string', max: 2000, default: ''},
  instructor: {type: 'string', max: 100, default: ''},
  weekday: {type: 'enum', required: true, values: WEEKDAYS},
  start_time: {type: 'time', required: true},
  duration_minutes: {type: 'int', required: true, min: 5, max: 600},
  category: {type: 'enum', required: true, values: CATEGORIES},
  level: {type: 'enum', values: LEVELS, default: 'all'},
  price: {type: 'number', required: true, min: 0, max: 1000},
  capacity: {type: 'int', required: true, min: 1, max: 500},
};

const tagSpec = {
  is_beginner_friendly: {type: 'bool', default: false},
  is_equipment_included: {type: 'bool', default: false},
  is_wheelchair_accessible: {type: 'bool', default: false},
};

// Lukee tunnin kentät. tags-olio litistetään tietokannan sarakkeiksi.
function lueTunti(body, partial) {
  const data = validate(body, spec, partial);
  if (!partial || body?.tags !== undefined) Object.assign(data, validate(body?.tags, tagSpec, partial));
  return data;
}

// Lisää jokaiseen tuntiin päivämäärän (seuraava toistokerta) ja sen päivän vapaat paikat
async function lisaaPaikat(rows, date) {
  const now = helsinkiNow();
  const maarat = await countBooked(rows.map((r) => r.id), now.date);
  return rows.map((r) => {
    const paiva = date || nextDate(r.weekday, now, hhmm(r.start_time));
    return mapClass(r, paiva, maarat.get(`${r.id}|${paiva}`) || 0);
  });
}

export const getClasses = async (req, res) => {
  const q = validate(req.query, {
    location_id: {type: 'int', min: 1, coerce: true},
    weekday: {type: 'enum', values: WEEKDAYS},
    category: {type: 'enum', values: CATEGORIES},
    level: {type: 'enum', values: LEVELS},
    date: {type: 'date'},
  }, true);
  const weekday = q.date ? weekdayOf(q.date) : q.weekday; // päivämäärä voittaa viikonpäivän
  const rows = await listClasses({...q, weekday});
  res.json(ok(await lisaaPaikat(rows, q.date)));
};

export const getClass = async (req, res) => {
  const {date} = validate(req.query, {date: {type: 'date'}}, true);
  const tunti = await findClass(Number(req.params.id));
  res.json(ok((await lisaaPaikat([tunti], date))[0]));
};

async function tarkistaOhjaajanOikeus(req, tunti) {
  if (req.user?.role !== 'ohjaaja') return null;
  const user = await findUserById(req.user.id);
  if (!user) throw new ApiError(401, 'UNAUTHORIZED', 'Käyttäjää ei löydy');
  if (tunti && (tunti.instructor || '').toLowerCase() !== user.name.toLowerCase()) {
    throw new ApiError(403, 'FORBIDDEN', 'Voit muokata tai poistaa vain omia tuntejasi');
  }
  return user;
}

export const postClass = async (req, res) => {
  const data = lueTunti(req.body, false);
  const ohjaaja = await tarkistaOhjaajanOikeus(req, null);
  if (ohjaaja) data.instructor = ohjaaja.name;
  const id = await addClass(data);
  res.status(201).json(ok((await lisaaPaikat([await findClass(id)]))[0]));
};

export const putClass = async (req, res) => {
  const id = Number(req.params.id);
  const tunti = await findClass(id);
  const ohjaaja = await tarkistaOhjaajanOikeus(req, tunti);
  const data = lueTunti(req.body, true);
  if (ohjaaja) data.instructor = ohjaaja.name;
  await editClass(id, data);
  res.json(ok((await lisaaPaikat([await findClass(id)]))[0]));
};

export const deleteClass = async (req, res) => {
  const id = Number(req.params.id);
  const tunti = await findClass(id);
  await tarkistaOhjaajanOikeus(req, tunti);
  await removeClass(id);
  res.status(204).end();
};
