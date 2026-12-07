import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../../config.js';
import {ApiError} from '../../utils/errors.js';
import {ok} from '../../utils/response.js';
import {validate} from '../../utils/validate.js';
import {toIso} from '../../utils/dates.js';
import {addUser, findUserByEmail, findUserById} from '../models/user-model.js';

const tee_token = (user) => jwt.sign({id: user.id, role: user.role}, config.jwtSecret, {expiresIn: config.jwtExpiresIn});

export const register = async (req, res) => {
  const d = validate(req.body, {
    name: {type: 'string', required: true, max: 100},
    email: {type: 'email', required: true, max: 150},
    password: {type: 'string', required: true, min: 8, max: 72},
  });
  if (await findUserByEmail(d.email)) {
    throw new ApiError(409, 'EMAIL_IN_USE', 'Sähköposti on jo käytössä', [
      {field: 'email', issue: 'Sähköposti on jo käytössä'},
    ]);
  }
  // Salasanaa ei koskaan tallenneta sellaisenaan, vaan sen tiiviste (hash)
  const password_hash = await bcrypt.hash(d.password, 10);
  const id = await addUser({name: d.name, email: d.email, password_hash, role: 'customer'});
  const user = {id, name: d.name, email: d.email, role: 'customer'};
  res.status(201).json(ok({token: tee_token(user), user}));
};

export const login = async (req, res) => {
  const d = validate(req.body, {
    email: {type: 'email', required: true},
    password: {type: 'string', required: true},
  });
  const rivi = await findUserByEmail(d.email);
  // Sama virheviesti, oli sitten sähköposti tai salasana väärin
  if (!rivi || !(await bcrypt.compare(d.password, rivi.password_hash))) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Sähköposti tai salasana on väärin');
  }
  const user = {id: rivi.id, name: rivi.name, email: rivi.email, role: rivi.role};
  res.json(ok({token: tee_token(user), user}));
};

export const getMe = async (req, res) => {
  const u = await findUserById(req.user.id);
  if (!u) throw new ApiError(401, 'UNAUTHORIZED', 'Käyttäjää ei löydy');
  res.json(ok({id: u.id, name: u.name, email: u.email, role: u.role, created_at: toIso(u.created_at)}));
};
