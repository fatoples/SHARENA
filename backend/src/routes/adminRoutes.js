const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/dashboard', adminController.getAdminDashboard);
router.get('/users', adminController.getAdminUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.get('/products', adminController.getAdminProducts);
router.patch('/products/:id/status', adminController.updateProductStatus);
router.get('/bookings', adminController.getAdminBookings);
router.get('/disputes', adminController.getAdminDisputes);
router.patch('/disputes/:id', adminController.resolveDispute);

module.exports = router;
