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
router.get('/categories', adminController.getAdminCategories);
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);
router.get('/reviews', adminController.getAdminReviews);
router.delete('/reviews/:id', adminController.deleteReview);
router.get('/logs', adminController.getAdminLogs);
router.get('/analytics', adminController.getAdminAnalytics);
router.get('/analytics/export', adminController.exportAdminAnalytics);

module.exports = router;
