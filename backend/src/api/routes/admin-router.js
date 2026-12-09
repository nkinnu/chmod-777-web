import express from 'express';
import {getQueue, changeStatus} from '../controllers/booking-controller.js';
import {staffOrAdmin} from '../../middlewares/authentication.js';

const router = express.Router();

router.use(staffOrAdmin);

router.get('/bookings', getQueue);
router.patch('/bookings/:id/status', changeStatus);

export default router;
