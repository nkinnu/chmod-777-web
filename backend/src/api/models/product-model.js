import pool, {findOrFail, insertRow, updateRow} from '../../utils/database.js';

export const listProducts = async (filters) => {
  const where = [];
  const params = [];
  if (filters.location_id) {
    where.push('(location_id = ? OR location_id IS NULL)'); // NULL = myydään kaikissa toimipisteissä
    params.push(filters.location_id);
  }
  if (filters.category) {
    where.push('category = ?');
    params.push(filters.category);
  }
  const ehto = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await pool.query(`SELECT * FROM products ${ehto} ORDER BY category, id`, params);
  return rows;
};

export const findProduct = (id) => findOrFail('products', id, 'Tuote');
export const addProduct = (data) => insertRow('products', data);
export const editProduct = (id, data) => updateRow('products', id, data);
export const removeProduct = (id) => pool.query('DELETE FROM products WHERE id = ?', [id]); // varauksissa -> 409
