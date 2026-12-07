import express from 'express';
import {getLocations, getLocation, postLocation, putLocation, deleteLocation} from '../controllers/location-controller.js';
import {adminOnly, optionalAuth} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/', optionalAuth, getLocations);
router.get('/:id', optionalAuth, getLocation);
router.post('/', adminOnly, postLocation);
router.put('/:id', adminOnly, putLocation);
router.delete('/:id', adminOnly, deleteLocation);

export default router;
