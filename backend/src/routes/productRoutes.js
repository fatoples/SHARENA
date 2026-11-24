const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, productController.getProducts);
router.get('/:id', optionalAuth, productController.getProductById);
router.get('/:id/reviews', reviewController.getProductReviews);
router.post('/', authenticate, authorize('OWNER', 'ADMIN'), productController.createProduct);
router.put('/:id', authenticate, authorize('OWNER', 'ADMIN'), productController.updateProduct);
router.delete('/:id', authenticate, authorize('OWNER', 'ADMIN'), productController.deleteProduct);

module.exports = router;
