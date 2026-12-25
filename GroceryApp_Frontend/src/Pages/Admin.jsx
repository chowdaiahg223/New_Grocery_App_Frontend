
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
  FaExclamationCircle,
  FaTruck,
  FaClipboardCheck,
  FaCreditCard
} from 'react-icons/fa';

import api from '../Services/Api';
import './Admin.css';

function Admin() {
  const navigate = useNavigate();

  const [admin] = useState(() => {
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

  const role = String(admin?.role ?? admin?.Role ?? '')
    .trim()
    .toLowerCase();

  const isAdmin = role === 'admin';

  // Read camelCase or PascalCase API properties.
  const getValue = (obj, camel, pascal) =>
    obj?.[camel] ?? obj?.[pascal];

  const getOrderId = order =>
    getValue(order, 'orderId', 'OrderId');

  const getStatus = order =>
    String(
      getValue(order, 'orderStatus', 'OrderStatus') || 'Pending'
    );

  // Get order products.
  const getItems = order => {
    const items =
      order?.items ??
      order?.Items ??
      order?.orderItems ??
      order?.OrderItems ??
      [];

    return Array.isArray(items) ? items : [];
  };

  // Customer details.
  const getCustomerName = order => {
    const customer = getValue(order, 'user', 'User');

    return (
      getValue(order, 'customerName', 'CustomerName') ||
      getValue(customer, 'fullName', 'FullName') ||
      `Customer ${getValue(order, 'userId', 'UserId') ?? ''}`
    );
  };

  const getCustomerEmail = order => {
    const customer = getValue(order, 'user', 'User');

    return (
      getValue(order, 'customerEmail', 'CustomerEmail') ||
      getValue(customer, 'email', 'Email') ||
      'Email unavailable'
    );
  };

  // Payment information.
  const getPayment = order =>
    getValue(order, 'payment', 'Payment') || {};

  const getPaymentStatus = order => {
    const payment = getPayment(order);

    const apiPaymentStatus =
      getValue(order, 'paymentStatus', 'PaymentStatus') ||
      getValue(payment, 'paymentStatus', 'PaymentStatus');

    const orderStatus = getStatus(order).toLowerCase();

    // Display Completed when the order has been delivered.
    if (orderStatus === 'delivered') {
      return 'Completed';
    }

    if (orderStatus === 'failed') {
      return apiPaymentStatus || 'Failed';
    }

    if (orderStatus === 'cancelled') {
      return apiPaymentStatus || 'Cancelled';
    }

    return apiPaymentStatus || 'Pending';
  };

  const getPaymentMethod = order => {
    const payment = getPayment(order);

    return (
      getValue(order, 'paymentMethod', 'PaymentMethod') ||
      getValue(payment, 'paymentMethod', 'PaymentMethod') ||
      'Not available'
    );
  };

  // Load all customer orders.
  const fetchOrders = useCallback(async (showLoader = true) => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    try {
      if (showLoader) setLoading(true);
      setError('');

      const response = await api.get('/Orders');
      const responseData = response.data;

      const data =
        Array.isArray(responseData) ? responseData :
        Array.isArray(responseData?.data) ? responseData.data :
        Array.isArray(responseData?.orders) ? responseData.orders :
        Array.isArray(responseData?.Orders) ? responseData.Orders :
        Array.isArray(responseData?.result) ? responseData.result :
        [];

      setOrders(data);
    } catch (err) {
      console.error('Admin orders error:', err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        'Unable to load customer orders. Please check the Orders API.'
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

  // Next available order action.
  const getNextAction = status => {
    switch (status.trim().toLowerCase()) {
      case 'pending':
        return [
          {
            status: 'Confirmed',
            label: 'Accept Order',
            type: 'accept'
          },
          {
            status: 'Failed',
            label: 'Reject Order',
            type: 'reject'
          }
        ];

      case 'confirmed':
        return [
          {
            status: 'Processing',
            label: 'Start Processing',
            type: 'processing'
          }
        ];

      case 'processing':
        return [
          {
            status: 'Shipped',
            label: 'Mark as Shipped',
            type: 'shipped'
          }
        ];

      case 'shipped':
        return [
          {
            status: 'Delivered',
            label: 'Mark as Delivered',
            type: 'delivered'
          }
        ];

      default:
        return [];
    }
  };

  // Update order status.
  const updateOrderStatus = async (orderId, newStatus) => {
    const actionMessages = {
      Confirmed: 'accept',
      Failed: 'reject',
      Processing: 'start processing',
      Shipped: 'mark as shipped',
      Delivered: 'mark as delivered'
    };

    const action = actionMessages[newStatus] || 'update';

    if (
      !window.confirm(
        `Are you sure you want to ${action} order #${orderId}?`
      )
    ) {
      return;
    }

    try {
      setUpdatingId(orderId);
      setError('');
      setSuccess('');

      const response = await api.put(`/Orders/${orderId}/status`, {
        orderStatus: newStatus
      });

      setSuccess(
        response.data?.message ||
        `Order #${orderId} updated to ${newStatus} successfully.`
      );

      await fetchOrders(false);
    } catch (err) {
      console.error('Order status update error:', err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        `Unable to update order #${orderId}.`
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

  const processingCount = orders.filter(
    order => getStatus(order).toLowerCase() === 'processing'
  ).length;

  const shippedCount = orders.filter(
    order => getStatus(order).toLowerCase() === 'shipped'
  ).length;

  const deliveredCount = orders.filter(
    order => getStatus(order).toLowerCase() === 'delivered'
  ).length;

  const failedCount = orders.filter(order =>
    ['failed', 'cancelled'].includes(
      getStatus(order).toLowerCase()
    )
  ).length;

  const totalRevenue = orders
    .filter(order =>
      ['confirmed', 'processing', 'shipped', 'delivered'].includes(
        getStatus(order).toLowerCase()
      )
    )
    .reduce((total, order) => {
      return total + Number(
        getValue(order, 'totalAmount', 'TotalAmount') || 0
      );
    }, 0);

  // Search and filters.
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const orderId = String(getOrderId(order) ?? '');
      const customerName = getCustomerName(order);
      const email = getCustomerEmail(order);

      const searchText =
        `${orderId} ${customerName} ${email}`.toLowerCase();

      const matchesSearch = searchText.includes(
        search.trim().toLowerCase()
      );

      const status = getStatus(order).toLowerCase();

      const matchesFilter =
        activeFilter === 'All' ||
        status === activeFilter.toLowerCase() ||
        (activeFilter === 'Failed' && status === 'cancelled');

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

  const formatCurrency = amount =>
    `₹${Number(amount || 0).toFixed(2)}`;

  const getAddressText = address => {
    if (!address) return 'Address unavailable';

    if (typeof address === 'string') return address;

    return [
      getValue(address, 'addressLine', 'AddressLine'),
      getValue(address, 'city', 'City'),
      getValue(address, 'state', 'State'),
      getValue(address, 'postalCode', 'PostalCode')
    ].filter(Boolean).join(', ') || 'Address unavailable';
  };

  const getProductName = item => {
    const product = getValue(item, 'product', 'Product');

    return (
      getValue(item, 'productName', 'ProductName') ||
      getValue(product, 'productName', 'ProductName') ||
      'Product'
    );
  };

  const getPaymentClass = status =>
    String(status).toLowerCase().replace(/\s+/g, '-');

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
            <span className="admin-eyebrow">
              FRESHCART MANAGEMENT
            </span>
            <h1>Admin Dashboard</h1>
            <p>
              Manage customer orders and track every delivery stage.
            </p>
          </div>

          <button
            type="button"
            className="admin-refresh-btn"
            onClick={() => fetchOrders()}
            disabled={loading}
          >
            <FaSyncAlt className={loading ? 'admin-spinning' : ''} />
            Refresh Orders
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="admin-alert admin-alert-error">
            <FaExclamationCircle />
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Close error"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="admin-alert admin-alert-success">
            <FaCheckCircle />
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess('')}
              aria-label="Close success"
            >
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
              <span>Pending</span>
              <h2>{pendingCount}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon confirmed">
              <FaCheckCircle />
            </div>
            <div>
              <span>Confirmed</span>
              <h2>{confirmedCount}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon processing">
              <FaClipboardCheck />
            </div>
            <div>
              <span>Processing</span>
              <h2>{processingCount}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon shipped">
              <FaTruck />
            </div>
            <div>
              <span>Shipped</span>
              <h2>{shippedCount}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon delivered">
              <FaCheckCircle />
            </div>
            <div>
              <span>Delivered</span>
              <h2>{deliveredCount}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon failed">
              <FaTimesCircle />
            </div>
            <div>
              <span>Failed / Cancelled</span>
              <h2>{failedCount}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon revenue">
              <FaRupeeSign />
            </div>
            <div>
              <span>Accepted Order Value</span>
              <h2>{formatCurrency(totalRevenue)}</h2>
            </div>
          </div>

        </div>

        {/* Customer Orders */}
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
                onChange={event => setSearch(event.target.value)}
              />
            </div>
          </div>

          {/* Filters */}
          <div className="admin-filters">
            {[
              'All',
              'Pending',
              'Confirmed',
              'Processing',
              'Shipped',
              'Delivered',
              'Failed'
            ].map(filter => (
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

          {/* Loading */}
          {loading ? (
            <div className="admin-loading">
              <div className="admin-spinner"></div>
              <p>Loading customer orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="admin-empty">
              <FaBoxOpen />
              <h3>No Orders Found</h3>
              <p>
                There are no orders matching your search or selected filter.
              </p>
            </div>
          ) : (
            <div className="admin-orders-list">

              {filteredOrders.map(order => {
                const orderId = getOrderId(order);
                const status = getStatus(order);
                const items = getItems(order);

                const address = getValue(
                  order,
                  'address',
                  'Address'
                );

                const customerName = getCustomerName(order);
                const email = getCustomerEmail(order);

                const amount = Number(
                  getValue(order, 'totalAmount', 'TotalAmount') || 0
                );

                const orderDate = getValue(
                  order,
                  'orderDate',
                  'OrderDate'
                );

                const statusClass = status
                  .toLowerCase()
                  .replace(/\s+/g, '-');

                const actions = getNextAction(status);
                const isUpdating = updatingId === orderId;

                const paymentStatus = getPaymentStatus(order);
                const paymentMethod = getPaymentMethod(order);
                const paymentClass = getPaymentClass(paymentStatus);

                return (
                  <article
                    className="admin-order-card"
                    key={orderId}
                  >

                    {/* Order header */}
                    <div className="admin-order-top">
                      <div>
                        <span className="admin-order-label">
                          ORDER ID
                        </span>
                        <h3>#{orderId}</h3>
                      </div>

                      <span className={`admin-status ${statusClass}`}>
                        {status}
                      </span>
                    </div>

                    {/* Order details */}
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
                          <strong>{formatCurrency(amount)}</strong>
                        </div>
                      </div>

                      <div className="admin-detail-block">
                        <FaMapMarkerAlt />
                        <div>
                          <span>Delivery Address</span>
                          <strong>{getAddressText(address)}</strong>
                        </div>
                      </div>

                      {/* Payment status */}
                      <div className="admin-detail-block admin-payment-detail">
                        <FaCreditCard />
                        <div>
                          <span>Payment Status</span>

                          <strong>
                            <span className={`admin-payment-badge ${paymentClass}`}>
                              {paymentStatus}
                            </span>
                          </strong>

                          <small>
                            Method: {paymentMethod}
                          </small>
                        </div>
                      </div>

                    </div>

                    {/* Products */}
                    <div className="admin-order-products">
                      <h4>
                        <FaBoxOpen />
                        Ordered Products ({items.length})
                      </h4>

                      {items.length > 0 ? (
                        <div className="admin-product-list">
                          {items.map((item, index) => {
                            const productName = getProductName(item);

                            const quantity = Number(
                              getValue(item, 'quantity', 'Quantity') || 0
                            );

                            const unitPrice = Number(
                              getValue(item, 'unitPrice', 'UnitPrice') || 0
                            );

                            const itemId = getValue(
                              item,
                              'orderItemId',
                              'OrderItemId'
                            );

                            return (
                              <div
                                className="admin-product-row"
                                key={itemId ?? `${orderId}-${index}`}
                              >
                                <span>{productName}</span>
                                <span>Qty: {quantity}</span>
                                <strong>
                                  {formatCurrency(unitPrice * quantity)}
                                </strong>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="admin-no-products">
                          Product details are unavailable in the Orders API response.
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="admin-order-actions">

                      <Link
                        to={`/order/${orderId}`}
                        className="admin-view-btn"
                      >
                        <FaEye />
                        View Details
                      </Link>

                      <div className="admin-workflow-actions">
                        {actions.length > 0 ? (
                          actions.map(action => (
                            <button
                              type="button"
                              key={action.status}
                              className={`admin-workflow-btn ${action.type}`}
                              onClick={() =>
                                updateOrderStatus(orderId, action.status)
                              }
                              disabled={isUpdating}
                            >
                              {isUpdating ? (
                                <>
                                  <FaSyncAlt className="admin-spinning" />
                                  Updating...
                                </>
                              ) : (
                                <>
                                  {action.status === 'Confirmed' && <FaCheckCircle />}
                                  {action.status === 'Failed' && <FaTimesCircle />}
                                  {action.status === 'Processing' && <FaClipboardCheck />}
                                  {action.status === 'Shipped' && <FaTruck />}
                                  {action.status === 'Delivered' && <FaCheckCircle />}
                                  {action.label}
                                </>
                              )}
                            </button>
                          ))
                        ) : (
                          <span className={`admin-processed-label ${statusClass}`}>
                            {status.toLowerCase() === 'delivered' ? (
                              <><FaCheckCircle /> Order Delivered</>
                            ) : status.toLowerCase() === 'failed' ? (
                              <><FaTimesCircle /> Order Failed</>
                            ) : status.toLowerCase() === 'cancelled' ? (
                              <><FaTimesCircle /> Order Cancelled</>
                            ) : (
                              <><FaCheckCircle /> No Further Action</>
                            )}
                          </span>
                        )}
                      </div>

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