import express from 'express';
import {getTransit, getTransitByToken, searchTransitStops} from '../controllers/transit-controller.js';
import {staffOrAdmin} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/search', staffOrAdmin, searchTransitStops);
router.get('/by-token/:screenToken', getTransitByToken);
router.get('/:locationId', getTransit);

export default router;
