import pool, {findOrFail, insertRow, updateRow} from '../../utils/database.js';

export const addUser = (data) => insertRow('users', data);

export const findUserByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

export const findUserById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
};

export const findUserOrFail = (id) => findOrFail('users', id, 'Käyttäjä');

export const listUsers = async () => {
  const [rows] = await pool.query(
    `SELECT id, name, email, phone, role, home_location_id, shift_status,
            membership_plan, membership_status, created_at
       FROM users ORDER BY id`,
  );
  return rows;
};

export const editUser = (id, data) => updateRow('users', id, data);
export const removeUser = (id) => pool.query('DELETE FROM users WHERE id = ?', [id]);
