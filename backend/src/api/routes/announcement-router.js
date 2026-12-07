import express from 'express';
import {
  getAnnouncements,
  postAnnouncement,
  putAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcement-controller.js';
import {adminOnly, optionalAuth} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/', optionalAuth, getAnnouncements);
router.post('/', adminOnly, postAnnouncement);
router.put('/:id', adminOnly, putAnnouncement);
router.delete('/:id', adminOnly, deleteAnnouncement);

export default router;
