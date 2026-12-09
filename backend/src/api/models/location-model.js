import pool, {findOrFail, insertRow, updateRow} from '../../utils/database.js';
import {ApiError} from '../../utils/errors.js';

export const listLocations = async (includeInactive) => {
  const where = includeInactive ? '' : 'WHERE is_active = 1';
  const [rows] = await pool.query(`SELECT * FROM locations ${where} ORDER BY id`);
  return rows;
};

export const findLocation = (id) => findOrFail('locations', id, 'Toimipiste');

export const findLocationByToken = async (screenToken) => {
  const [rows] = await pool.query(
    'SELECT * FROM locations WHERE screen_token = ? AND is_active = 1',
    [screenToken],
  );
  if (!rows[0]) throw new ApiError(404, 'NOT_FOUND', 'Näyttöä ei löytynyt');
  return rows[0];
};

export const addLocation = (data) => insertRow('locations', data);
export const editLocation = (id, data) => updateRow('locations', id, data);

// Toimipistettä ei poisteta vaan arkistoidaan, koska tunnit ja varaukset viittaavat siihen
export const archiveLocation = (id) => pool.query('UPDATE locations SET is_active = 0 WHERE id = ?', [id]);

// Toimipaikan tilat (salit / studiot)
export const listAllRooms = async () => {
  const [rows] = await pool.query('SELECT * FROM location_rooms ORDER BY location_id, id');
  return rows;
};

export const listRoomsByLocation = async (locationId) => {
  const [rows] = await pool.query('SELECT * FROM location_rooms WHERE location_id = ? ORDER BY id', [locationId]);
  return rows;
};

export const findRoom = (id) => findOrFail('location_rooms', id, 'Tila');
export const addRoom = (data) => insertRow('location_rooms', data);
export const editRoom = (id, data) => updateRow('location_rooms', id, data);
export const removeRoom = (id) => pool.query('DELETE FROM location_rooms WHERE id = ?', [id]);
