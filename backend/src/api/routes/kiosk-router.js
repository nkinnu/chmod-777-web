import express from 'express';
import {getKiosk} from '../controllers/kiosk-controller.js';

const router = express.Router();

router.get('/:locationId', getKiosk);

export default router;
