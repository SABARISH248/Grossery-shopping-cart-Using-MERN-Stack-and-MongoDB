import React from 'react';
import { ShoppingCart, Plus } from 'lucide-react';

const ProductCard = ({ product, addToCart }) => {
  return (
    <div className="product-card">
      <div className="product-image-container">
        <img src={product.image} alt={product.name} className="product-image" />
      </div>
      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-price">${product.price.toFixed(2)}</div>
        <button className="add-btn" onClick={() => addToCart(product)}>
          <Plus size={20} />
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
