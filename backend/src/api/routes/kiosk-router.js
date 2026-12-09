import express from 'express';
import {getKiosk, getKioskByToken} from '../controllers/kiosk-controller.js';

const router = express.Router();

router.get('/by-token/:screenToken', getKioskByToken);
router.get('/:locationId', getKiosk);

export default router;
