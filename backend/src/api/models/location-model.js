import pool, {findOrFail, insertRow, updateRow} from '../../utils/database.js';

export const listLocations = async (includeInactive) => {
  const where = includeInactive ? '' : 'WHERE is_active = 1';
  const [rows] = await pool.query(`SELECT * FROM locations ${where} ORDER BY id`);
  return rows;
};

export const findLocation = (id) => findOrFail('locations', id, 'Toimipiste');
export const addLocation = (data) => insertRow('locations', data);
export const editLocation = (id, data) => updateRow('locations', id, data);

// Toimipistettä ei poisteta vaan arkistoidaan, koska tunnit ja varaukset viittaavat siihen
export const archiveLocation = (id) => pool.query('UPDATE locations SET is_active = 0 WHERE id = ?', [id]);
