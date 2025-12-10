import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice, truncateText } from '../utils/helpers';
import '../styles/ProductCard.css';

const ProductCard = ({ product }) => {
  return (
    <div className="product-card">
      <div className="product-image">
        <img
          src={product.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}
          alt={product.name}
        />
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{truncateText(product.description, 80)}</p>
        <div className="product-footer">
          <span className="product-price">{formatPrice(product.price)}</span>
          <Link to={`/product/${product.id}`} className="btn btn-primary">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
