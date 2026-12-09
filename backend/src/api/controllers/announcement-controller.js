import {ApiError} from '../../utils/errors.js';
import {ok} from '../../utils/response.js';
import {validate} from '../../utils/validate.js';
import {mapAnnouncement} from '../../utils/mappers.js';
import {
  listAnnouncements,
  findAnnouncement,
  addAnnouncement,
  editAnnouncement,
  removeAnnouncement,
} from '../models/announcement-model.js';

const spec = {
  location_id: {type: 'int', min: 1, nullable: true}, // tyhjä = kaikki toimipisteet
  title_fi: {type: 'string', required: true, max: 200},
  title_en: {type: 'string', required: true, max: 200},
  message_fi: {type: 'string', max: 2000, default: ''},
  message_en: {type: 'string', max: 2000, default: ''},
  is_banner: {type: 'bool', default: false},
  severity: {type: 'enum', values: ['info', 'urgent'], default: 'info'},
  starts_at: {type: 'datetime', nullable: true},
  ends_at: {type: 'datetime', nullable: true},
  show_on_kiosk: {type: 'bool', default: true},
  is_active: {type: 'bool', default: true},
};

export const getAnnouncements = async (req, res) => {
  const q = validate(req.query, {location_id: {type: 'int', min: 1, coerce: true}}, true);
  const kaikki = req.query.include_inactive === 'true';
  if (kaikki && !['admin', 'frontdesk'].includes(req.user?.role)) {
    throw new ApiError(403, 'FORBIDDEN', 'Vain henkilökunta näkee kaikki tiedotteet');
  }
  res.json(ok((await listAnnouncements(q.location_id, kaikki)).map(mapAnnouncement)));
};

export const postAnnouncement = async (req, res) => {
  const data = validate(req.body, spec);
  if (req.user.role !== 'admin' && !data.location_id) {
    throw new ApiError(403, 'FORBIDDEN', 'Vain ylläpito voi julkaista kaikkia toimipaikkoja koskevan ilmoituksen');
  }
  const id = await addAnnouncement(data);
  res.status(201).json(ok(mapAnnouncement(await findAnnouncement(id))));
};

export const putAnnouncement = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await findAnnouncement(id);
  if (req.user.role !== 'admin' && !existing.location_id) {
    throw new ApiError(403, 'FORBIDDEN', 'Vain ylläpito voi muokata globaalia ilmoitusta');
  }
  await editAnnouncement(id, validate(req.body, spec, true));
  res.json(ok(mapAnnouncement(await findAnnouncement(id))));
};

export const deleteAnnouncement = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await findAnnouncement(id);
  if (req.user.role !== 'admin' && !existing.location_id) {
    throw new ApiError(403, 'FORBIDDEN', 'Vain ylläpito voi poistaa globaalin ilmoituksen');
  }
  await removeAnnouncement(id);
  res.status(204).end();
};
