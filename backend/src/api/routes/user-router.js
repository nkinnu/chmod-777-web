import express from 'express';
import {getUsers, postUser, patchUser, deleteUser} from '../controllers/user-controller.js';
import {adminOnly, staffOrAdmin} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/', staffOrAdmin, getUsers);
router.post('/', staffOrAdmin, postUser);
router.patch('/:id', adminOnly, patchUser);
router.delete('/:id', adminOnly, deleteUser);

export default router;
