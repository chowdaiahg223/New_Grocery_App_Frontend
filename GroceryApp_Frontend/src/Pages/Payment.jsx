
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  FaUniversity,
  FaCreditCard,
  FaMoneyBillWave,
  FaShieldAlt,
  FaLock,
  FaArrowLeft,
  FaCheckCircle,
  FaShoppingBag,
  FaMapMarkerAlt,
  FaWallet,
  FaMobileAlt,
  FaRegCreditCard,
} from "react-icons/fa";

import api from "../Services/Api";
import { addNotification } from "./Notifications";
import "./Payment.css";

const paymentMethods = [
  {
    id: "UPI",
    title: "UPI",
    description: "Google Pay, PhonePe, Paytm and other UPI apps",
    icon: <FaMobileAlt />,
  },
  {
    id: "NetBanking",
    title: "Net Banking",
    description: "Pay directly through your bank",
    icon: <FaUniversity />,
  },
  {
    id: "DebitCard",
    title: "Debit Card",
    description: "Pay using your debit card",
    icon: <FaCreditCard />,
  },
  {
    id: "CreditCard",
    title: "Credit Card",
    description: "Pay using your credit card",
    icon: <FaRegCreditCard />,
  },
  {
    id: "COD",
    title: "Cash on Delivery",
    description: "Pay when your order arrives",
    icon: <FaMoneyBillWave />,
  },
];

const upiApps = [
  { id: "GooglePay", name: "Google Pay", short: "G", color: "gpay" },
  { id: "PhonePe", name: "PhonePe", short: "P", color: "phonepe" },
  { id: "Paytm", name: "Paytm", short: "P", color: "paytm" },
  { id: "OtherUPI", name: "Other UPI", short: "U", color: "otherupi" },
];

const banks = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Other Bank",
];

function getValue(object, ...keys) {
  for (const key of keys) {
    if (object?.[key] !== undefined && object?.[key] !== null) {
      return object[key];
    }
  }

  return "";
}

function getApiError(error) {
  const data = error.response?.data;

  if (typeof data === "string") {
    return data;
  }

  return (
    data?.message ||
    data?.Message ||
    error.message ||
    "Unable to place your order. Please try again."
  );
}

function Payment() {
  const navigate = useNavigate();
  const location = useLocation();

  const checkoutData = location.state || {};

  const savedUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const userId =
    checkoutData.userId ??
    savedUser?.userId ??
    savedUser?.UserId;

  const addressId =
    checkoutData.addressId ??
    checkoutData.address?.addressId ??
    checkoutData.address?.AddressId;

  const address = checkoutData.address || {};

  const [selectedMethod, setSelectedMethod] = useState("UPI");
  const [selectedUPI, setSelectedUPI] = useState("GooglePay");
  const [selectedBank, setSelectedBank] = useState("");

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  // ============================================
  // LOAD CART
  // ============================================

  useEffect(() => {
    if (!userId || !addressId) {
      navigate("/checkout", { replace: true });
      return;
    }

    let isMounted = true;

    const loadCart = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/Carts/${userId}`);

        const data = response.data?.data ?? response.data;

        if (isMounted) {
          setCart(data?.items ?? data?.Items ?? []);
        }
      } catch (err) {
        console.error("Cart loading error:", err);

        if (isMounted) {
          setError(getApiError(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      isMounted = false;
    };
  }, [userId, addressId, navigate]);

  // ============================================
  // PRICE CALCULATION
  // ============================================

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const quantity =
        Number(getValue(item, "quantity", "Quantity")) || 0;

      const unitPrice =
        Number(getValue(item, "unitPrice", "UnitPrice")) || 0;

      const itemSubtotal =
        Number(getValue(item, "subTotal", "SubTotal")) ||
        quantity * unitPrice;

      return sum + itemSubtotal;
    }, 0);
  }, [cart]);

  const deliveryCharge =
    subtotal >= 499 || subtotal === 0 ? 0 : 40;

  const totalAmount = subtotal + deliveryCharge;

  // ============================================
  // COD ORDER PLACEMENT
  // ============================================

  const handlePlaceOrder = async () => {
    setError("");

    if (placingOrder) return;

    if (!userId || !addressId) {
      setError(
        "Delivery address is missing. Please return to Checkout."
      );
      return;
    }

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    // COD flow
    if (selectedMethod === "COD") {
      try {
        setPlacingOrder(true);

        const response = await api.post(
          "/Orders/cash-on-delivery",
          {
            userId: Number(userId),
            addressId: Number(addressId),
          }
        );

        const result = response.data?.data ?? response.data;

        // Read OrderId from backend response.
        const createdOrderId =
          result?.orderId ??
          result?.OrderId ??
          result?.id ??
          result?.Id;

        if (!createdOrderId) {
          throw new Error(
            "The server did not return an Order ID."
          );
        }

        // Save notification after successful order creation.
        addNotification({
          title: "Order Placed Successfully",
          message: `Your order #${createdOrderId} has been placed successfully.`,
          type: "order",
          link: `/order/${createdOrderId}`,
        });

        // FIX: Use createdOrderId, not orderId.
        navigate(`/order/${createdOrderId}`, {
          state: {
            order: result,
            paymentMethod: "COD",
          },
        });
      } catch (err) {
        console.error("Order placement error:", err);

        setError(getApiError(err));
      } finally {
        setPlacingOrder(false);
      }

      return;
    }

    // ============================================
    // RAZORPAY ONLINE PAYMENT
    // ============================================

    try {
      setPlacingOrder(true);

      // Load Razorpay checkout script.
      const loadRazorpayScript = () => {
        return new Promise((resolve) => {
          if (window.Razorpay) {
            resolve(true);
            return;
          }

          const script = document.createElement("script");

          script.src =
            "https://checkout.razorpay.com/v1/checkout.js";

          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);

          document.body.appendChild(script);
        });
      };

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          "Unable to load Razorpay. Please try again."
        );
      }

      // Create Razorpay order on backend.
      const orderResponse = await api.post(
        "/Payments/create-order",
        {
          userId: Number(userId),
          addressId: Number(addressId),
        }
      );

      const paymentData =
        orderResponse.data?.data ?? orderResponse.data;

      const paymentAttemptId =
        paymentData?.paymentAttemptId ??
        paymentData?.PaymentAttemptId;

      const razorpayOrderId =
        paymentData?.gatewayOrderId ??
        paymentData?.GatewayOrderId ??
        paymentData?.razorpayOrderId;

      const keyId =
        paymentData?.keyId ??
        paymentData?.KeyId;

      const amount =
        paymentData?.amount ??
        paymentData?.Amount;

      const currency =
        paymentData?.currency ??
        paymentData?.Currency ??
        "INR";

      if (
        !paymentAttemptId ||
        !razorpayOrderId ||
        !keyId ||
        !amount
      ) {
        throw new Error(
          "Invalid payment order response from server."
        );
      }

      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: "FreshCart",
        description: "Grocery Order Payment",
        order_id: razorpayOrderId,

        prefill: {
          name:
            paymentData.customerName ||
            savedUser?.fullName ||
            "",
          email:
            paymentData.customerEmail ||
            savedUser?.email ||
            "",
          contact:
            paymentData.customerPhone ||
            "",
        },

        notes: {
          paymentAttemptId: String(paymentAttemptId),
          paymentMethod: selectedMethod,
          selectedUPI: selectedUPI,
          selectedBank: selectedBank,
        },

        theme: {
          color: "#16a34a",
        },

        handler: async function (razorpayResponse) {
          try {
            // Verify payment on backend.
            const verifyResponse = await api.post(
              "/Payments/verify",
              {
                paymentAttemptId: paymentAttemptId,
                razorpayOrderId:
                  razorpayResponse.razorpay_order_id,
                razorpayPaymentId:
                  razorpayResponse.razorpay_payment_id,
                razorpaySignature:
                  razorpayResponse.razorpay_signature,
              }
            );

            const verifyResult =
              verifyResponse.data?.data ??
              verifyResponse.data;

            const verifiedOrderId =
              verifyResult?.orderId ??
              verifyResult?.OrderId;

            if (!verifiedOrderId) {
              throw new Error(
                "Payment was verified but the order ID was not returned."
              );
            }

            addNotification({
              title: "Payment Successful",
              message:
                `Your order #${verifiedOrderId} has been placed successfully.`,
              type: "order",
              link: `/order/${verifiedOrderId}`,
            });

            navigate(`/order/${verifiedOrderId}`, {
              state: {
                order: verifyResult,
                paymentMethod: selectedMethod,
              },
            });
          } catch (verificationError) {
            console.error(
              "Payment verification error:",
              verificationError
            );

            setError(
              "Payment was submitted, but order confirmation needs attention. Please contact support with your payment reference: " +
                razorpayResponse.razorpay_payment_id
            );

            setPlacingOrder(false);
          }
        },

        modal: {
          ondismiss: function () {
            setPlacingOrder(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        console.error(
          "Razorpay payment failed:",
          response.error
        );

        setError(
          response.error?.description ||
            "Payment failed. Please try again."
        );

        setPlacingOrder(false);
      });

      razorpay.open();

    } catch (err) {
      console.error("Online payment error:", err);

      setError(getApiError(err));
      setPlacingOrder(false);
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (loading) {
    return (
      <div className="payment-loading">
        <div className="payment-spinner"></div>
        <p>Preparing your payment...</p>
      </div>
    );
  }

  // ============================================
  // UI
  // ============================================

  return (
    <div className="payment-page">
      <div className="payment-container">

        <div className="payment-heading">

          <button
            type="button"
            className="payment-back-button"
            onClick={() => navigate("/checkout")}
          >
            <FaArrowLeft /> Back to Checkout
          </button>

          <span className="payment-eyebrow">
            FRESHCART SECURE CHECKOUT
          </span>

          <h1>Choose Your Payment Method</h1>

          <p>
            Select a convenient payment option to complete your grocery order.
          </p>

        </div>

        <div className="payment-progress">

          <div className="payment-step completed">
            <span><FaCheckCircle /></span>
            <small>Delivery</small>
          </div>

          <div className="payment-progress-line active"></div>

          <div className="payment-step active">
            <span>2</span>
            <small>Payment</small>
          </div>

          <div className="payment-progress-line"></div>

          <div className="payment-step">
            <span>3</span>
            <small>Confirmation</small>
          </div>

        </div>

        <div className="payment-layout">

          <section className="payment-method-section">

            <div className="payment-section-heading">

              <div className="payment-heading-icon">
                <FaWallet />
              </div>

              <div>
                <h2>Payment options</h2>
                <p>Choose how you would like to pay.</p>
              </div>

            </div>

            <div className="payment-method-list">

              {paymentMethods.map((method) => (
                <button
                  type="button"
                  key={method.id}
                  className={`payment-method-card ${
                    selectedMethod === method.id ? "selected" : ""
                  }`}
                  onClick={() => {
                    setSelectedMethod(method.id);
                    setError("");
                  }}
                >
                  <span className="payment-method-icon">
                    {method.icon}
                  </span>

                  <span className="payment-method-info">
                    <strong>{method.title}</strong>
                    <small>{method.description}</small>
                  </span>

                  <span className="payment-radio">
                    {selectedMethod === method.id && (
                      <span className="payment-radio-inner"></span>
                    )}
                  </span>

                </button>
              ))}

            </div>

            {/* UPI */}

            {selectedMethod === "UPI" && (
              <div className="payment-option-panel">

                <h3>Choose your UPI app</h3>

                <p className="payment-panel-description">
                  Select your preferred UPI application.
                </p>

                <div className="upi-app-grid">

                  {upiApps.map((app) => (
                    <button
                      type="button"
                      key={app.id}
                      className={`upi-app-card ${
                        selectedUPI === app.id ? "selected" : ""
                      }`}
                      onClick={() => setSelectedUPI(app.id)}
                    >
                      <span className={`upi-app-logo ${app.color}`}>
                        {app.short}
                      </span>

                      <strong>{app.name}</strong>

                      {selectedUPI === app.id && (
                        <FaCheckCircle className="upi-selected-check" />
                      )}
                    </button>
                  ))}

                </div>

                <div className="payment-gateway-notice">
                  <FaShieldAlt />

                  <div>
                    <strong>Secure UPI payment</strong>

                    <p>
                      Your selected UPI app will be opened through
                      the payment gateway. No UPI PIN is collected
                      by FreshCart.
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* NET BANKING */}

            {selectedMethod === "NetBanking" && (
              <div className="payment-option-panel">

                <h3>Select your bank</h3>

                <p className="payment-panel-description">
                  Choose your bank for Net Banking.
                </p>

                <select
                  className="payment-bank-select"
                  value={selectedBank}
                  onChange={(event) =>
                    setSelectedBank(event.target.value)
                  }
                >
                  <option value="">Select your bank</option>

                  {banks.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}

                </select>

                <div className="payment-gateway-notice">
                  <FaUniversity />

                  <div>
                    <strong>Bank authentication</strong>

                    <p>
                      You will be redirected to your bank's secure
                      payment page through the gateway.
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* DEBIT / CREDIT CARD */}

            {(selectedMethod === "DebitCard" ||
              selectedMethod === "CreditCard") && (
              <div className="payment-option-panel">

                <div className="card-form-heading">

                  <div>
                    <h3>
                      {selectedMethod === "DebitCard"
                        ? "Debit Card"
                        : "Credit Card"} payment
                    </h3>

                    <p className="payment-panel-description">
                      Secure card entry will be provided by Razorpay.
                    </p>
                  </div>

                  <FaCreditCard />

                </div>

                <div className="card-preview">

                  <div className="card-preview-top">
                    <span>FRESHCART</span>
                    <FaCreditCard />
                  </div>

                  <div className="card-preview-number">
                    •••• •••• •••• ••••
                  </div>

                  <div className="card-preview-bottom">
                    <span>CARDHOLDER</span>
                    <span>MM/YY</span>
                  </div>

                </div>

                <div className="payment-gateway-notice">
                  <FaLock />

                  <div>
                    <strong>Secure card payment</strong>

                    <p>
                      Card details are entered through the payment
                      gateway, not stored by FreshCart.
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* COD */}

            {selectedMethod === "COD" && (
              <div className="payment-option-panel cod-panel">

                <div className="cod-icon">
                  <FaMoneyBillWave />
                </div>

                <div>
                  <h3>Cash on Delivery</h3>

                  <p className="payment-panel-description">
                    Pay the delivery person when your groceries arrive.
                  </p>

                  <div className="payment-cod-notice">
                    <FaCheckCircle />
                    COD is available for this order.
                  </div>
                </div>

              </div>
            )}

            {error && (
              <div className="payment-error">
                {error}
              </div>
            )}

          </section>

          {/* ORDER SUMMARY */}

          <aside className="payment-summary">

            <div className="payment-summary-header">

              <h2>Order Summary</h2>

              <span>
                <FaShoppingBag /> {cart.length} items
              </span>

            </div>

            <div className="payment-address-box">

              <div className="payment-address-title">
                <FaMapMarkerAlt />
                <strong>Delivering to</strong>
              </div>

              <p>
                {getValue(address, "addressLine", "AddressLine")}
              </p>

              <p>
                {[
                  getValue(address, "city", "City"),
                  getValue(address, "state", "State"),
                  getValue(address, "postalCode", "PostalCode"),
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>

            </div>

            <div className="payment-summary-items">

              {cart.map((item, index) => {
                const itemId =
                  getValue(item, "cartItemId", "CartItemId") ||
                  `${getValue(item, "productId", "ProductId")}-${index}`;

                const name =
                  getValue(item, "productName", "ProductName") ||
                  "Product";

                const quantity =
                  Number(getValue(item, "quantity", "Quantity")) || 0;

                const price =
                  Number(getValue(item, "unitPrice", "UnitPrice")) || 0;

                const itemTotal =
                  Number(getValue(item, "subTotal", "SubTotal")) ||
                  quantity * price;

                return (
                  <div
                    className="payment-summary-item"
                    key={itemId}
                  >
                    <div>
                      <strong>{name}</strong>
                      <small>Quantity: {quantity}</small>
                    </div>

                    <span>₹{itemTotal.toFixed(2)}</span>
                  </div>
                );
              })}

            </div>

            <div className="payment-price-row">
              <span>Subtotal</span>
              <strong>₹{subtotal.toFixed(2)}</strong>
            </div>

            <div className="payment-price-row">
              <span>Delivery charge</span>

              <strong>
                {deliveryCharge === 0
                  ? "FREE"
                  : `₹${deliveryCharge.toFixed(2)}`}
              </strong>
            </div>

            <div className="payment-total-row">
              <span>Total amount</span>
              <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>

            <button
              type="button"
              className="payment-place-order-button"
              onClick={handlePlaceOrder}
              disabled={placingOrder || cart.length === 0}
            >
              {placingOrder
                ? "Processing..."
                : selectedMethod === "COD"
                ? <>Confirm Order <FaCheckCircle /></>
                : <>Continue to Payment <FaLock /></>}
            </button>

            <div className="payment-security-note">
              <FaShieldAlt />
              Secure payment options
            </div>

          </aside>

        </div>
      </div>
    </div>
  );
}

export default Payment;
