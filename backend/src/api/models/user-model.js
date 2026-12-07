import pool, {insertRow} from '../../utils/database.js';

export const addUser = (data) => insertRow('users', data);

export const findUserByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

export const findUserById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
};

export const listUsers = async () => {
  const [rows] = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY id');
  return rows;
};
