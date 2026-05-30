import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Products.css';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [ordering, setOrdering] = useState(null);

  const token = localStorage.getItem('token');

  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/products', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(res.data.content);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOrder = async (productId) => {
    const quantity = prompt('Enter quantity:');
    const address = prompt('Enter shipping address:');
    if (!quantity || !address) return;

    setOrdering(productId);
    try {
      await axios.post(
        `http://localhost:8080/api/orders?productId=${productId}&quantity=${quantity}&shippingAddress=${encodeURIComponent(address)}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Order placed successfully!');
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setOrdering(null);
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading">Loading products...</div>;

  return (
    <div className="products-container">
      <div className="products-header">
        <h2>🛍️ Products</h2>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>
      <div className="products-grid">
        {filtered.length === 0 ? (
          <p className="no-products">No products found</p>
        ) : (
          filtered.map(product => (
            <div key={product.id} className="product-card">
              <div className="product-category">{product.category}</div>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <div className="product-footer">
                <span className="product-price">₹{product.price}</span>
                <span className="product-stock">Stock: {product.stockQuantity}</span>
              </div>
              <button
                onClick={() => handleOrder(product.id)}
                disabled={product.stockQuantity === 0 || ordering === product.id}
                className="order-btn"
              >
                {ordering === product.id ? 'Placing...' : product.stockQuantity === 0 ? 'Out of Stock' : 'Order Now'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Products;