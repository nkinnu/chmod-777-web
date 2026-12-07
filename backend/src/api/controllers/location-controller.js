import {ApiError} from '../../utils/errors.js';
import {ok} from '../../utils/response.js';
import {validate} from '../../utils/validate.js';
import {mapLocation} from '../../utils/mappers.js';
import {
  listLocations,
  findLocation,
  addLocation,
  editLocation,
  archiveLocation,
} from '../models/location-model.js';

const spec = {
  name: {type: 'string', required: true, max: 100},
  address: {type: 'string', max: 200, default: ''},
  description_fi: {type: 'string', max: 2000, default: ''},
  description_en: {type: 'string', max: 2000, default: ''},
  opening_hours: {type: 'string', max: 200, default: ''},
  hsl_stop_id: {
    type: 'string',
    max: 40,
    nullable: true,
    pattern: /^[A-Za-z]+:[A-Za-z0-9_]+$/,
    patternMsg: 'Muoto on esim. HSL:1220411',
  },
  occupancy_percent: {type: 'int', min: 0, max: 100, default: 0},
  is_active: {type: 'bool', default: true},
};

const onAdmin = (req) => req.user?.role === 'admin';

export const getLocations = async (req, res) => {
  const kaikki = req.query.include_inactive === 'true';
  if (kaikki && !onAdmin(req)) {
    throw new ApiError(403, 'FORBIDDEN', 'Vain ylläpito näkee arkistoidut toimipisteet');
  }
  res.json(ok((await listLocations(kaikki)).map(mapLocation)));
};

export const getLocation = async (req, res) => {
  const loc = await findLocation(Number(req.params.id));
  if (!loc.is_active && !onAdmin(req)) {
    throw new ApiError(404, 'NOT_FOUND', `Toimipiste ei löytynyt (id ${loc.id})`);
  }
  res.json(ok(mapLocation(loc)));
};

export const postLocation = async (req, res) => {
  const id = await addLocation(validate(req.body, spec));
  res.status(201).json(ok(mapLocation(await findLocation(id))));
};

export const putLocation = async (req, res) => {
  const id = Number(req.params.id);
  await findLocation(id); // 404 jos ei ole
  await editLocation(id, validate(req.body, spec, true));
  res.json(ok(mapLocation(await findLocation(id))));
};

export const deleteLocation = async (req, res) => {
  const id = Number(req.params.id);
  await findLocation(id);
  await archiveLocation(id);
  res.status(204).end();
};
