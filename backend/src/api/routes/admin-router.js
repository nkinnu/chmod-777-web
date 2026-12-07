import express from 'express';
import {getQueue, changeStatus} from '../controllers/booking-controller.js';
import {adminOnly} from '../../middlewares/authentication.js';

const router = express.Router();

router.use(adminOnly);

router.get('/bookings', getQueue);
router.patch('/bookings/:id/status', changeStatus);

export default router;
