import pool, {findOrFail, insertRow, updateRow} from '../../utils/database.js';

// SQL-ehto: tiedote on voimassa juuri nyt
const VOIMASSA = `is_active = 1
  AND (starts_at IS NULL OR starts_at <= UTC_TIMESTAMP())
  AND (ends_at IS NULL OR ends_at >= UTC_TIMESTAMP())`;

// all = true: myös vanhentuneet ja piilotetut (vain adminille)
export const listAnnouncements = async (locationId, all) => {
  const where = [all ? '1=1' : VOIMASSA];
  const params = [];
  if (locationId) {
    where.push('(location_id = ? OR location_id IS NULL)');
    params.push(locationId);
  }
  const [rows] = await pool.query(`SELECT * FROM announcements WHERE ${where.join(' AND ')} ORDER BY id DESC`, params);
  return rows;
};

export const listForKiosk = async (locationId) => {
  const [rows] = await pool.query(
    `SELECT * FROM announcements
      WHERE ${VOIMASSA} AND show_on_kiosk = 1 AND (location_id = ? OR location_id IS NULL)
      ORDER BY id DESC`,
    [locationId],
  );
  return rows;
};

export const findAnnouncement = (id) => findOrFail('announcements', id, 'Tiedote');
export const addAnnouncement = (data) => insertRow('announcements', data);
export const editAnnouncement = (id, data) => updateRow('announcements', id, data);
export const removeAnnouncement = (id) => pool.query('DELETE FROM announcements WHERE id = ?', [id]);
