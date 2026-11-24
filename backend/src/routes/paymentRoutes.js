const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/simulate', paymentController.simulatePayment);
router.get('/history', paymentController.getPaymentHistory);

module.exports = router;
