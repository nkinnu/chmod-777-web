import {ok} from '../../utils/response.js';
import {toIso} from '../../utils/dates.js';
import {listUsers} from '../models/user-model.js';

export const getUsers = async (req, res) => {
  const users = await listUsers();
  res.json(ok(users.map((u) => ({...u, created_at: toIso(u.created_at)}))));
};
