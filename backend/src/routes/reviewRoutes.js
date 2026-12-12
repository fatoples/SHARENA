const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

router.get('/my', authenticate, reviewController.getMyReviews);
router.post('/', authenticate, reviewController.createReview);

module.exports = router;
