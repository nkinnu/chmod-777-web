// Kokoaa kaikki reitit yhteen. app.js liittää tämän polkuun /api/v1.
import express from 'express';
import {ok} from '../utils/response.js';
import authRouter from './routes/auth-router.js';
import userRouter from './routes/user-router.js';
import locationRouter from './routes/location-router.js';
import classRouter from './routes/class-router.js';
import productRouter from './routes/product-router.js';
import bookingRouter from './routes/booking-router.js';
import adminRouter from './routes/admin-router.js';
import announcementRouter from './routes/announcement-router.js';
import kioskRouter from './routes/kiosk-router.js';
import transitRouter from './routes/transit-router.js';

const router = express.Router();

router.get('/health', (req, res) => res.json(ok({status: 'ok'})));

router.use('/auth', authRouter);
router.use('/users', userRouter);
router.use('/locations', locationRouter);
router.use('/classes', classRouter);
router.use('/products', productRouter);
router.use('/bookings', bookingRouter);
router.use('/admin', adminRouter);
router.use('/announcements', announcementRouter);
router.use('/kiosk', kioskRouter);
router.use('/transit', transitRouter);

export default router;
