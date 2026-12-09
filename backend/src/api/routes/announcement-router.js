import express from 'express';
import {
  getAnnouncements,
  postAnnouncement,
  putAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcement-controller.js';
import {optionalAuth, staffOrAdmin} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/', optionalAuth, getAnnouncements);
router.post('/', staffOrAdmin, postAnnouncement);
router.put('/:id', staffOrAdmin, putAnnouncement);
router.delete('/:id', staffOrAdmin, deleteAnnouncement);

export default router;
