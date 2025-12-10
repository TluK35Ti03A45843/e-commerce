const { Cart, Product } = require('../models');

const addToCart = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    const user_id = req.user.id;

    if (!product_id || !quantity) {
      return res.status(400).json({ message: 'Product ID and quantity are required' });
    }

    // Check if product exists and has stock
    const product = await Product.findByPk(product_id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.stock_quantity < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    // Check if item already in cart
    let cartItem = await Cart.findOne({
      where: { user_id, product_id }
    });

    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = await Cart.create({
        user_id,
        product_id,
        quantity
      });
    }

    return res.status(200).json({
      message: 'Product added to cart',
      cartItem
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getCart = async (req, res) => {
  try {
    const user_id = req.user.id;

    const cartItems = await Cart.findAll({
      where: { user_id },
      include: [{ model: Product, attributes: ['id', 'name', 'price', 'image_url'] }]
    });

    const totalPrice = cartItems.reduce((total, item) => {
      return total + (item.Product.price * item.quantity);
    }, 0);

    return res.status(200).json({
      cartItems,
      totalPrice
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const user_id = req.user.id;

    const cartItem = await Cart.findOne({
      where: { id, user_id }
    });

    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    if (quantity <= 0) {
      await cartItem.destroy();
      return res.status(200).json({ message: 'Item removed from cart' });
    }

    await cartItem.update({ quantity });

    return res.status(200).json({
      message: 'Cart item updated',
      cartItem
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const cartItem = await Cart.findOne({
      where: { id, user_id }
    });

    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    await cartItem.destroy();

    return res.status(200).json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const clearCart = async (req, res) => {
  try {
    const user_id = req.user.id;

    await Cart.destroy({
      where: { user_id }
    });

    return res.status(200).json({ message: 'Cart cleared' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart
};
