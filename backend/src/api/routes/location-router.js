import express from 'express';
import {
  getLocations,
  getLocation,
  postLocation,
  putLocation,
  deleteLocation,
  postRoom,
  patchRoom,
  deleteRoom,
} from '../controllers/location-controller.js';
import {adminOnly, optionalAuth, staffOrAdmin} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/', optionalAuth, getLocations);
router.get('/:id', optionalAuth, getLocation);
router.post('/', adminOnly, postLocation);
router.put('/:id', staffOrAdmin, putLocation);
router.delete('/:id', adminOnly, deleteLocation);

router.post('/:id/rooms', adminOnly, postRoom);
router.patch('/:id/rooms/:roomId', adminOnly, patchRoom);
router.delete('/:id/rooms/:roomId', adminOnly, deleteRoom);

export default router;
