
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FaShoppingBag,
  FaUsers,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaSearch,
  FaEye,
  FaSyncAlt,
  FaBoxOpen,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaRupeeSign,
  FaExclamationCircle
} from 'react-icons/fa';

import api from '../Services/Api';
import './Admin.css';

function Admin() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const role = String(admin?.role ?? admin?.Role ?? '').toLowerCase();
  const isAdmin = role === 'admin';

  const getValue = (obj, camel, pascal) =>
    obj?.[camel] ?? obj?.[pascal];

  const getOrderId = order =>
    getValue(order, 'orderId', 'OrderId');

  const getStatus = order =>
    String(getValue(order, 'orderStatus', 'OrderStatus') || 'Pending');

  const getItems = order =>
    getValue(order, 'orderItems', 'OrderItems') || [];

  // Load every customer's orders.
  const fetchOrders = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Requires GET /api/Orders to return all orders.
      const response = await api.get('/Orders');

      const data = response.data?.data ?? response.data;

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Admin orders error:', err);

      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === 'string'
          ? err.response.data
          : 'Unable to load customer orders. Check your Orders API.')
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!admin) {
      navigate('/login');
      return;
    }

    if (!isAdmin) {
      setLoading(false);
      return;
    }

    fetchOrders();
  }, [admin, isAdmin, navigate, fetchOrders]);

  // Update order status.
  const updateOrderStatus = async (orderId, status) => {
    const action = status === 'Confirmed' ? 'accept' : 'reject';

    if (!window.confirm(`Are you sure you want to ${action} order #${orderId}?`)) {
      return;
    }

    try {
      setUpdatingId(orderId);
      setError('');
      setSuccess('');

      // Requires PUT /api/Orders/{id}/status.
      await api.put(`/Orders/${orderId}/status`, {
        orderStatus: status
      });

      setSuccess(
        `Order #${orderId} has been ${status === 'Confirmed' ? 'accepted' : 'rejected'}.`
      );

      await fetchOrders();
    } catch (err) {
      console.error('Order status update error:', err);

      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === 'string'
          ? err.response.data
          : 'Unable to update order status.')
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Dashboard counts.
  const pendingCount = orders.filter(
    order => getStatus(order).toLowerCase() === 'pending'
  ).length;

  const confirmedCount = orders.filter(
    order => getStatus(order).toLowerCase() === 'confirmed'
  ).length;

  const failedCount = orders.filter(
    order => getStatus(order).toLowerCase() === 'failed'
  ).length;

  const totalRevenue = orders
    .filter(order => getStatus(order).toLowerCase() === 'confirmed')
    .reduce((total, order) => {
      return total + Number(
        getValue(order, 'totalAmount', 'TotalAmount') || 0
      );
    }, 0);

  // Search and filter.
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const orderId = String(getOrderId(order) ?? '');
      const customer = getValue(order, 'user', 'User');

      const customerName =
        getValue(customer, 'fullName', 'FullName') || '';

      const email =
        getValue(customer, 'email', 'Email') || '';

      const searchText =
        `${orderId} ${customerName} ${email}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const status = getStatus(order).toLowerCase();

      const matchesFilter =
        activeFilter === 'All' ||
        status === activeFilter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, activeFilter]);

  const formatDate = date => {
    if (!date) return 'Date unavailable';

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? 'Date unavailable'
      : parsed.toLocaleString();
  };

  // Admin access check.
  if (!admin || !isAdmin) {
    return (
      <div className="admin-access-denied">
        <FaExclamationCircle />
        <h2>Admin Access Required</h2>
        <p>This page is available only to administrator accounts.</p>
        <Link to="/" className="admin-home-btn">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-container">

        {/* Header */}
        <div className="admin-header">
          <div>
            <span className="admin-eyebrow">FRESHCART MANAGEMENT</span>
            <h1>Admin Dashboard</h1>
            <p>Manage customer orders and update order statuses.</p>
          </div>

          <button
            type="button"
            className="admin-refresh-btn"
            onClick={fetchOrders}
            disabled={loading}
          >
            <FaSyncAlt className={loading ? 'admin-spinning' : ''} />
            Refresh Orders
          </button>
        </div>

        {/* Feedback */}
        {error && (
          <div className="admin-alert admin-alert-error">
            <FaExclamationCircle />
            {error}
          </div>
        )}

        {success && (
          <div className="admin-alert admin-alert-success">
            <FaCheckCircle />
            {success}
            <button onClick={() => setSuccess('')} aria-label="Close">
              ×
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="admin-stats-grid">

          <div className="admin-stat-card">
            <div className="admin-stat-icon total">
              <FaShoppingBag />
            </div>
            <div>
              <span>Total Orders</span>
              <h2>{orders.length}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon pending">
              <FaClock />
            </div>
            <div>
              <span>Pending Orders</span>
              <h2>{pendingCount}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon confirmed">
              <FaCheckCircle />
            </div>
            <div>
              <span>Confirmed Orders</span>
              <h2>{confirmedCount}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon failed">
              <FaTimesCircle />
            </div>
            <div>
              <span>Failed Orders</span>
              <h2>{failedCount}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon revenue">
              <FaRupeeSign />
            </div>
            <div>
              <span>Confirmed Order Value</span>
              <h2>₹{totalRevenue.toFixed(2)}</h2>
            </div>
          </div>

        </div>

        {/* Orders section */}
        <section className="admin-orders-section">

          <div className="admin-orders-heading">
            <div>
              <span>ORDER MANAGEMENT</span>
              <h2>Customer Orders</h2>
            </div>

            <div className="admin-search">
              <FaSearch />
              <input
                type="text"
                placeholder="Search order, customer or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Filters */}
          <div className="admin-filters">
            {['All', 'Pending', 'Confirmed', 'Failed'].map(filter => (
              <button
                type="button"
                key={filter}
                className={activeFilter === filter ? 'active' : ''}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
                {filter === 'Pending' && (
                  <span>{pendingCount}</span>
                )}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="admin-loading">
              <div className="admin-spinner"></div>
              <p>Loading customer orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="admin-empty">
              <FaBoxOpen />
              <h3>No Orders Found</h3>
              <p>There are no orders matching your search or filter.</p>
            </div>
          ) : (
            <div className="admin-orders-list">

              {filteredOrders.map(order => {
                const orderId = getOrderId(order);
                const status = getStatus(order);
                const items = getItems(order);

                const customer = getValue(order, 'user', 'User');
                const address = getValue(order, 'address', 'Address');

                const customerName =
                  getValue(customer, 'fullName', 'FullName') ||
                  `Customer ${getValue(order, 'userId', 'UserId') ?? ''}`;

                const email =
                  getValue(customer, 'email', 'Email') || 'Email unavailable';

                const amount = Number(
                  getValue(order, 'totalAmount', 'TotalAmount') || 0
                );

                const orderDate =
                  getValue(order, 'orderDate', 'OrderDate');

                const statusClass = status.toLowerCase();

                return (
                  <article className="admin-order-card" key={orderId}>

                    <div className="admin-order-top">
                      <div>
                        <span className="admin-order-label">ORDER ID</span>
                        <h3>#{orderId}</h3>
                      </div>

                      <span className={`admin-status ${statusClass}`}>
                        {status}
                      </span>
                    </div>

                    <div className="admin-order-details">

                      <div className="admin-detail-block">
                        <FaUsers />
                        <div>
                          <span>Customer</span>
                          <strong>{customerName}</strong>
                          <small>{email}</small>
                        </div>
                      </div>

                      <div className="admin-detail-block">
                        <FaCalendarAlt />
                        <div>
                          <span>Order Date</span>
                          <strong>{formatDate(orderDate)}</strong>
                        </div>
                      </div>

                      <div className="admin-detail-block">
                        <FaRupeeSign />
                        <div>
                          <span>Order Amount</span>
                          <strong>₹{amount.toFixed(2)}</strong>
                        </div>
                      </div>

                      <div className="admin-detail-block">
                        <FaMapMarkerAlt />
                        <div>
                          <span>Delivery Address</span>
                          <strong>
                            {address
                              ? [
                                  getValue(address, 'addressLine', 'AddressLine'),
                                  getValue(address, 'city', 'City'),
                                  getValue(address, 'state', 'State'),
                                  getValue(address, 'postalCode', 'PostalCode')
                                ].filter(Boolean).join(', ')
                              : 'Address unavailable'}
                          </strong>
                        </div>
                      </div>

                    </div>

                    {/* Products */}
                    <div className="admin-order-products">
                      <h4>
                        <FaBoxOpen /> Ordered Products ({items.length})
                      </h4>

                      {items.length > 0 ? (
                        <div className="admin-product-list">
                          {items.map((item, index) => {
                            const product = getValue(item, 'product', 'Product');

                            const productName =
                              getValue(product, 'productName', 'ProductName') ||
                              getValue(item, 'productName', 'ProductName') ||
                              'Product';

                            const quantity = Number(
                              getValue(item, 'quantity', 'Quantity') || 0
                            );

                            const unitPrice = Number(
                              getValue(item, 'unitPrice', 'UnitPrice') || 0
                            );

                            return (
                              <div
                                className="admin-product-row"
                                key={
                                  getValue(item, 'orderItemId', 'OrderItemId') ||
                                  index
                                }
                              >
                                <span>{productName}</span>
                                <span>Qty: {quantity}</span>
                                <strong>
                                  ₹{(unitPrice * quantity).toFixed(2)}
                                </strong>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="admin-no-products">
                          Product details unavailable.
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="admin-order-actions">

                      <Link
                        to={`/order/${orderId}`}
                        className="admin-view-btn"
                      >
                        <FaEye /> View Details
                      </Link>

                      {status.toLowerCase() === 'pending' && (
                        <div className="admin-decision-actions">

                          <button
                            type="button"
                            className="admin-accept-btn"
                            onClick={() =>
                              updateOrderStatus(orderId, 'Confirmed')
                            }
                            disabled={updatingId === orderId}
                          >
                            <FaCheckCircle />
                            {updatingId === orderId
                              ? 'Updating...'
                              : 'Accept Order'}
                          </button>

                          <button
                            type="button"
                            className="admin-reject-btn"
                            onClick={() =>
                              updateOrderStatus(orderId, 'Failed')
                            }
                            disabled={updatingId === orderId}
                          >
                            <FaTimesCircle />
                            Reject Order
                          </button>

                        </div>
                      )}

                      {status.toLowerCase() !== 'pending' && (
                        <span className="admin-processed-label">
                          <FaCheckCircle />
                          Order processed
                        </span>
                      )}

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </section>

      </div>
    </div>
  );
}

export default Admin;