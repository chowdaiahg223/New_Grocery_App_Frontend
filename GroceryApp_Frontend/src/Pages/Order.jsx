
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FaBoxOpen,
  FaShoppingBag,
  FaCalendarAlt,
  FaReceipt,
  FaEye,
  FaTruck,
  FaCheckCircle,
  FaClock,
  FaTimes,
  FaMapMarkerAlt
} from 'react-icons/fa';

import api from '../Services/Api';
import './Order.css';

function Order() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const userId = user?.userId ?? user?.UserId;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected order for popup
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Read camelCase and PascalCase API properties
  const getValue = (obj, camel, pascal, fallback = '') => {
    return obj?.[camel] ?? obj?.[pascal] ?? fallback;
  };

  // Currency format
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(Number(amount) || 0);
  };

  // Date format
  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Status class
  const getStatusClass = (status) => {
    const value = String(status).toLowerCase();

    if (value.includes('deliver')) return 'order-delivered';
    if (value.includes('cancel')) return 'order-cancelled';
    if (value.includes('pending')) return 'order-pending';
    if (value.includes('process')) return 'order-processing';
    if (value.includes('ship')) return 'order-shipped';
    if (value.includes('confirm')) return 'order-confirmed';
    if (value.includes('fail')) return 'order-failed';

    return 'order-default-status';
  };

  // Status icon
  const getStatusIcon = (status) => {
    const value = String(status).toLowerCase();

    if (
      value.includes('deliver') ||
      value.includes('confirm')
    ) {
      return <FaCheckCircle />;
    }

    if (value.includes('ship')) {
      return <FaTruck />;
    }

    return <FaClock />;
  };

  // Get order items
  const getOrderItems = (order) => {
    return (
      getValue(order, 'orderItems', 'OrderItems', []) ||
      getValue(order, 'items', 'Items', []) ||
      []
    );
  };

  // Get product information
  const getProductDetails = (item) => {
    const product =
      getValue(item, 'product', 'Product', {}) || {};

    const productName =
      getValue(product, 'productName', 'ProductName') ||
      getValue(item, 'productName', 'ProductName', 'Product');

    const image =
      getValue(product, 'imageUrl', 'ImageUrl') ||
      getValue(item, 'imageUrl', 'ImageUrl');

    const quantity = Number(
      getValue(item, 'quantity', 'Quantity', 0)
    );

    const unitPrice = Number(
      getValue(item, 'unitPrice', 'UnitPrice') ??
      getValue(product, 'price', 'Price', 0)
    );

    const subTotal = Number(
      getValue(item, 'subTotal', 'SubTotal', unitPrice * quantity)
    );

    return {
      productName,
      image,
      quantity,
      unitPrice,
      subTotal
    };
  };

  // Fetch customer orders
  useEffect(() => {
    const fetchOrders = async () => {
      if (!userId) {
        navigate('/login');
        return;
      }

      try {
        setLoading(true);
        setError('');

        const response = await api.get(`/Orders/user/${userId}`);

        const data = response.data?.data ?? response.data;

        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error loading orders:', err);

        setError(
          err.response?.data?.message ||
          'Unable to load your orders. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId, navigate]);

  // Close popup with Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSelectedOrder(null);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Open order details popup
  const handleViewDetails = (order) => {
    setSelectedOrder(order);
  };

  // Close popup
  const closeOrderDetails = () => {
    setSelectedOrder(null);
  };

  if (loading) {
    return (
      <div className="my-orders-loading">
        <div className="my-orders-spinner"></div>
        <h3>Loading Your Orders...</h3>
        <p>Please wait while we retrieve your order history.</p>
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="my-orders-container">

        {/* HEADER */}
        <div className="my-orders-header">
          <div>
            <span className="my-orders-tag">FRESHCART</span>
            <h1>My Orders</h1>
            <p>View and track all your previous purchases.</p>
          </div>

          <div className="my-orders-header-icon">
            <FaShoppingBag />
          </div>
        </div>

        {/* ORDER COUNT */}
        <div className="my-orders-count">
          <div className="my-orders-count-icon">
            <FaReceipt />
          </div>

          <div>
            <strong>{orders.length}</strong>
            <span>Total Orders</span>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="my-orders-error">
            {error}
          </div>
        )}

        {/* NO ORDERS */}
        {!error && orders.length === 0 && (
          <div className="my-orders-empty">
            <div className="my-orders-empty-icon">
              <FaBoxOpen />
            </div>

            <h2>No Orders Yet</h2>

            <p>
              You haven't placed any orders yet.
              Start shopping and your orders will appear here.
            </p>

            <Link to="/products" className="my-orders-shop-btn">
              <FaShoppingBag />
              Start Shopping
            </Link>
          </div>
        )}

        {/* ORDER LIST */}
        {orders.length > 0 && (
          <div className="my-orders-list">

            {orders.map((order, index) => {
              const orderId = getValue(
                order,
                'orderId',
                'OrderId',
                index
              );

              const orderDate = getValue(
                order,
                'orderDate',
                'OrderDate'
              );

              const status = getValue(
                order,
                'orderStatus',
                'OrderStatus',
                'Pending'
              );

              const total = getValue(
                order,
                'totalAmount',
                'TotalAmount',
                0
              );

              const items = getOrderItems(order);

              const address =
                getValue(order, 'address', 'Address', {}) || {};

              const addressText = [
                getValue(address, 'addressLine', 'AddressLine'),
                getValue(address, 'city', 'City'),
                getValue(address, 'state', 'State'),
                getValue(address, 'postalCode', 'PostalCode')
              ].filter(Boolean).join(', ');

              return (
                <div className="my-order-card" key={orderId}>

                  {/* CARD HEADER */}
                  <div className="my-order-card-header">
                    <div className="my-order-number">
                      <span>ORDER ID</span>
                      <strong>#{orderId}</strong>
                    </div>

                    <div className={`my-order-status ${getStatusClass(status)}`}>
                      {getStatusIcon(status)}
                      <span>{status}</span>
                    </div>
                  </div>

                  {/* ORDER INFORMATION */}
                  <div className="my-order-information">

                    <div className="my-order-info-item">
                      <FaCalendarAlt />
                      <div>
                        <span>Order Date</span>
                        <strong>{formatDate(orderDate)}</strong>
                      </div>
                    </div>

                    <div className="my-order-info-item">
                      <FaBoxOpen />
                      <div>
                        <span>Products</span>
                        <strong>{items.length} Item(s)</strong>
                      </div>
                    </div>

                    <div className="my-order-info-item">
                      <FaReceipt />
                      <div>
                        <span>Total Amount</span>
                        <strong className="my-order-price">
                          {formatCurrency(total)}
                        </strong>
                      </div>
                    </div>

                  </div>

                  {/* PRODUCT PREVIEW */}
                  <div className="my-order-products">

                    {items.slice(0, 3).map((item, itemIndex) => {
                      const product = getProductDetails(item);

                      const itemId = getValue(
                        item,
                        'orderItemId',
                        'OrderItemId',
                        itemIndex
                      );

                      return (
                        <div
                          className="my-order-product"
                          key={itemId}
                        >
                          <div className="my-order-product-image">

                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.productName}
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className="my-order-image-fallback">
                                <FaShoppingBag />
                              </div>
                            )}

                          </div>

                          <div className="my-order-product-details">
                            <strong>{product.productName}</strong>
                            <span>Quantity: {product.quantity}</span>
                          </div>
                        </div>
                      );
                    })}

                    {items.length > 3 && (
                      <span className="my-order-more">
                        +{items.length - 3} more
                      </span>
                    )}

                  </div>

                  {/* ADDRESS */}
                  {addressText && (
                    <div className="my-order-address">
                      <strong>Delivery Address:</strong>
                      <span>{addressText}</span>
                    </div>
                  )}

                  {/* CARD FOOTER */}
                  <div className="my-order-card-footer">
                    <span>
                      {items.length} product(s) in this order
                    </span>

                    <button
                      type="button"
                      className="my-order-view-btn"
                      onClick={() => handleViewDetails(order)}
                    >
                      <FaEye />
                      View Details
                    </button>
                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>

      {/* =====================================
          ORDER DETAILS POPUP MODAL
      ===================================== */}

      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onClick={closeOrderDetails}
        >
          <div
            className="order-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="order-modal-header">

              <div>
                <span className="order-modal-tag">
                  FRESHCART ORDER DETAILS
                </span>

                <h2 id="order-modal-title">
                  Order #
                  {getValue(
                    selectedOrder,
                    'orderId',
                    'OrderId'
                  )}
                </h2>

                <p>
                  {formatDate(
                    getValue(
                      selectedOrder,
                      'orderDate',
                      'OrderDate'
                    )
                  )}
                </p>
              </div>

              <button
                type="button"
                className="order-modal-close"
                onClick={closeOrderDetails}
                aria-label="Close order details"
              >
                <FaTimes />
              </button>

            </div>

            {/* ORDER STATUS */}
            <div className="order-modal-status-row">

              <span>Order Status</span>

              {(() => {
                const status = getValue(
                  selectedOrder,
                  'orderStatus',
                  'OrderStatus',
                  'Pending'
                );

                return (
                  <div className={`my-order-status ${getStatusClass(status)}`}>
                    {getStatusIcon(status)}
                    <span>{status}</span>
                  </div>
                );
              })()}

            </div>

            {/* PRODUCT DETAILS */}
            <div className="order-modal-section">

              <h3>
                <FaShoppingBag />
                Ordered Products
              </h3>

              <div className="order-modal-products">

                {getOrderItems(selectedOrder).map((item, index) => {
                  const product = getProductDetails(item);

                  const itemId = getValue(
                    item,
                    'orderItemId',
                    'OrderItemId',
                    index
                  );

                  return (
                    <div
                      className="order-modal-product"
                      key={itemId}
                    >

                      {/* PRODUCT IMAGE */}
                      <div className="order-modal-product-image">

                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.productName}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <FaShoppingBag />
                        )}

                      </div>

                      {/* PRODUCT INFORMATION */}
                      <div className="order-modal-product-info">

                        <strong>{product.productName}</strong>

                        <span>
                          Price: {formatCurrency(product.unitPrice)}
                        </span>

                        <span>
                          Quantity: {product.quantity}
                        </span>

                      </div>

                      {/* ITEM SUBTOTAL */}
                      <div className="order-modal-item-total">

                        <span>Subtotal</span>

                        <strong>
                          {formatCurrency(product.subTotal)}
                        </strong>

                      </div>

                    </div>
                  );
                })}

                {getOrderItems(selectedOrder).length === 0 && (
                  <p className="order-modal-no-items">
                    No product details are available for this order.
                  </p>
                )}

              </div>

            </div>

            {/* PRICE SUMMARY */}
            <div className="order-modal-summary">

              <h3>Order Summary</h3>

              {getOrderItems(selectedOrder).map((item, index) => {
                const product = getProductDetails(item);

                return (
                  <div className="order-summary-line" key={index}>
                    <span>
                      {product.productName} × {product.quantity}
                    </span>

                    <strong>
                      {formatCurrency(product.subTotal)}
                    </strong>
                  </div>
                );
              })}

              <div className="order-summary-divider"></div>

              <div className="order-summary-total">
                <span>Total Order Amount</span>

                <strong>
                  {formatCurrency(
                    getValue(
                      selectedOrder,
                      'totalAmount',
                      'TotalAmount',
                      0
                    )
                  )}
                </strong>
              </div>

            </div>

            {/* DELIVERY ADDRESS */}
            {(() => {
              const address =
                getValue(
                  selectedOrder,
                  'address',
                  'Address',
                  {}
                ) || {};

              const addressText = [
                getValue(address, 'addressLine', 'AddressLine'),
                getValue(address, 'city', 'City'),
                getValue(address, 'state', 'State'),
                getValue(address, 'postalCode', 'PostalCode')
              ].filter(Boolean).join(', ');

              return addressText ? (
                <div className="order-modal-delivery">

                  <h3>
                    <FaMapMarkerAlt />
                    Delivery Address
                  </h3>

                  <p>{addressText}</p>

                </div>
              ) : null;
            })()}

            {/* MODAL FOOTER */}
            <div className="order-modal-footer">

              <button
                type="button"
                onClick={closeOrderDetails}
                className="order-modal-done-btn"
              >
                Close Details
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Order;