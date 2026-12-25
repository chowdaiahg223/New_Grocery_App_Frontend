
import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";

import {
  FaBox,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaCreditCard,
  FaShoppingBag,
  FaSyncAlt,
  FaArrowLeft,
  FaTruck,
  FaReceipt,
  FaMoneyBillWave,
  FaShieldAlt,
} from "react-icons/fa";

import api from "../Services/Api";
import "./Tracker.css";

// Read camelCase and PascalCase API properties.
const getValue = (obj, ...keys) => {
  if (!obj) return "";

  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) {
      return obj[key];
    }
  }

  return "";
};

const normalizeStatus = (status) =>
  String(status || "Pending").trim().toLowerCase();

const formatLabel = (value) => {
  if (!value) return "Not available";

  return String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatPaymentMethod = (method) => {
  const value = normalizeStatus(method);

  const methods = {
    cashondelivery: "Cash on Delivery",
    cod: "Cash on Delivery",
    razorpay: "Razorpay",
    card: "Credit / Debit Card",
    upi: "UPI",
    netbanking: "Net Banking",
  };

  return methods[value.replace(/[\s_-]/g, "")] ||
    formatLabel(method);
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

// Normalize payment statuses from the backend.
const getPaymentStatusDetails = (status, method) => {
  const paymentStatus = normalizeStatus(status);
  const paymentMethod = normalizeStatus(method);

  if (!status) {
    return {
      label: "Not available",
      className: "unknown",
      message: "Payment information is not available.",
    };
  }

  if (["success", "completed", "captured", "paid"].includes(paymentStatus)) {
    return {
      label: "Paid",
      className: "success",
      message: "Your payment has been successfully completed.",
    };
  }

  if (paymentStatus === "pending") {
    const isCOD = ["cashondelivery", "cod"].includes(
      paymentMethod.replace(/[\s_-]/g, "")
    );

    return {
      label: "Pending",
      className: "pending",
      message: isCOD
        ? "Payment is due when your order is delivered."
        : "Your payment is awaiting confirmation.",
    };
  }

  if (paymentStatus === "failed") {
    return {
      label: "Failed",
      className: "failed",
      message: "The payment could not be completed.",
    };
  }

  if (paymentStatus === "cancelled") {
    return {
      label: "Cancelled",
      className: "cancelled",
      message: "This payment has been cancelled.",
    };
  }

  if (paymentStatus === "refunded") {
    return {
      label: "Refunded",
      className: "refunded",
      message: "The payment has been refunded.",
    };
  }

  if (["processing", "authorized", "created"].includes(paymentStatus)) {
    return {
      label: formatLabel(status),
      className: "processing",
      message: "Your payment is being processed.",
    };
  }

  return {
    label: formatLabel(status),
    className: "unknown",
    message: "Payment status received from the server.",
  };
};

// Order timeline.
const getTimeline = (status) => {
  const progress = {
    pending: 0,
    confirmed: 1,
    processing: 2,
    shipped: 3,
    delivered: 4,
  };

  const currentStatus = normalizeStatus(status);

  if (currentStatus === "failed") {
    return [
      {
        title: "Order Placed",
        description: "Your order has been submitted successfully.",
        completed: true,
        icon: <FaShoppingBag />,
      },
      {
        title: "Order Failed",
        description: "Your order could not be confirmed.",
        failed: true,
        active: true,
        icon: <FaTimesCircle />,
      },
    ];
  }

  if (currentStatus === "cancelled") {
    return [
      {
        title: "Order Placed",
        description: "Your order has been submitted successfully.",
        completed: true,
        icon: <FaShoppingBag />,
      },
      {
        title: "Order Cancelled",
        description: "This order has been cancelled.",
        cancelled: true,
        active: true,
        icon: <FaTimesCircle />,
      },
    ];
  }

  const currentProgress =
    progress[currentStatus] !== undefined
      ? progress[currentStatus]
      : 0;

  const stages = [
    {
      title: "Order Confirmation",
      description: "Your order is waiting for confirmation.",
      icon: <FaCheckCircle />,
    },
    {
      title: "Order Processing",
      description: "Your order is being prepared.",
      icon: <FaBox />,
    },
    {
      title: "Shipped",
      description: "Your order is on its way.",
      icon: <FaTruck />,
    },
    {
      title: "Delivered",
      description: "Your order has been delivered successfully.",
      icon: <FaCheckCircle />,
    },
  ];

  return [
    {
      title: "Order Placed",
      description: "Your order has been submitted successfully.",
      completed: true,
      icon: <FaShoppingBag />,
    },
    ...stages.map((stage, index) => {
      const stageNumber = index + 1;

      return {
        ...stage,
        completed: currentProgress >= stageNumber,
        active: currentProgress === stageNumber - 1,
      };
    }),
  ];
};

function Tracker() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Fetch order and associated payment details.
  const fetchOrder = useCallback(async (isRefresh = false) => {
    if (!id) {
      setError("Order ID is missing.");
      setLoading(false);
      return;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get(`/Orders/${id}`);

      console.log("Tracker API response:", response.data);

      const data =
        response.data?.order ??
        response.data?.data ??
        response.data;

      if (!data || typeof data !== "object") {
        throw new Error("Invalid order response from server.");
      }

      const returnedOrderId = getValue(
        data,
        "orderId",
        "OrderId"
      );

      if (
        returnedOrderId !== "" &&
        Number(returnedOrderId) !== Number(id)
      ) {
        throw new Error("The returned order does not match this order ID.");
      }

      setOrder(data);
      setError("");
    } catch (err) {
      console.error("Tracker error:", err);

      const responseData = err.response?.data;

      const message =
        responseData?.message ||
        responseData?.title ||
        (typeof responseData === "string" ? responseData : "") ||
        err.message ||
        "Unable to load order details.";

      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  // Initial fetch and automatic refresh every 15 seconds.
  useEffect(() => {
    fetchOrder();

    const interval = setInterval(() => {
      fetchOrder(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchOrder]);

  if (loading) {
    return (
      <div className="tracker-loading">
        <div className="tracker-spinner"></div>
        <h3>Loading your order details...</h3>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="tracker-error">
        <FaBox />

        <h2>Unable to Load Order</h2>

        <p>{error || "Order details are not available."}</p>

        <button onClick={() => fetchOrder()}>
          <FaSyncAlt /> Try Again
        </button>

        <Link to="/orders" className="tracker-back-link">
          <FaArrowLeft /> Back to My Orders
        </Link>
      </div>
    );
  }

  // Order information.
  const orderId = getValue(order, "orderId", "OrderId");

  const rawStatus = getValue(
    order,
    "orderStatus",
    "OrderStatus"
  );

  const orderStatus = normalizeStatus(rawStatus);
  const statusLabel = formatLabel(rawStatus || "Pending");

  const orderDate = getValue(order, "orderDate", "OrderDate");

  const totalAmount = getValue(
    order,
    "totalAmount",
    "TotalAmount"
  );

  // Delivery address.
  const address =
    getValue(order, "address", "Address") || {};

  const addressLine = getValue(
    address,
    "addressLine",
    "AddressLine"
  );

  const city = getValue(address, "city", "City");
  const state = getValue(address, "state", "State");

  const postalCode = getValue(
    address,
    "postalCode",
    "PostalCode"
  );

  // Ordered products.
  const rawItems = getValue(
    order,
    "items",
    "Items",
    "orderItems",
    "OrderItems"
  );

  const items = Array.isArray(rawItems) ? rawItems : [];

  // Payment information returned by GET /api/Orders/{id}.
  const payment =
    getValue(order, "payment", "Payment") || null;

  const paymentMethod = getValue(
    payment,
    "paymentMethod",
    "PaymentMethod"
  );

  const paymentStatus = getValue(
    payment,
    "paymentStatus",
    "PaymentStatus"
  );

  const paymentAmount = getValue(
    payment,
    "amount",
    "Amount"
  );

  const paymentDate = getValue(
    payment,
    "paymentDate",
    "PaymentDate"
  );

  const paymentReference =
    getValue(
      payment,
      "transactionReference",
      "TransactionReference"
    ) ||
    getValue(
      payment,
      "gatewayPaymentId",
      "GatewayPaymentId"
    ) ||
    "Not available";

  const isVerified = getValue(
    payment,
    "isVerified",
    "IsVerified"
  );

  const paymentDetails = getPaymentStatusDetails(
    paymentStatus,
    paymentMethod
  );

  // Order status flags.
  const isPending = orderStatus === "pending";
  const isConfirmed = orderStatus === "confirmed";
  const isProcessing = orderStatus === "processing";
  const isShipped = orderStatus === "shipped";
  const isDelivered = orderStatus === "delivered";
  const isFailed = orderStatus === "failed";
  const isCancelled = orderStatus === "cancelled";

  const timeline = getTimeline(orderStatus);

  return (
    <div className="tracker-page">
      <div className="tracker-container">

        {/* Header */}
        <div className="tracker-header">
          <div>
            <Link to="/orders" className="tracker-back-link">
              <FaArrowLeft /> Back to My Orders
            </Link>

            <h1>Track Your Order</h1>

            <p>
              View your order progress, payment status and delivery details.
            </p>
          </div>

          <button
            className="tracker-refresh"
            onClick={() => fetchOrder(true)}
            disabled={refreshing}
          >
            <FaSyncAlt
              className={refreshing ? "tracker-rotating" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Order Summary */}
        <div className="tracker-summary">
          <div>
            <span className="tracker-label">Order ID</span>
            <h2>#{orderId}</h2>
          </div>

          <div>
            <span className="tracker-label">Order Date</span>
            <h3>
              <FaCalendarAlt />
              {formatDate(orderDate)}
            </h3>
          </div>

          <div>
            <span className="tracker-label">Total Amount</span>
            <h2>{formatCurrency(totalAmount)}</h2>
          </div>

          <div>
            <span className="tracker-label">Current Status</span>

            <span className={`tracker-status ${orderStatus}`}>
              {isPending && <FaClock />}
              {isConfirmed && <FaCheckCircle />}
              {isProcessing && <FaBox />}
              {isShipped && <FaTruck />}
              {isDelivered && <FaCheckCircle />}
              {(isFailed || isCancelled) && <FaTimesCircle />}
              {statusLabel}
            </span>
          </div>
        </div>

        {/* Order Timeline */}
        <section className="tracker-card">
          <div className="tracker-section-heading">
            <div>
              <h2>Order Status Timeline</h2>
              <p>Follow the progress of your order.</p>
            </div>

            <FaTruck className="tracker-heading-icon" />
          </div>

          {isPending && (
            <div className="tracker-alert pending-alert">
              <FaClock />
              <div>
                <strong>Order Pending</strong>
                <p>Your order is waiting for confirmation.</p>
              </div>
            </div>
          )}

          {isConfirmed && (
            <div className="tracker-alert confirmed-alert">
              <FaCheckCircle />
              <div>
                <strong>Order Confirmed</strong>
                <p>Your order has been confirmed successfully.</p>
              </div>
            </div>
          )}

          {isProcessing && (
            <div className="tracker-alert processing-alert">
              <FaBox />
              <div>
                <strong>Order Processing</strong>
                <p>Your order is currently being prepared.</p>
              </div>
            </div>
          )}

          {isShipped && (
            <div className="tracker-alert shipped-alert">
              <FaTruck />
              <div>
                <strong>Order Shipped</strong>
                <p>Your order has been shipped and is on its way.</p>
              </div>
            </div>
          )}

          {isDelivered && (
            <div className="tracker-alert delivered-alert">
              <FaCheckCircle />
              <div>
                <strong>Order Delivered</strong>
                <p>Your order has been delivered successfully.</p>
              </div>
            </div>
          )}

          {isFailed && (
            <div className="tracker-alert failed-alert">
              <FaTimesCircle />
              <div>
                <strong>Order Failed</strong>
                <p>Your order could not be confirmed.</p>
              </div>
            </div>
          )}

          {isCancelled && (
            <div className="tracker-alert cancelled-alert">
              <FaTimesCircle />
              <div>
                <strong>Order Cancelled</strong>
                <p>This order has been cancelled.</p>
              </div>
            </div>
          )}

          <div className="tracker-timeline">
            {timeline.map((step, index) => (
              <div
                key={`${step.title}-${index}`}
                className={[
                  "tracker-step",
                  step.completed ? "completed" : "",
                  step.active ? "active" : "",
                  step.failed ? "failed-step" : "",
                  step.cancelled ? "cancelled-step" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div className="tracker-step-icon">
                  {step.icon}
                </div>

                <div className="tracker-step-content">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>

                {index !== timeline.length - 1 && (
                  <div className="tracker-step-line"></div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Product and Delivery Details */}
        <div className="tracker-details-grid">

          {/* Products */}
          <section className="tracker-card">
            <div className="tracker-section-heading">
              <div>
                <h2>Ordered Products</h2>
                <p>Products included in this order.</p>
              </div>

              <FaShoppingBag className="tracker-heading-icon" />
            </div>

            {items.length === 0 ? (
              <p className="tracker-empty">
                No product details available.
              </p>
            ) : (
              <div className="tracker-items">
                {items.map((item, index) => {
                  const productId = getValue(
                    item,
                    "productId",
                    "ProductId"
                  );

                  const name =
                    getValue(
                      item,
                      "productName",
                      "ProductName",
                      "name",
                      "Name"
                    ) || `Product ${productId || index + 1}`;

                  const quantity = Number(
                    getValue(item, "quantity", "Quantity") || 0
                  );

                  const unitPrice = Number(
                    getValue(item, "unitPrice", "UnitPrice") || 0
                  );

                  const itemTotal = getValue(
                    item,
                    "subTotal",
                    "SubTotal"
                  );

                  const subTotal =
                    itemTotal !== ""
                      ? Number(itemTotal)
                      : unitPrice * quantity;

                  const imageUrl = getValue(
                    item,
                    "imageUrl",
                    "ImageUrl"
                  );

                  const itemId = getValue(
                    item,
                    "orderItemId",
                    "OrderItemId"
                  );

                  return (
                    <div
                      className="tracker-product"
                      key={itemId || `${productId}-${index}`}
                    >
                      <div className="tracker-product-image">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={name}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <FaBox />
                        )}
                      </div>

                      <div className="tracker-product-info">
                        <h3>{name}</h3>
                        <p>Quantity: {quantity}</p>
                        <span>
                          {formatCurrency(unitPrice)} each
                        </span>
                      </div>

                      <strong>{formatCurrency(subTotal)}</strong>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="tracker-total">
              <span>Order Total</span>
              <strong>{formatCurrency(totalAmount)}</strong>
            </div>
          </section>

          {/* Address and Payment */}
          <section className="tracker-card">
            <div className="tracker-section-heading">
              <div>
                <h2>Delivery Address</h2>
                <p>Address associated with this order.</p>
              </div>

              <FaMapMarkerAlt className="tracker-heading-icon" />
            </div>

            <div className="tracker-address">
              <FaMapMarkerAlt />

              <div>
                <h3>Delivery Location</h3>
                <p>{addressLine || "Address not available"}</p>
                <p>
                  {[city, state, postalCode]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            </div>

            {/* Payment Details */}
            <div className="tracker-payment">
              <h3>
                <FaCreditCard />
                Payment Information
              </h3>

              {!payment ? (
                <div className="tracker-payment-empty">
                  <FaMoneyBillWave />
                  <div>
                    <strong>Payment record not available</strong>
                    <p>
                      Payment details have not been returned for this order.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="tracker-payment-highlight">
                    <div className="tracker-payment-icon">
                      <FaShieldAlt />
                    </div>

                    <div className="tracker-payment-main">
                      <span>Payment Status</span>

                      <strong
                        className={`payment-badge payment-${paymentDetails.className}`}
                      >
                        {paymentDetails.label}
                      </strong>

                      <p>{paymentDetails.message}</p>
                    </div>
                  </div>

                  <div className="tracker-info-row">
                    <span>Payment Method</span>
                    <strong>
                      {formatPaymentMethod(paymentMethod)}
                    </strong>
                  </div>

                  <div className="tracker-info-row">
                    <span>Payment Amount</span>
                    <strong>
                      {paymentAmount !== ""
                        ? formatCurrency(paymentAmount)
                        : formatCurrency(totalAmount)}
                    </strong>
                  </div>

                  <div className="tracker-info-row">
                    <span>Payment Date</span>
                    <strong>{formatDate(paymentDate)}</strong>
                  </div>

                  <div className="tracker-info-row">
                    <span>Payment Reference</span>
                    <strong className="payment-reference">
                      {paymentReference}
                    </strong>
                  </div>

                  {isVerified !== "" && (
                    <div className="tracker-info-row">
                      <span>Payment Verified</span>
                      <strong
                        className={
                          isVerified
                            ? "payment-verified"
                            : "payment-not-verified"
                        }
                      >
                        {isVerified ? "Yes" : "No"}
                      </strong>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </div>

        {/* Help */}
        <div className="tracker-help">
          <FaReceipt />

          <div>
            <strong>Need help with your order?</strong>
            <p>
              Keep your Order ID #{orderId} available when contacting support.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Tracker;
