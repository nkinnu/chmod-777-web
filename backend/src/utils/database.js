// Tietokantayhteys ja kolme pientä apufunktiota, joita mallit käyttävät.
import mysql from 'mysql2/promise';
import config from '../config.js';
import {ApiError} from './errors.js';

const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  dateStrings: true, // päivämäärät tekstinä
});
pool.pool.on('connection', (c) => c.query("SET time_zone = '+00:00'")); // kaikki ajat UTC:nä

export default pool;

// Hakee rivin id:llä tai heittää 404:n
export async function findOrFail(table, id, nimi) {
  const [rows] = await pool.query(`SELECT * FROM \`${table}\` WHERE id = ?`, [id]);
  if (!rows.length) throw new ApiError(404, 'NOT_FOUND', `${nimi} ei löytynyt (id ${id})`);
  return rows[0];
}

// Sarakenimet tulevat aina validate()-määrittelystä, eivät suoraan pyynnöstä
export async function insertRow(table, data) {
  const keys = Object.keys(data);
  const cols = keys.map((k) => `\`${k}\``).join(', ');
  const marks = keys.map(() => '?').join(', ');
  const [r] = await pool.query(`INSERT INTO \`${table}\` (${cols}) VALUES (${marks})`, keys.map((k) => data[k]));
  return r.insertId;
}

export async function updateRow(table, id, data) {
  const keys = Object.keys(data);
  if (!keys.length) throw new ApiError(400, 'VALIDATION_ERROR', 'Ei päivitettäviä kenttiä');
  const sets = keys.map((k) => `\`${k}\` = ?`).join(', ');
  await pool.query(`UPDATE \`${table}\` SET ${sets} WHERE id = ?`, [...keys.map((k) => data[k]), id]);
}
