import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../../config.js';
import {ApiError} from '../../utils/errors.js';
import {ok} from '../../utils/response.js';
import {validate} from '../../utils/validate.js';
import {toIso} from '../../utils/dates.js';
import {addUser, editUser, findUserByEmail, findUserById} from '../models/user-model.js';

const tee_token = (user) => jwt.sign({id: user.id, role: user.role}, config.jwtSecret, {expiresIn: config.jwtExpiresIn});

// Map frontend plan labels (MoveIT / MoveIT+ / MoveIT++) cleanly to DB ENUM ('Perus' / 'Plus' / 'VIP')
const PLAN_TO_DB = {
  MoveIT: 'Perus',
  'MoveIT+': 'Plus',
  'MoveIT++': 'VIP',
  Perus: 'Perus',
  Plus: 'Plus',
  VIP: 'VIP',
};

const formatAuthUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone || '',
  role: u.role,
  home_location_id: u.home_location_id || null,
  membership_plan: u.membership_plan || null,
  membership_status: u.membership_status || 'Aktiivinen',
  created_at: u.created_at ? toIso(u.created_at) : undefined,
});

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
  const password_hash = await bcrypt.hash(d.password, 10);
  const id = await addUser({name: d.name, email: d.email, password_hash, role: 'customer'});
  const created = await findUserById(id);
  const user = formatAuthUser(created);
  res.status(201).json(ok({token: tee_token(user), user}));
};

export const login = async (req, res) => {
  const d = validate(req.body, {
    email: {type: 'email', required: true},
    password: {type: 'string', required: true},
  });
  const rivi = await findUserByEmail(d.email);
  if (!rivi || !(await bcrypt.compare(d.password, rivi.password_hash))) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Sähköposti tai salasana on väärin');
  }
  const user = formatAuthUser(rivi);
  res.json(ok({token: tee_token(user), user}));
};

export const getMe = async (req, res) => {
  const u = await findUserById(req.user.id);
  if (!u) throw new ApiError(401, 'UNAUTHORIZED', 'Käyttäjää ei löydy');
  res.json(ok(formatAuthUser(u)));
};

export const updateMyProfile = async (req, res) => {
  const d = validate(
    req.body,
    {
      name: {type: 'string', required: true, max: 100},
      email: {type: 'email', required: true, max: 150},
      phone: {type: 'string', max: 40, nullable: true},
    },
    true,
  );
  if (d.email) {
    const existing = await findUserByEmail(d.email);
    if (existing && existing.id !== req.user.id) {
      throw new ApiError(409, 'EMAIL_IN_USE', 'Sähköposti on jo käytössä', [
        {field: 'email', issue: 'Sähköposti on jo käytössä'},
      ]);
    }
  }
  if (d.phone === '') {
    d.phone = null;
  }
  await editUser(req.user.id, d);
  const updated = await findUserById(req.user.id);
  res.json(ok(formatAuthUser(updated)));
};

export const updateMyPassword = async (req, res) => {
  const d = validate(req.body, {
    currentPassword: {type: 'string', required: true},
    newPassword: {type: 'string', required: true, min: 8, max: 72},
  });
  const u = await findUserById(req.user.id);
  if (!u) throw new ApiError(401, 'UNAUTHORIZED', 'Käyttäjää ei löydy');
  const matches = await bcrypt.compare(d.currentPassword, u.password_hash);
  if (!matches) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Nykyinen salasana on väärin', [
      {field: 'currentPassword', issue: 'Nykyinen salasana on väärin'},
    ]);
  }
  const password_hash = await bcrypt.hash(d.newPassword, 10);
  await editUser(req.user.id, {password_hash});
  res.json(ok({updated: true}));
};

export const updateMyMembership = async (req, res) => {
  const d = validate(req.body, {
    membership_plan: {
      type: 'enum',
      values: Object.keys(PLAN_TO_DB),
      nullable: true,
    },
  });
  const dbPlan = d.membership_plan ? PLAN_TO_DB[d.membership_plan] : null;
  await editUser(req.user.id, {
    membership_plan: dbPlan,
    membership_status: dbPlan ? 'Aktiivinen' : 'Päättynyt',
  });
  const updated = await findUserById(req.user.id);
  res.json(ok(formatAuthUser(updated)));
};
