import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import { formatPrice } from '../utils/helpers';
import '../styles/Cart.css';

const Cart = () => {
  const { cartItems, loading, totalPrice, fetchCart, updateCartItem, removeFromCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="cart-container">
        <div className="not-authenticated">
          <p>Please <Link to="/login">login</Link> to view your cart.</p>
        </div>
      </div>
    );
  }

  if (loading) return <Loading />;

  return (
    <div className="cart-container">
      <h1>Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is empty</p>
          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-items">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link to={`/product/${item.product_id}`} className="product-link">
                        {item.Product.name}
                      </Link>
                    </td>
                    <td>{formatPrice(item.Product.price)}</td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateCartItem(item.id, parseInt(e.target.value))
                        }
                        className="quantity-input"
                      />
                    </td>
                    <td>
                      {formatPrice(item.Product.price * item.quantity)}
                    </td>
                    <td>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="btn btn-danger"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cart-summary">
            <div className="summary-item">
              <span>Subtotal:</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <div className="summary-item">
              <span>Tax (10%):</span>
              <span>{formatPrice(totalPrice * 0.1)}</span>
            </div>
            <div className="summary-item total">
              <span>Total:</span>
              <span>{formatPrice(totalPrice * 1.1)}</span>
            </div>

            <div className="cart-actions">
              <Link to="/products" className="btn btn-secondary">
                Continue Shopping
              </Link>
              <button
                onClick={() => navigate('/checkout')}
                className="btn btn-primary"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
