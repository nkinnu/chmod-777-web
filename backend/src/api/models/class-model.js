import pool, {findOrFail, insertRow, updateRow} from '../../utils/database.js';

const JARJESTYS = `ORDER BY FIELD(weekday,'monday','tuesday','wednesday','thursday','friday','saturday','sunday'), start_time, id`;

// filters: { location_id, weekday, category, level } (kaikki valinnaisia)
export const listClasses = async (filters) => {
  const where = ['location_id IN (SELECT id FROM locations WHERE is_active = 1)'];
  const params = [];
  if (filters.location_id) {
    where.push('location_id = ?');
    params.push(filters.location_id);
  }
  if (filters.weekday) {
    where.push('weekday = ?');
    params.push(filters.weekday);
  }
  if (filters.category) {
    where.push('category = ?');
    params.push(filters.category);
  }
  // level=all tarkoittaa "ei suodatinta". Tietty taso näyttää myös kaikille sopivat tunnit.
  if (filters.level && filters.level !== 'all') {
    where.push("level IN (?, 'all')");
    params.push(filters.level);
  }
  const [rows] = await pool.query(`SELECT * FROM classes WHERE ${where.join(' AND ')} ${JARJESTYS}`, params);
  return rows;
};

export const findClass = (id) => findOrFail('classes', id, 'Tunti');
export const addClass = (data) => insertRow('classes', data);
export const editClass = (id, data) => updateRow('classes', id, data);
export const removeClass = (id) => pool.query('DELETE FROM classes WHERE id = ?', [id]); // varauksia -> 409 IN_USE

// Päivän tulevat tunnit aulanäyttöä varten
export const listUpcomingToday = async (locationId, weekday, time) => {
  const [rows] = await pool.query(
    'SELECT * FROM classes WHERE location_id = ? AND weekday = ? AND start_time >= ? ORDER BY start_time, id LIMIT 12',
    [locationId, weekday, `${time}:00`],
  );
  return rows;
};

// Varatut paikat per (tunti, päivä). Peruttuja varauksia ei lasketa.
// Palauttaa Map-olion, jonka avain on "tuntiId|päivä".
export const countBooked = async (classIds, fromDate) => {
  if (!classIds.length) return new Map();
  const [rows] = await pool.query(
    `SELECT class_id, event_date, COUNT(*) AS n FROM bookings
      WHERE class_id IN (?) AND event_date >= ? AND status <> 'cancelled'
      GROUP BY class_id, event_date`,
    [classIds, fromDate],
  );
  return new Map(rows.map((r) => [`${r.class_id}|${r.event_date}`, Number(r.n)]));
};
