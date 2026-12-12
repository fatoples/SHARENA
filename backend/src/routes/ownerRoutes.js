const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('OWNER'));

router.get('/dashboard', ownerController.getOwnerDashboard);
router.get('/products', ownerController.getOwnerProducts);
router.get('/bookings', ownerController.getOwnerBookings);
router.get('/revenue', ownerController.getOwnerRevenue);
router.get('/reviews', ownerController.getOwnerReviews);

module.exports = router;
