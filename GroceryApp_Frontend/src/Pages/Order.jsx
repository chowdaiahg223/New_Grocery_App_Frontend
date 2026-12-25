import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  FaMapMarkerAlt,
  FaExclamationCircle,
} from "react-icons/fa";

import api from "../Services/Api";
import "./Order.css";

// Supports both camelCase and PascalCase API properties
const getValue = (obj, camelCase, pascalCase, fallback = "") => {
  return obj?.[camelCase] ?? obj?.[pascalCase] ?? fallback;
};

// Gets order items regardless of the API response format
const getOrderItems = (order) => {
  const possibleItems = [
    order?.items,
    order?.Items,
    order?.orderItems,
    order?.OrderItems,
  ];

  const items = possibleItems.find(Array.isArray);
  return items || [];
};

const formatCurrency = (amount) => {
  return Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusIcon = (status) => {
  switch (String(status).toLowerCase()) {
    case "confirmed":
      return <FaCheckCircle />;

    case "cancelled":
    case "failed":
      return <FaTimes />;

    default:
      return <FaClock />;
  }
};

const getProductName = (item) => {
  return (
    getValue(item, "productName", "ProductName") ||
    getValue(
      item?.product || item?.Product,
      "productName",
      "ProductName"
    ) ||
    "Product unavailable"
  );
};

const getProductImage = (item) => {
  return (
    getValue(item, "imageUrl", "ImageUrl") ||
    getValue(item?.product || item?.Product, "imageUrl", "ImageUrl") ||
    ""
  );
};

function Order() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        navigate("/login");
        return;
      }

      const user = JSON.parse(storedUser);
      const userId = user?.userId ?? user?.UserId;

      if (!userId) {
        setError("Unable to identify your account. Please log in again.");
        return;
      }

      const response = await api.get(`/Orders/user/${userId}`);

      const responseData = response.data;

      // Support either an array or an object containing an orders array.
      const orderList = Array.isArray(responseData)
        ? responseData
        : responseData?.orders ||
          responseData?.Orders ||
          responseData?.data ||
          responseData?.Data ||
          [];

      // Normalize order items so every card receives an array.
      const normalizedOrders = orderList.map((order) => {
        const items = getOrderItems(order);

        return {
          ...order,
          items,
          orderItems: items,
        };
      });

      console.log("Orders API response:", responseData);
      console.log("Normalized orders:", normalizedOrders);

      setOrders(normalizedOrders);
    } catch (err) {
      console.error("Orders loading error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data ||
        "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
  };

  const closeDetails = () => {
    setSelectedOrder(null);
  };

  const getOrderId = (order) => {
    return getValue(order, "orderId", "OrderId", order?.id ?? order?.Id);
  };

  const getOrderStatus = (order) => {
    return getValue(order, "orderStatus", "OrderStatus", "Pending");
  };

  const getAddress = (order) => {
    return order?.address || order?.Address || {};
  };

  const getTotalAmount = (order) => {
    return getValue(order, "totalAmount", "TotalAmount", 0);
  };

  const getTotalQuantity = (items) => {
    return items.reduce((total, item) => {
      const quantity = Number(
        getValue(item, "quantity", "Quantity", 1)
      );

      return total + (Number.isFinite(quantity) ? quantity : 0);
    }, 0);
  };

  if (loading) {
    return (
      <div className="my-orders-page">
        <div className="my-orders-loading">
          <div className="orders-spinner"></div>
          <h3>Loading your orders...</h3>
          <p>Please wait while we fetch your order details.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="my-orders-container">

        {/* Page Header */}
        <div className="my-orders-header">
          <div>
            <span className="my-orders-subtitle">
              FRESHCART ACCOUNT
            </span>

            <h1>My Orders</h1>

            <p>Track and manage all your grocery orders.</p>
          </div>

          <div className="my-orders-header-icon">
            <FaShoppingBag />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="my-orders-error">
            <FaExclamationCircle />
            <span>{String(error)}</span>

            <button type="button" onClick={fetchOrders}>
              Retry
            </button>
          </div>
        )}

        {/* Order Count */}
        {!error && (
          <div className="my-orders-summary">
            <div className="my-orders-summary-icon">
              <FaBoxOpen />
            </div>

            <div>
              <h3>{orders.length}</h3>
              <p>Total Orders</p>
            </div>
          </div>
        )}

        {/* Empty Orders */}
        {!error && orders.length === 0 && (
          <div className="my-orders-empty">
            <div className="empty-orders-icon">
              <FaShoppingBag />
            </div>

            <h2>No Orders Found</h2>

            <p>
              You haven't placed any orders yet. Start shopping
              and your orders will appear here.
            </p>

            <Link to="/products" className="continue-shopping-btn">
              Start Shopping
            </Link>
          </div>
        )}

        {/* Orders List */}
        <div className="my-orders-list">
          {orders.map((order, index) => {
            const orderId = getOrderId(order);
            const orderDate = getValue(
              order,
              "orderDate",
              "OrderDate"
            );

            const status = getOrderStatus(order);
            const items = getOrderItems(order);
            const address = getAddress(order);

            const itemCount = items.length;
            const totalQuantity = getTotalQuantity(items);

            return (
              <div
                className="my-order-card"
                key={orderId || index}
              >
                {/* Order Header */}
                <div className="my-order-card-header">
                  <div>
                    <span className="my-order-label">
                      ORDER ID
                    </span>

                    <h3>#{orderId || "N/A"}</h3>
                  </div>

                  <span
                    className={`my-order-status ${String(status).toLowerCase()}`}
                  >
                    {getStatusIcon(status)}
                    {status}
                  </span>
                </div>

                {/* Order Information */}
                <div className="my-order-info">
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
                      <strong>
                        {itemCount} Product(s) / {totalQuantity} Item(s)
                      </strong>
                    </div>
                  </div>

                  <div className="my-order-info-item">
                    <FaReceipt />
                    <div>
                      <span>Order Total</span>
                      <strong className="my-order-total">
                        {formatCurrency(getTotalAmount(order))}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Product Preview */}
                <div className="my-order-products">
                  {items.length > 0 ? (
                    items.slice(0, 3).map((item, itemIndex) => {
                      const productImage = getProductImage(item);
                      const productName = getProductName(item);
                      const quantity = getValue(
                        item,
                        "quantity",
                        "Quantity",
                        1
                      );

                      return (
                        <div
                          className="my-order-product"
                          key={
                            getValue(
                              item,
                              "orderItemId",
                              "OrderItemId",
                              itemIndex
                            )
                          }
                        >
                          {productImage ? (
                            <img
                              src={productImage}
                              alt={productName}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="my-order-product-placeholder">
                              <FaShoppingBag />
                            </div>
                          )}

                          <div>
                            <strong>{productName}</strong>
                            <span>Qty: {quantity}</span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="my-order-no-items">
                      No product details were returned for this order.
                    </p>
                  )}

                  {items.length > 3 && (
                    <span className="my-order-more">
                      +{items.length - 3} more products
                    </span>
                  )}
                </div>

                {/* Delivery Address */}
                <div className="my-order-address">
                  <FaMapMarkerAlt />

                  <span>
                    {[
                      getValue(address, "addressLine", "AddressLine"),
                      getValue(address, "city", "City"),
                      getValue(address, "state", "State"),
                      getValue(address, "postalCode", "PostalCode"),
                    ]
                      .filter(Boolean)
                      .join(", ") || "Delivery address unavailable"}
                  </span>
                </div>

                {/* Footer Actions */}
                <div className="my-order-card-footer">
                  <span>
                    {itemCount} Product(s) · {totalQuantity} Item(s)
                  </span>

                  <div className="my-order-actions">
                    <Link
                      to={`/tracker/${orderId}`}
                      className="track-order-btn"
                    >
                      <FaTruck />
                      Track Order
                    </Link>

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
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="my-order-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="my-order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="my-order-modal-header">
              <div>
                <h2>Order Details</h2>
                <p>Order #{getOrderId(selectedOrder)}</p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="my-order-modal-close"
              >
                <FaTimes />
              </button>
            </div>

            <div className="my-order-modal-body">
              <div className="modal-order-info">
                <div>
                  <span>Order Date</span>
                  <strong>
                    {formatDate(
                      getValue(
                        selectedOrder,
                        "orderDate",
                        "OrderDate"
                      )
                    )}
                  </strong>
                </div>

                <div>
                  <span>Order Status</span>
                  <strong>{getOrderStatus(selectedOrder)}</strong>
                </div>

                <div>
                  <span>Total Amount</span>
                  <strong className="my-order-total">
                    {formatCurrency(getTotalAmount(selectedOrder))}
                  </strong>
                </div>
              </div>

              <h3 className="modal-section-title">
                Ordered Products
              </h3>

              <div className="modal-product-list">
                {getOrderItems(selectedOrder).length > 0 ? (
                  getOrderItems(selectedOrder).map((item, index) => {
                    const name = getProductName(item);
                    const image = getProductImage(item);
                    const quantity = getValue(
                      item,
                      "quantity",
                      "Quantity",
                      1
                    );
                    const unitPrice = getValue(
                      item,
                      "unitPrice",
                      "UnitPrice",
                      0
                    );
                    const subTotal = getValue(
                      item,
                      "subTotal",
                      "SubTotal",
                      Number(unitPrice) * Number(quantity)
                    );

                    return (
                      <div className="modal-product-row" key={index}>
                        {image ? (
                          <img src={image} alt={name} />
                        ) : (
                          <div className="my-order-product-placeholder">
                            <FaShoppingBag />
                          </div>
                        )}

                        <div className="modal-product-details">
                          <strong>{name}</strong>
                          <span>
                            {formatCurrency(unitPrice)} × {quantity}
                          </span>
                        </div>

                        <strong>{formatCurrency(subTotal)}</strong>
                      </div>
                    );
                  })
                ) : (
                  <p>No products found for this order.</p>
                )}
              </div>

              <h3 className="modal-section-title">
                Delivery Address
              </h3>

              <div className="modal-delivery-address">
                <FaMapMarkerAlt />

                <p>
                  {[
                    getValue(
                      getAddress(selectedOrder),
                      "addressLine",
                      "AddressLine"
                    ),
                    getValue(
                      getAddress(selectedOrder),
                      "city",
                      "City"
                    ),
                    getValue(
                      getAddress(selectedOrder),
                      "state",
                      "State"
                    ),
                    getValue(
                      getAddress(selectedOrder),
                      "postalCode",
                      "PostalCode"
                    ),
                  ]
                    .filter(Boolean)
                    .join(", ") || "Delivery address unavailable"}
                </p>
              </div>

              <div className="modal-total-row">
                <span>Order Total</span>
                <strong>
                  {formatCurrency(getTotalAmount(selectedOrder))}
                </strong>
              </div>

              <button
                type="button"
                className="modal-track-btn"
                onClick={() => {
                  const id = getOrderId(selectedOrder);
                  closeDetails();
                  navigate(`/tracker/${id}`);
                }}
              >
                <FaTruck />
                Track This Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Order;