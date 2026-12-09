import express from 'express';
import {getProducts, getProduct, postProduct, putProduct, deleteProduct} from '../controllers/product-controller.js';
import {adminOnly, staffOrAdmin} from '../../middlewares/authentication.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', adminOnly, postProduct);
router.put('/:id', staffOrAdmin, putProduct);
router.delete('/:id', adminOnly, deleteProduct);

export default router;
