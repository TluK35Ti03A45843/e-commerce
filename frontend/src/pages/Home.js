import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import { productAPI } from '../api/apiService';
import '../styles/Home.css';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getAllProducts({ limit: 6, page: 1 });
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-container">
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to E-Commerce Store</h1>
          <p>Discover amazing products at great prices</p>
          <Link to="/products" className="btn btn-primary btn-large">
            Shop Now
          </Link>
        </div>
      </section>

      <section className="featured-products">
        <h2>Featured Products</h2>
        {loading ? (
          <Loading />
        ) : (
          <>
            {products.length === 0 ? (
              <div className="no-products">
                <p>No products available at the moment</p>
              </div>
            ) : (
              <div className="products-grid">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
            <div className="view-all">
              <Link to="/products" className="btn btn-secondary">
                View All Products
              </Link>
            </div>
          </>
        )}
      </section>

      <section className="features">
        <div className="feature-item">
          <h3>🚚 Free Shipping</h3>
          <p>On orders over $50</p>
        </div>
        <div className="feature-item">
          <h3>✓ Secure Payment</h3>
          <p>Safe and encrypted transactions</p>
        </div>
        <div className="feature-item">
          <h3>↩ Easy Returns</h3>
          <p>30-day return policy</p>
        </div>
        <div className="feature-item">
          <h3>📞 Support 24/7</h3>
          <p>Dedicated customer service</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
