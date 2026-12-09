import crypto from 'node:crypto';
import {ApiError} from '../../utils/errors.js';
import {ok} from '../../utils/response.js';
import {validate} from '../../utils/validate.js';
import {mapLocation, mapRoom} from '../../utils/mappers.js';
import {
  listLocations,
  findLocation,
  addLocation,
  editLocation,
  archiveLocation,
  listAllRooms,
  listRoomsByLocation,
  findRoom,
  addRoom,
  editRoom,
  removeRoom,
} from '../models/location-model.js';

const stopField = {
  type: 'string',
  max: 40,
  nullable: true,
  pattern: /^[A-Za-z]+:[A-Za-z0-9_]+$/,
  patternMsg: 'Muoto on esim. HSL:1220411',
};

const spec = {
  slug: {type: 'string', max: 80, nullable: true},
  name: {type: 'string', required: true, max: 100},
  address: {type: 'string', max: 200, default: ''},
  description_fi: {type: 'string', max: 2000, default: ''},
  description_en: {type: 'string', max: 2000, default: ''},
  opening_hours: {type: 'string', max: 200, default: ''},
  hsl_stop_id: stopField,
  hsl_stop_id_2: stopField,
  daily_capacity: {type: 'int', min: 1, max: 5000, default: 180},
  occupancy_percent: {type: 'int', min: 0, max: 100, default: 0},
  is_active: {type: 'bool', default: true},
};

const frontdeskSpec = {
  hsl_stop_id: stopField,
  hsl_stop_id_2: stopField,
  occupancy_percent: {type: 'int', min: 0, max: 100},
};

const roomSpec = {
  name: {type: 'string', required: true, max: 100},
  type: {type: 'string', max: 80, default: 'Ryhmäliikunta'},
  capacity: {type: 'int', min: 1, max: 500, default: 20},
};

const onAdmin = (req) => req.user?.role === 'admin';

function makeSlug(name) {
  return (name || 'toimipaikka')
    .toLowerCase()
    .replace(/^(moveit|pulse)\s+/i, '')
    .replaceAll('ä', 'a')
    .replaceAll('ö', 'o')
    .replaceAll('å', 'a')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || `loc-${Date.now()}`;
}

export const getLocations = async (req, res) => {
  const kaikki = req.query.include_inactive === 'true';
  if (kaikki && !onAdmin(req)) {
    throw new ApiError(403, 'FORBIDDEN', 'Vain ylläpito näkee arkistoidut toimipisteet');
  }
  const [locs, rooms] = await Promise.all([listLocations(kaikki), listAllRooms()]);
  res.json(
    ok(
      locs.map((loc) =>
        mapLocation(
          loc,
          rooms.filter((r) => r.location_id === loc.id),
        ),
      ),
    ),
  );
};

export const getLocation = async (req, res) => {
  const loc = await findLocation(Number(req.params.id));
  if (!loc.is_active && !onAdmin(req)) {
    throw new ApiError(404, 'NOT_FOUND', `Toimipiste ei löytynyt (id ${loc.id})`);
  }
  const rooms = await listRoomsByLocation(loc.id);
  res.json(ok(mapLocation(loc, rooms)));
};

export const postLocation = async (req, res) => {
  const data = validate(req.body, spec);
  if (!data.slug) data.slug = makeSlug(data.name);
  data.screen_token = crypto.randomBytes(16).toString('hex');
  const id = await addLocation(data);
  const [loc, rooms] = await Promise.all([findLocation(id), listRoomsByLocation(id)]);
  res.status(201).json(ok(mapLocation(loc, rooms)));
};

export const putLocation = async (req, res) => {
  const id = Number(req.params.id);
  await findLocation(id);
  const activeSpec = onAdmin(req) ? spec : frontdeskSpec;
  const data = validate(req.body, activeSpec, true);
  await editLocation(id, data);
  const [loc, rooms] = await Promise.all([findLocation(id), listRoomsByLocation(id)]);
  res.json(ok(mapLocation(loc, rooms)));
};

export const deleteLocation = async (req, res) => {
  const id = Number(req.params.id);
  await findLocation(id);
  await archiveLocation(id);
  res.status(204).end();
};

export const postRoom = async (req, res) => {
  const locationId = Number(req.params.id);
  await findLocation(locationId);
  const data = validate(req.body, roomSpec);
  const roomId = await addRoom({location_id: locationId, ...data});
  res.status(201).json(ok(mapRoom(await findRoom(roomId))));
};

export const patchRoom = async (req, res) => {
  const locationId = Number(req.params.id);
  const roomId = Number(req.params.roomId);
  const room = await findRoom(roomId);
  if (room.location_id !== locationId) {
    throw new ApiError(404, 'NOT_FOUND', 'Tilaa ei löytynyt tästä toimipisteestä');
  }
  await editRoom(roomId, validate(req.body, roomSpec, true));
  res.json(ok(mapRoom(await findRoom(roomId))));
};

export const deleteRoom = async (req, res) => {
  const locationId = Number(req.params.id);
  const roomId = Number(req.params.roomId);
  const room = await findRoom(roomId);
  if (room.location_id !== locationId) {
    throw new ApiError(404, 'NOT_FOUND', 'Tilaa ei löytynyt tästä toimipisteestä');
  }
  await removeRoom(roomId);
  res.status(204).end();
};
