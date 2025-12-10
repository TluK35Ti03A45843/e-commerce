import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI } from '../api/apiService';
import { useCart } from '../context/CartContext';
import Alert from '../components/Alert';
import Loading from '../components/Loading';
import { formatPrice } from '../utils/helpers';
import '../styles/ProductDetails.css';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProductById(id);
      setProduct(response.data.product);
    } catch (error) {
      console.error('Failed to fetch product:', error);
      setAlert({ type: 'error', message: 'Product not found' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    const result = await addToCart(product.id, quantity);
    if (result.success) {
      setAlert({ type: 'success', message: 'Added to cart!' });
      setTimeout(() => navigate('/cart'), 1500);
    } else {
      setAlert({ type: 'error', message: result.error });
    }
  };

  if (loading) return <Loading />;
  if (!product) return <div className="error-message">Product not found</div>;

  return (
    <div className="product-details-container">
      <button onClick={() => navigate('/products')} className="btn btn-secondary back-btn">
        ← Back to Products
      </button>

      <div className="product-details">
        <div className="product-image-section">
          <img
            src={product.image_url || 'https://via.placeholder.com/400x400?text=No+Image'}
            alt={product.name}
            className="product-image"
          />
        </div>

        <div className="product-info-section">
          <h1>{product.name}</h1>
          <p className="category">
            Category: <span>{product.Category?.name || 'N/A'}</span>
          </p>

          <p className="description">{product.description}</p>

          <div className="product-meta">
            <span className="stock">
              {product.stock_quantity > 0 ? (
                <span className="in-stock">✓ In Stock ({product.stock_quantity})</span>
              ) : (
                <span className="out-of-stock">Out of Stock</span>
              )}
            </span>
          </div>

          <div className="purchase-section">
            <span className="price">{formatPrice(product.price)}</span>

            {product.stock_quantity > 0 && (
              <>
                <div className="quantity-selector">
                  <label htmlFor="quantity">Quantity:</label>
                  <input
                    type="number"
                    id="quantity"
                    min="1"
                    max={product.stock_quantity}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                  />
                </div>

                <button onClick={handleAddToCart} className="btn btn-primary add-to-cart-btn">
                  Add to Cart
                </button>
              </>
            )}
          </div>
        </div>
      </div>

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

export default ProductDetails;
