const { Order, OrderItem, Cart, Product, User } = require('../models');
const sequelize = require('../config/database');

const createOrder = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const user_id = req.user.id;
    const { shippingAddress } = req.body;

    // Get cart items
    const cartItems = await Cart.findAll({
      where: { user_id },
      include: [{ model: Product }],
      transaction
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Calculate total amount
    let totalAmount = 0;
    cartItems.forEach(item => {
      totalAmount += item.Product.price * item.quantity;
    });

    // Create order
    const order = await Order.create(
      {
        user_id,
        total_amount: totalAmount,
        status: 'pending'
      },
      { transaction }
    );

    // Create order items
    for (const cartItem of cartItems) {
      await OrderItem.create(
        {
          order_id: order.id,
          product_id: cartItem.product_id,
          quantity: cartItem.quantity,
          price_at_purchase: cartItem.Product.price
        },
        { transaction }
      );

      // Update product stock
      await Product.update(
        { stock_quantity: sequelize.literal(`stock_quantity - ${cartItem.quantity}`) },
        { where: { id: cartItem.product_id }, transaction }
      );
    }

    // Clear cart
    await Cart.destroy({ where: { user_id }, transaction });

    await transaction.commit();

    return res.status(201).json({
      message: 'Order created successfully',
      order: {
        id: order.id,
        user_id: order.user_id,
        total_amount: order.total_amount,
        status: order.status,
        createdAt: order.createdAt
      }
    });
  } catch (error) {
    await transaction.rollback();
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const user_id = req.user.id;

    const orders = await Order.findAll({
      where: { user_id },
      include: [
        {
          model: OrderItem,
          include: [{ model: Product, attributes: ['id', 'name', 'price', 'image_url'] }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({ orders });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const order = await Order.findOne({
      where: { id, user_id },
      include: [
        {
          model: OrderItem,
          include: [{ model: Product, attributes: ['id', 'name', 'price', 'image_url'] }]
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.status(200).json({ order });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'shipping', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await order.update({ status });

    return res.status(200).json({
      message: 'Order status updated',
      order
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};
    if (status) {
      whereClause.status = status;
    }

    const { count, rows } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        { model: User, attributes: ['id', 'name', 'email'] },
        {
          model: OrderItem,
          include: [{ model: Product, attributes: ['id', 'name', 'price'] }]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({
      orders: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders
};
