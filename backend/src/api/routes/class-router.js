import express from 'express';
import {getClasses, getClass, postClass, putClass, deleteClass} from '../controllers/class-controller.js';
import {trainerOrAdmin} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/', getClasses);
router.get('/:id', getClass);
router.post('/', trainerOrAdmin, postClass);
router.put('/:id', trainerOrAdmin, putClass);
router.delete('/:id', trainerOrAdmin, deleteClass);

export default router;
