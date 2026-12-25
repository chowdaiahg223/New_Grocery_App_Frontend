
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaShoppingBag,
  FaBoxOpen,
  FaShoppingCart,
  FaRupeeSign,
  FaArrowRight,
  FaTruck,
  FaCheckCircle,
  FaClock,
  FaLeaf,
  FaStore,
  FaUser,
  FaExclamationCircle
} from 'react-icons/fa';

import api from '../Services/Api';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const loggedInUser = JSON.parse(
          localStorage.getItem('user') || 'null'
        );

        if (!loggedInUser?.userId) {
          navigate('/login');
          return;
        }

        setUser(loggedInUser);

        const userId = loggedInUser.userId;

        const [ordersResponse, cartResponse, productsResponse] =
          await Promise.allSettled([
            api.get(`/Orders/user/${userId}`),
            api.get(`/Carts/${userId}`),
            api.get('/Products')
          ]);

        if (ordersResponse.status === 'fulfilled') {
          const data = ordersResponse.value.data;
          setOrders(Array.isArray(data) ? data : data?.data || []);
        }

        if (cartResponse.status === 'fulfilled') {
          const data = cartResponse.value.data;
          const items = data?.items ?? data?.Items ?? [];
          setCartCount(
            items.reduce(
              (total, item) => total + Number(item.quantity ?? item.Quantity ?? 0),
              0
            )
          );
        }

        if (productsResponse.status === 'fulfilled') {
          const data = productsResponse.value.data;
          const products = Array.isArray(data) ? data : data?.data || [];
          setProductCount(products.length);
        }
      } catch (err) {
        console.error('Dashboard error:', err);
        setError('Unable to load dashboard information.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const getValue = (obj, camel, pascal) =>
    obj?.[camel] ?? obj?.[pascal];

  const totalSpent = orders
    .filter(order =>
      !String(getValue(order, 'orderStatus', 'OrderStatus') || '')
        .toLowerCase()
        .includes('cancel')
    )
    .reduce(
      (total, order) =>
        total + Number(getValue(order, 'totalAmount', 'TotalAmount') || 0),
      0
    );

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusClass = (status) => {
    const value = String(status || '').toLowerCase();

    if (value.includes('deliver')) return 'delivered';
    if (value.includes('cancel')) return 'cancelled';
    if (value.includes('process') || value.includes('ship')) return 'processing';

    return 'pending';
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-spinner"></div>
        <p>Preparing your FreshCart dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">

        {/* Welcome Section */}
        <section className="dashboard-welcome">
          <div className="welcome-content">
            <span className="welcome-label">
              <FaLeaf /> FRESHCART CUSTOMER DASHBOARD
            </span>

            <h1>
              Welcome back, {user?.fullName || 'Customer'}!
            </h1>

            <p>
              Everything you need for fresh and easy grocery shopping
              is right here.
            </p>

            <Link to="/products" className="welcome-shop-btn">
              Start Shopping <FaArrowRight />
            </Link>
          </div>

          <div className="welcome-illustration">
            <div className="welcome-circle">
              <FaShoppingBag />
            </div>
            <span className="floating-leaf leaf-one">🌿</span>
            <span className="floating-leaf leaf-two">🥑</span>
            <span className="floating-leaf leaf-three">🍊</span>
          </div>
        </section>

        {error && (
          <div className="dashboard-error">
            <FaExclamationCircle /> {error}
          </div>
        )}

        {/* Summary Cards */}
        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <div className="stat-icon purple">
              <FaShoppingBag />
            </div>
            <div>
              <p>Total Orders</p>
              <h2>{orders.length}</h2>
              <span>All your orders</span>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon green">
              <FaBoxOpen />
            </div>
            <div>
              <p>Available Products</p>
              <h2>{productCount}</h2>
              <span>Explore fresh products</span>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon orange">
              <FaShoppingCart />
            </div>
            <div>
              <p>Cart Items</p>
              <h2>{cartCount}</h2>
              <span>Items in your cart</span>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon blue">
              <FaRupeeSign />
            </div>
            <div>
              <p>Total Order Value</p>
              <h2>₹{totalSpent.toFixed(2)}</h2>
              <span>Excluding cancelled orders</span>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-subtitle">QUICK ACCESS</span>
              <h2>What would you like to do?</h2>
            </div>
          </div>

          <div className="dashboard-quick-actions">
            <Link to="/products" className="quick-action-card">
              <div className="quick-action-icon green">
                <FaStore />
              </div>
              <div>
                <h3>Browse Products</h3>
                <p>Explore fresh groceries</p>
              </div>
              <FaArrowRight className="quick-arrow" />
            </Link>

            <Link to="/cart" className="quick-action-card">
              <div className="quick-action-icon orange">
                <FaShoppingCart />
              </div>
              <div>
                <h3>My Cart</h3>
                <p>Review your shopping cart</p>
              </div>
              <FaArrowRight className="quick-arrow" />
            </Link>

            <Link to="/orders" className="quick-action-card">
              <div className="quick-action-icon purple">
                <FaBoxOpen />
              </div>
              <div>
                <h3>My Orders</h3>
                <p>Track your previous orders</p>
              </div>
              <FaArrowRight className="quick-arrow" />
            </Link>

            <Link to="/profile" className="quick-action-card">
              <div className="quick-action-icon blue">
                <FaUser />
              </div>
              <div>
                <h3>My Profile</h3>
                <p>Manage your account</p>
              </div>
              <FaArrowRight className="quick-arrow" />
            </Link>
          </div>
        </section>

        {/* Recent Orders */}
        <section className="dashboard-section recent-orders-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-subtitle">ORDER ACTIVITY</span>
              <h2>Recent Orders</h2>
            </div>

            <Link to="/orders" className="view-all-link">
              View All <FaArrowRight />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="dashboard-empty">
              <div className="empty-order-icon">
                <FaShoppingBag />
              </div>
              <h3>No orders yet</h3>
              <p>Your recent grocery orders will appear here.</p>
              <Link to="/products" className="empty-shop-btn">
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="recent-orders-list">
              {[...orders]
                .sort((a, b) =>
                  new Date(
                    getValue(b, 'orderDate', 'OrderDate') || 0
                  ) -
                  new Date(
                    getValue(a, 'orderDate', 'OrderDate') || 0
                  )
                )
                .slice(0, 5)
                .map((order) => {
                  const orderId = getValue(order, 'orderId', 'OrderId');
                  const status = getValue(order, 'orderStatus', 'OrderStatus');

                  return (
                    <div className="recent-order-row" key={orderId}>
                      <div className="recent-order-icon">
                        <FaShoppingBag />
                      </div>

                      <div className="recent-order-info">
                        <h3>Order #{orderId}</h3>
                        <p>
                          {formatDate(
                            getValue(order, 'orderDate', 'OrderDate')
                          )}
                        </p>
                      </div>

                      <div className="recent-order-amount">
                        ₹{Number(
                          getValue(order, 'totalAmount', 'TotalAmount') || 0
                        ).toFixed(2)}
                      </div>

                      <span className={`order-status ${getStatusClass(status)}`}>
                        {status || 'Pending'}
                      </span>

                      <button
                        className="order-view-btn"
                        onClick={() => navigate(`/order/${orderId}`)}
                      >
                        View
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </section>

        {/* Promotional Banner */}
        <section className="dashboard-promo">
          <div className="promo-icon">
            <FaTruck />
          </div>

          <div className="promo-content">
            <span>FRESHNESS AT YOUR DOORSTEP</span>
            <h2>Your daily groceries, made easy!</h2>
            <p>
              Discover fresh products and enjoy a simple shopping experience
              with FreshCart.
            </p>
          </div>

          <Link to="/products" className="promo-btn">
            Shop Now <FaArrowRight />
          </Link>
        </section>

      </div>
    </div>
  );
};

export default Dashboard;