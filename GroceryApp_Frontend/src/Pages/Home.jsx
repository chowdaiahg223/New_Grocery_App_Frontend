

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FaSearch,
  FaShoppingCart,
  FaArrowRight,
  FaLeaf,
  FaTruck,
  FaShieldAlt,
  FaHeadset,
  FaStar,
  FaPlus,
  FaAppleAlt,
  FaCarrot,
  FaBreadSlice,
  FaCheese,
  FaFish,
  FaSeedling,
  FaCheckCircle
} from 'react-icons/fa';

import api from '../Services/Api';
import './Home.css';

const categoryIcons = [
  { icon: <FaAppleAlt />, color: 'cat-red' },
  { icon: <FaCarrot />, color: 'cat-orange' },
  { icon: <FaBreadSlice />, color: 'cat-brown' },
  { icon: <FaCheese />, color: 'cat-yellow' },
  { icon: <FaFish />, color: 'cat-blue' },
  { icon: <FaSeedling />, color: 'cat-green' }
];

const Home = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getValue = (obj, camel, pascal) =>
    obj?.[camel] ?? obj?.[pascal];

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          api.get('/Products'),
          api.get('/Categories')
        ]);

        const productData = productResponse.data;
        const categoryData = categoryResponse.data;

        const productList = Array.isArray(productData)
          ? productData
          : productData?.data || [];

        const categoryList = Array.isArray(categoryData)
          ? categoryData
          : categoryData?.data || [];

        setProducts(
          productList.filter(
            product => getValue(product, 'isActive', 'IsActive') !== false
          )
        );

        setCategories(
          categoryList.filter(
            category => getValue(category, 'isActive', 'IsActive') !== false
          )
        );
      } catch (err) {
        console.error('Homepage API error:', err);
        setError('Unable to load products. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();

    const query = search.trim();

    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/products');
    }
  };

  const handleAddToCart = async (product) => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null');

      if (!user?.userId) {
        alert('Please login before adding products to your cart.');
        navigate('/login');
        return;
      }

      const productId = getValue(product, 'productId', 'ProductId');

      await api.post('/Carts/items', {
        userId: Number(user.userId),
        productId: Number(productId),
        quantity: 1
      });

      alert('Product added to your cart successfully!');
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      console.error('Add to cart error:', err);
      alert(
        err.response?.data?.message ||
        'Unable to add product to cart. Please try again.'
      );
    }
  };

  const getProductPrice = (product) => {
    const discountPrice = getValue(product, 'discountPrice', 'DiscountPrice');
    const price = getValue(product, 'price', 'Price');

    return Number(discountPrice > 0 ? discountPrice : price || 0);
  };

  const getOriginalPrice = (product) =>
    Number(getValue(product, 'price', 'Price') || 0);

  const getDiscount = (product) => {
    const original = getOriginalPrice(product);
    const current = getProductPrice(product);

    if (original > current && original > 0) {
      return Math.round(((original - current) / original) * 100);
    }

    return 0;
  };

  const getImage = (product) =>
    getValue(product, 'imageUrl', 'ImageUrl');

  const getProductName = (product) =>
    getValue(product, 'productName', 'ProductName') || 'Fresh Product';

  const featuredProducts = products.slice(0, 8);

  return (
    <main className="home-page">

      {/* Hero Section */}
      <section className="home-hero">
        <div className="hero-container">
          <div className="hero-content">

            <span className="hero-tag">
              <FaLeaf /> FRESHNESS YOU CAN TRUST
            </span>

            <h1>
              Fresh groceries.
              <br />
              <span>Delivered to your door.</span>
            </h1>

            <p>
              Shop fresh fruits, vegetables, dairy products and daily
              essentials at great prices. Enjoy a simple and convenient
              grocery shopping experience.
            </p>

            <div className="hero-buttons">
              <Link to="/products" className="hero-primary-btn">
                Shop Now <FaArrowRight />
              </Link>

              <Link to="/categories" className="hero-secondary-btn">
                Explore Categories
              </Link>
            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <FaCheckCircle />
                <span>Fresh Products</span>
              </div>
              <div className="trust-item">
                <FaCheckCircle />
                <span>Easy Shopping</span>
              </div>
            </div>
          </div>

          <div className="hero-image-area">
            <div className="hero-image-circle">
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=900"
                alt="Fresh fruits and vegetables"
              />
            </div>

            <div className="hero-floating-card floating-card-one">
              <span className="floating-icon">🥬</span>
              <div>
                <strong>100% Fresh</strong>
                <small>Quality groceries</small>
              </div>
            </div>

            <div className="hero-floating-card floating-card-two">
              <FaTruck />
              <div>
                <strong>Fast Delivery</strong>
                <small>To your doorstep</small>
              </div>
            </div>

            <div className="hero-decoration hero-decoration-one"></div>
            <div className="hero-decoration hero-decoration-two"></div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="home-search-section">
        <form className="home-search-box" onSubmit={handleSearch}>
          <FaSearch className="home-search-icon" />

          <input
            type="text"
            placeholder="Search for fruits, vegetables, milk, snacks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit">Search</button>
        </form>
      </section>

      {/* Benefits */}
      <section className="home-benefits">
        <div className="benefit-item">
          <div className="benefit-icon green">
            <FaLeaf />
          </div>
          <div>
            <h3>Fresh Quality</h3>
            <p>Fresh grocery selection</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon orange">
            <FaTruck />
          </div>
          <div>
            <h3>Quick Delivery</h3>
            <p>Convenient doorstep delivery</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon blue">
            <FaShieldAlt />
          </div>
          <div>
            <h3>Secure Shopping</h3>
            <p>Safe account experience</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon purple">
            <FaHeadset />
          </div>
          <div>
            <h3>Customer Support</h3>
            <p>Here to help you</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="home-section">
        <div className="home-section-heading">
          <div>
            <span className="home-section-label">SHOP BY CATEGORY</span>
            <h2>Explore Our Categories</h2>
            <p>Find everything you need for your daily shopping.</p>
          </div>

          <Link to="/categories" className="home-view-all">
            View All <FaArrowRight />
          </Link>
        </div>

        <div className="home-category-grid">
          {categories.length > 0 ? (
            categories.slice(0, 6).map((category, index) => {
              const id = getValue(category, 'categoryId', 'CategoryId');
              const name = getValue(category, 'categoryName', 'CategoryName');

              const style = categoryIcons[index % categoryIcons.length];

              return (
                <Link
                  to={`/products?categoryId=${id}`}
                  className="home-category-card"
                  key={id}
                >
                  <div className={`category-icon ${style.color}`}>
                    {style.icon}
                  </div>
                  <h3>{name}</h3>
                  <span>Explore <FaArrowRight /></span>
                </Link>
              );
            })
          ) : (
            <div className="home-no-data">
              {loading ? 'Loading categories...' : 'No categories available.'}
            </div>
          )}
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="home-promo-banner">
        <div className="promo-banner-content">
          <span>YOUR DAILY GROCERY PARTNER</span>
          <h2>Make every meal a fresh experience!</h2>
          <p>
            Discover your everyday grocery essentials in one convenient place.
          </p>
          <Link to="/products" className="promo-banner-btn">
            Explore Products <FaArrowRight />
          </Link>
        </div>

        <div className="promo-banner-emoji">🥑 🥦 🍅</div>
      </section>

      {/* Featured Products */}
      <section className="home-section featured-section">
        <div className="home-section-heading">
          <div>
            <span className="home-section-label">FRESH PICKS FOR YOU</span>
            <h2>Featured Products</h2>
            <p>Discover some of our available grocery products.</p>
          </div>

          <Link to="/products" className="home-view-all">
            View All <FaArrowRight />
          </Link>
        </div>

        {error && <div className="home-error">{error}</div>}

        {loading ? (
          <div className="home-loading">
            <div className="home-spinner"></div>
            <p>Loading fresh products...</p>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="home-no-data">
            No products available right now.
          </div>
        ) : (
          <div className="home-product-grid">
            {featuredProducts.map((product) => {
              const id = getValue(product, 'productId', 'ProductId');
              const name = getProductName(product);
              const price = getProductPrice(product);
              const originalPrice = getOriginalPrice(product);
              const discount = getDiscount(product);
              const image = getImage(product);
              const stock = Number(
                getValue(product, 'stock', 'Stock') || 0
              );

              return (
                <div className="home-product-card" key={id}>
                  <div className="home-product-image">
                    {discount > 0 && (
                      <span className="product-discount">
                        {discount}% OFF
                      </span>
                    )}

                    <Link to={`/products`}>
                      <img
                        src={
                          image ||
                          'https://placehold.co/400x300?text=Fresh+Product'
                        }
                        alt={name}
                        onError={(e) => {
                          e.currentTarget.src =
                            'https://placehold.co/400x300?text=Fresh+Product';
                        }}
                      />
                    </Link>

                    <button
                      className="product-add-btn"
                      title="Add to cart"
                      disabled={stock <= 0}
                      onClick={() => handleAddToCart(product)}
                    >
                      <FaPlus />
                    </button>
                  </div>

                  <div className="home-product-info">
                    <span className="product-category-text">
                      {getValue(
                        product,
                        'categoryName',
                        'CategoryName'
                      ) || 'Grocery'}
                    </span>

                    <h3>{name}</h3>

                    <div className="product-rating">
                      <FaStar />
                      <FaStar />
                      <FaStar />
                      <FaStar />
                      <FaStar />
                      <span>Fresh pick</span>
                    </div>

                    <div className="product-price-row">
                      <div>
                        <strong>₹{price.toFixed(2)}</strong>
                        {originalPrice > price && (
                          <del>₹{originalPrice.toFixed(2)}</del>
                        )}
                      </div>

                      <span className={stock > 0 ? 'in-stock' : 'out-stock'}>
                        {stock > 0 ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="home-products-bottom">
          <Link to="/products" className="all-products-btn">
            Explore All Products <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* Why FreshCart */}
      <section className="home-why-section">
        <div className="why-heading">
          <span className="home-section-label">WHY FRESHCART?</span>
          <h2>A better way to shop groceries</h2>
          <p>
            We make your everyday grocery shopping simple and convenient.
          </p>
        </div>

        <div className="why-grid">
          <div className="why-card">
            <div className="why-icon">🌱</div>
            <h3>Fresh Selection</h3>
            <p>Explore a wide selection of everyday grocery essentials.</p>
          </div>

          <div className="why-card">
            <div className="why-icon">🛒</div>
            <h3>Easy Shopping</h3>
            <p>Browse products, manage your cart and place orders easily.</p>
          </div>

          <div className="why-card">
            <div className="why-icon">🚚</div>
            <h3>Convenient Delivery</h3>
            <p>Choose your delivery address during checkout.</p>
          </div>

          <div className="why-card">
            <div className="why-icon">💚</div>
            <h3>Customer First</h3>
            <p>Enjoy a smooth and simple grocery shopping experience.</p>
          </div>
        </div>
      </section>

    </main>
  );
};

export default Home;