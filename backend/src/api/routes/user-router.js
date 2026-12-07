import express from 'express';
import {getUsers} from '../controllers/user-controller.js';
import {adminOnly} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/', adminOnly, getUsers);

export default router;
