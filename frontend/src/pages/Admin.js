import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productAPI, categoryAPI, orderAPI } from '../api/apiService';
import Alert from '../components/Alert';
import Loading from '../components/Loading';
import { formatPrice, formatDate } from '../utils/helpers';
import '../styles/Admin.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  // Form states
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    category_id: '',
    image_url: ''
  });

  const [categoryForm, setCategoryForm] = useState({ name: '' });
  const [editingProductId, setEditingProductId] = useState(null);
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  // Fetch categories on component mount (needed for product form)
  useEffect(() => {
    if (user?.role !== 'admin') {
      setAlert({ type: 'error', message: 'You do not have admin access' });
      return;
    }
    
    // Always fetch categories for the product form dropdown
    fetchCategories();
  }, [user]);

  // Fetch tab-specific data when tab changes
  useEffect(() => {
    if (user?.role !== 'admin') return;

    if (activeTab === 'products') {
      fetchProducts();
    } else if (activeTab === 'categories') {
      fetchCategories();
    } else if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab, user]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getAllProducts({ limit: 100 });
      setProducts(response.data.products || []);
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to fetch products' });
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryAPI.getAllCategories();
      setCategories(response.data.categories || []);
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to fetch categories' });
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getAllOrders({ limit: 50 });
      setOrders(response.data.orders || []);
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to fetch orders' });
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProductId) {
        await productAPI.updateProduct(editingProductId, productForm);
        setAlert({ type: 'success', message: 'Product updated' });
      } else {
        await productAPI.createProduct(productForm);
        setAlert({ type: 'success', message: 'Product created' });
      }
      setProductForm({
        name: '',
        description: '',
        price: '',
        stock_quantity: '',
        category_id: '',
        image_url: ''
      });
      setEditingProductId(null);
      await fetchProducts();
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to save product' });
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await productAPI.deleteProduct(id);
        setAlert({ type: 'success', message: 'Product deleted' });
        await fetchProducts();
      } catch (error) {
        setAlert({ type: 'error', message: 'Failed to delete product' });
      }
    }
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategoryId) {
        await categoryAPI.updateCategory(editingCategoryId, categoryForm);
        setAlert({ type: 'success', message: 'Category updated' });
      } else {
        await categoryAPI.createCategory(categoryForm);
        setAlert({ type: 'success', message: 'Category created' });
      }
      setCategoryForm({ name: '' });
      setEditingCategoryId(null);
      await fetchCategories();
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to save category' });
    }
  };

  const handleDeleteCategory = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await categoryAPI.deleteCategory(id);
        setAlert({ type: 'success', message: 'Category deleted' });
        await fetchCategories();
      } catch (error) {
        setAlert({ type: 'error', message: 'Failed to delete category' });
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await orderAPI.updateOrderStatus(orderId, { status: newStatus });
      setAlert({ type: 'success', message: 'Order status updated' });
      await fetchOrders();
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to update order' });
    }
  };

  if (user?.role !== 'admin') {
    return <div className="admin-container">You do not have admin access</div>;
  }

  return (
    <div className="admin-container">
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        <button
          onClick={() => setActiveTab('products')}
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
        >
          Products
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
        >
          Categories
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
        >
          Orders
        </button>
      </div>

      {activeTab === 'products' && (
        <div className="admin-section">
          <h2>Manage Products</h2>

          <form onSubmit={handleProductSubmit} className="admin-form">
            <div className="form-row">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Price *</label>
                <input
                  type="number"
                  step="0.01"
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm({ ...productForm, price: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Stock Quantity *</label>
                <input
                  type="number"
                  value={productForm.stock_quantity}
                  onChange={(e) =>
                    setProductForm({ ...productForm, stock_quantity: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select
                  value={productForm.category_id}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category_id: e.target.value })
                  }
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={productForm.description}
                onChange={(e) =>
                  setProductForm({ ...productForm, description: e.target.value })
                }
              ></textarea>
            </div>

            <div className="form-group">
              <label>Image URL</label>
              <input
                type="text"
                value={productForm.image_url}
                onChange={(e) =>
                  setProductForm({ ...productForm, image_url: e.target.value })
                }
              />
            </div>

            <button type="submit" className="btn btn-primary">
              {editingProductId ? 'Update Product' : 'Add Product'}
            </button>
            {editingProductId && (
              <button
                type="button"
                onClick={() => {
                  setEditingProductId(null);
                  setProductForm({
                    name: '',
                    description: '',
                    price: '',
                    stock_quantity: '',
                    category_id: '',
                    image_url: ''
                  });
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            )}
          </form>

          {loading ? (
            <Loading />
          ) : (
            <div className="admin-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Category</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>{product.name}</td>
                      <td>{formatPrice(product.price)}</td>
                      <td>{product.stock_quantity}</td>
                      <td>{product.Category?.name}</td>
                      <td>
                        <button
                          onClick={() => {
                            setEditingProductId(product.id);
                            setProductForm({
                              name: product.name,
                              description: product.description,
                              price: product.price,
                              stock_quantity: product.stock_quantity,
                              category_id: product.category_id,
                              image_url: product.image_url
                            });
                          }}
                          className="btn btn-small btn-secondary"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="btn btn-small btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="admin-section">
          <h2>Manage Categories</h2>

          <form onSubmit={handleCategorySubmit} className="admin-form">
            <div className="form-group">
              <label>Category Name *</label>
              <input
                type="text"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ name: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary">
              {editingCategoryId ? 'Update Category' : 'Add Category'}
            </button>
            {editingCategoryId && (
              <button
                type="button"
                onClick={() => {
                  setEditingCategoryId(null);
                  setCategoryForm({ name: '' });
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            )}
          </form>

          {loading ? (
            <Loading />
          ) : (
            <div className="admin-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td>{category.id}</td>
                      <td>{category.name}</td>
                      <td>
                        <button
                          onClick={() => {
                            setEditingCategoryId(category.id);
                            setCategoryForm({ name: category.name });
                          }}
                          className="btn btn-small btn-secondary"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(category.id)}
                          className="btn btn-small btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="admin-section">
          <h2>Manage Orders</h2>

          {loading ? (
            <Loading />
          ) : (
            <div className="admin-table">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>User</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.User?.name}</td>
                      <td>{formatPrice(order.total_amount)}</td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrderStatus(order.id, e.target.value)
                          }
                          className="status-select"
                        >
                          <option value="pending">Pending</option>
                          <option value="shipping">Shipping</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>
                        <button
                          onClick={() => alert('View detailed order information')}
                          className="btn btn-small btn-secondary"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
