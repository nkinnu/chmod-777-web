import express from 'express';
import {getClasses, getClass, postClass, putClass, deleteClass} from '../controllers/class-controller.js';
import {adminOnly} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/', getClasses);
router.get('/:id', getClass);
router.post('/', adminOnly, postClass);
router.put('/:id', adminOnly, putClass);
router.delete('/:id', adminOnly, deleteClass);

export default router;
