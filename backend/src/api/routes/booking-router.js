import express from 'express';
import {postBooking, getMyBookings, getBooking, cancelBooking} from '../controllers/booking-controller.js';
import {authenticate} from '../../middlewares/authentication.js';

const router = express.Router();

router.use(authenticate); // kaikki varausreitit vaativat kirjautumisen

router.post('/', postBooking);
router.get('/my', getMyBookings); // ennen /:id-reittiä!
router.get('/:id', getBooking);
router.patch('/:id/cancel', cancelBooking);
router.delete('/:id', cancelBooking); // sama toiminto DELETE-metodilla

export default router;
