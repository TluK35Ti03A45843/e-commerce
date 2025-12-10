const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

router.post('/', authenticateToken, orderController.createOrder);
router.get('/user/history', authenticateToken, orderController.getUserOrders);
router.get('/user/:id', authenticateToken, orderController.getOrderById);

router.get('/', authenticateToken, authorizeRole(['admin']), orderController.getAllOrders);
router.put('/:id/status', authenticateToken, authorizeRole(['admin']), orderController.updateOrderStatus);

module.exports = router;
