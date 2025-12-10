import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../api/apiService';
import Loading from '../components/Loading';
import { formatPrice, formatDate } from '../utils/helpers';
import '../styles/Orders.css';

const Orders = () => {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getUserOrders();
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <div className="orders-container">Please login to view your orders</div>;
  }

  if (loading) return <Loading />;

  return (
    <div className="orders-container">
      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <div className="no-orders">
          <p>You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div className="order-info">
                  <h3>Order #{order.id}</h3>
                  <p className="order-date">{formatDate(order.createdAt)}</p>
                </div>
                <div className="order-status">
                  <span className={`status-badge status-${order.status}`}>
                    {order.status.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="order-details">
                <div className="detail-item">
                  <span className="label">Total Amount:</span>
                  <span className="value">{formatPrice(order.total_amount)}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Items:</span>
                  <span className="value">
                    {order.OrderItems?.length || 0} item(s)
                  </span>
                </div>
              </div>

              <button
                onClick={() =>
                  setExpandedOrder(expandedOrder === order.id ? null : order.id)
                }
                className="btn btn-secondary expand-btn"
              >
                {expandedOrder === order.id ? '▼ Hide Items' : '▶ Show Items'}
              </button>

              {expandedOrder === order.id && (
                <div className="order-items">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.OrderItems?.map((item) => (
                        <tr key={item.id}>
                          <td>{item.Product?.name || 'Unknown'}</td>
                          <td>{item.quantity}</td>
                          <td>{formatPrice(item.price_at_purchase)}</td>
                          <td>
                            {formatPrice(item.price_at_purchase * item.quantity)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
