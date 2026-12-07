import express from 'express';
import {getTransit} from '../controllers/transit-controller.js';

const router = express.Router();

router.get('/:locationId', getTransit);

export default router;
