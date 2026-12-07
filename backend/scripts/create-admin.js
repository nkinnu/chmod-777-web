// Luo (tai päivittää) ylläpitäjän:  npm run create-admin -- email salasana "Nimi"
import bcrypt from 'bcryptjs';
import pool from '../src/utils/database.js';

const [email, password, name = 'Admin'] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Käyttö: npm run create-admin -- sähköposti salasana(väh. 8 merkkiä) "Nimi"');
  process.exit(1);
}
const hash = await bcrypt.hash(password, 10);
await pool.query(
  `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')
   ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin'`,
  [name, email.toLowerCase(), hash],
);
console.log(`Ylläpitäjä valmis: ${email}`);
await pool.end();
