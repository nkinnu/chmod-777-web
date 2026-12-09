import bcrypt from 'bcryptjs';
import {ApiError} from '../../utils/errors.js';
import {ok} from '../../utils/response.js';
import {toIso} from '../../utils/dates.js';
import {validate} from '../../utils/validate.js';
import {
  addUser,
  editUser,
  findUserByEmail,
  findUserById,
  findUserOrFail,
  listUsers,
  removeUser,
} from '../models/user-model.js';

const ROLES = ['customer', 'ohjaaja', 'frontdesk', 'admin'];
const SHIFTS = ['Paikalla', 'Vuorossa', 'Vapaalla'];
const PLANS = ['Perus', 'Plus', 'VIP'];
const MEMBERSHIP_STATUSES = ['Aktiivinen', 'Tauolla', 'Päättynyt'];

const mapUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone || '',
  role: u.role,
  home_location_id: u.home_location_id || null,
  shift_status: u.shift_status || 'Paikalla',
  membership_plan: u.membership_plan || null,
  membership_status: u.membership_status || 'Aktiivinen',
  created_at: toIso(u.created_at),
});

export const getUsers = async (req, res) => {
  const users = await listUsers();
  res.json(ok(users.map(mapUser)));
};

export const postUser = async (req, res) => {
  const d = validate(req.body, {
    name: {type: 'string', required: true, max: 100},
    email: {type: 'email', required: true, max: 150},
    phone: {type: 'string', max: 40, default: ''},
    password: {type: 'string', min: 8, max: 72, default: 'Salasana123'},
    role: {type: 'enum', values: ROLES, default: 'customer'},
    home_location_id: {type: 'int', min: 1, nullable: true},
    shift_status: {type: 'enum', values: SHIFTS, default: 'Paikalla'},
    membership_plan: {type: 'enum', values: PLANS, nullable: true},
    membership_status: {type: 'enum', values: MEMBERSHIP_STATUSES, default: 'Aktiivinen'},
  });

  // Frontdesk voi rekisteröidä vain asiakkaita, Admin voi luoda minkä tahansa roolin
  if (req.user.role !== 'admin' && d.role !== 'customer') {
    throw new ApiError(403, 'FORBIDDEN', 'Vain ylläpito voi lisätä henkilöstötilejä');
  }

  if (await findUserByEmail(d.email)) {
    throw new ApiError(409, 'EMAIL_IN_USE', 'Sähköposti on jo käytössä');
  }

  const password_hash = await bcrypt.hash(d.password, 10);
  const {password: _pw, ...userFields} = d;
  void _pw;
  const id = await addUser({...userFields, password_hash});
  res.status(201).json(ok(mapUser(await findUserById(id))));
};

export const patchUser = async (req, res) => {
  const id = Number(req.params.id);
  await findUserOrFail(id);
  const d = validate(
    req.body,
    {
      name: {type: 'string', max: 100},
      phone: {type: 'string', max: 40},
      role: {type: 'enum', values: ROLES},
      home_location_id: {type: 'int', min: 1, nullable: true},
      shift_status: {type: 'enum', values: SHIFTS},
      membership_plan: {type: 'enum', values: PLANS, nullable: true},
      membership_status: {type: 'enum', values: MEMBERSHIP_STATUSES},
    },
    true,
  );
  await editUser(id, d);
  res.json(ok(mapUser(await findUserById(id))));
};

export const deleteUser = async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) {
    throw new ApiError(409, 'INVALID_STATE', 'Et voi poistaa omaa tiliäsi');
  }
  await findUserOrFail(id);
  await removeUser(id);
  res.status(204).end();
};
