
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { addNotification } from './Notifications';

import {
  FaMapMarkerAlt,
  FaPlus,
  FaShoppingBag,
  FaTruck,
  FaShieldAlt,
  FaCheckCircle,
  FaArrowLeft,
  FaCreditCard,
  FaBoxOpen,
  FaStar
} from 'react-icons/fa';

import api from '../Services/Api';
import './Checkout.css';

function Checkout() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const userId = user?.userId ?? user?.UserId;

  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [error, setError] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [addressForm, setAddressForm] = useState({
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: false
  });

  // Support camelCase and PascalCase API responses.
  const getValue = (obj, camel, pascal) => {
    return obj?.[camel] ?? obj?.[pascal];
  };

  // Load cart and saved addresses.
  const fetchCheckoutData = useCallback(async () => {
    if (!userId) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const [cartResponse, addressResponse] = await Promise.all([
        api.get(`/Carts/${userId}`),
        api.get(`/Addresses/user/${userId}`)
      ]);

      const cartData = cartResponse.data?.data ?? cartResponse.data;
      const addressData = addressResponse.data?.data ?? addressResponse.data;

      const cartItems =
        cartData?.items ??
        cartData?.Items ??
        [];

      const addressList = Array.isArray(addressData)
        ? addressData
        : [];

      setCart(cartItems);
      setAddresses(addressList);

      if (addressList.length > 0) {
        const defaultAddress =
          addressList.find(
            address =>
              address.isDefault || address.IsDefault
          ) || addressList[0];

        const defaultId =
          defaultAddress.addressId ??
          defaultAddress.AddressId;

        setSelectedAddressId(String(defaultId));
      } else {
        setSelectedAddressId('');
      }
    } catch (err) {
      console.error('Checkout loading error:', err);

      setError(
        typeof err.response?.data === 'string'
          ? err.response.data
          : 'Unable to load checkout details. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [userId, navigate]);

  useEffect(() => {
    fetchCheckoutData();
  }, [fetchCheckoutData]);

  // Calculate subtotal.
  const subtotal = cart.reduce((total, item) => {
    const quantity = Number(
      getValue(item, 'quantity', 'Quantity') || 0
    );

    const price = Number(
      getValue(item, 'unitPrice', 'UnitPrice') || 0
    );

    const itemSubtotal =
      getValue(item, 'subTotal', 'SubTotal') ??
      quantity * price;

    return total + Number(itemSubtotal || 0);
  }, 0);

  // Delivery charge.
  const deliveryFee =
    subtotal >= 499 || subtotal === 0 ? 0 : 40;

  const grandTotal = subtotal + deliveryFee;

  // Handle address form inputs.
  const handleAddressChange = (e) => {
    const { name, value, type, checked } = e.target;

    setAddressForm(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Add new delivery address.
  const handleAddAddress = async (e) => {
    e.preventDefault();

    try {
      setSavingAddress(true);
      setError('');

      const payload = {
        userId: Number(userId),
        addressLine: addressForm.addressLine.trim(),
        city: addressForm.city.trim(),
        state: addressForm.state.trim(),
        postalCode: addressForm.postalCode.trim(),
        isDefault: addressForm.isDefault
      };

      const response = await api.post('/Addresses', payload);

      const newAddress = response.data?.data ?? response.data;

      const newAddressId =
        newAddress?.addressId ??
        newAddress?.AddressId;

      await fetchCheckoutData();

      if (newAddressId) {
        setSelectedAddressId(String(newAddressId));
      }

      setAddressForm({
        addressLine: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false
      });

      setShowAddressForm(false);
    } catch (err) {
      console.error('Address save error:', err);

      setError(
        typeof err.response?.data === 'string'
          ? err.response.data
          : 'Unable to save delivery address. Please try again.'
      );
    } finally {
      setSavingAddress(false);
    }
  };

  // Place order and navigate to Order Details.
  const handlePlaceOrder = async () => {
    if (!userId) {
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    if (!selectedAddressId) {
      setError('Please select a delivery address.');
      return;
    }

    try {
      setPlacingOrder(true);
      setError('');

      const response = await api.post('/Orders', {
        userId: Number(userId),
        addressId: Number(selectedAddressId)
      });

      // Support direct and wrapped API responses.
      const orderData = response.data?.data ?? response.data;

      const createdOrderId =
        orderData?.orderId ??
        orderData?.OrderId ??
        orderData?.id;

      if (!createdOrderId) {
        throw new Error(
          'Order was submitted, but the server did not return an Order ID.'
        );
      }

      // ADD NOTIFICATION AFTER SUCCESSFUL ORDER CREATION.
      addNotification({
        title: 'Order Placed Successfully',
        message: `Your order #${createdOrderId} has been placed successfully.`,
        type: 'order',
        link: `/order/${createdOrderId}`
      });

      // Navigate to Order Details page.
      navigate(`/order/${createdOrderId}`, {
        state: {
          orderId: createdOrderId,
          order: orderData
        }
      });

    } catch (err) {
      console.error('Order placement error:', err);

      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === 'string'
          ? err.response.data
          : err.message) ||
        'Unable to place your order. Please try again.'
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // Loading screen.
  if (loading) {
    return (
      <div className="checkout-loading">
        <div className="checkout-spinner"></div>
        <h3>Loading checkout...</h3>
        <p>Please wait while we prepare your order.</p>
      </div>
    );
  }

  // Login screen.
  if (!userId) {
    return (
      <div className="checkout-empty">
        <FaBoxOpen />
        <h2>Please Login</h2>
        <p>Login to continue your checkout.</p>

        <Link to="/login" className="checkout-primary-btn">
          Login
        </Link>
      </div>
    );
  }

  // Empty cart screen.
  if (cart.length === 0) {
    return (
      <div className="checkout-empty">
        <FaShoppingBag />
        <h2>Your Cart is Empty</h2>
        <p>Add products before proceeding to checkout.</p>

        <Link to="/products" className="checkout-primary-btn">
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">

        <div className="checkout-heading">
          <div>
            <span className="checkout-tag">
              FRESHCART CHECKOUT
            </span>

            <h1>Complete Your Order</h1>

            <p>
              Review your products and delivery address.
            </p>
          </div>

          <Link to="/cart" className="back-cart-link">
            <FaArrowLeft />
            Back to Cart
          </Link>
        </div>

        {error && (
          <div className="checkout-alert">
            {error}
          </div>
        )}

        <div className="checkout-layout">

          <main className="checkout-main">

            {/* Delivery Address */}
            <section className="checkout-section">

              <div className="section-heading">
                <div className="section-icon">
                  <FaMapMarkerAlt />
                </div>

                <div>
                  <h2>Delivery Address</h2>
                  <p>
                    Select your preferred delivery location.
                  </p>
                </div>
              </div>

              {addresses.length > 0 ? (
                <div className="address-list">

                  {addresses.map(address => {
                    const id =
                      address.addressId ??
                      address.AddressId;

                    const selected =
                      String(selectedAddressId) === String(id);

                    const isDefault =
                      address.isDefault ||
                      address.IsDefault;

                    return (
                      <label
                        key={id}
                        className={`address-card ${
                          selected ? 'selected' : ''
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryAddress"
                          checked={selected}
                          onChange={() =>
                            setSelectedAddressId(String(id))
                          }
                        />

                        <div className="address-content">

                          <div className="address-top">
                            <strong>Delivery Address</strong>

                            {selected && (
                              <span className="selected-label">
                                <FaCheckCircle />
                                Selected
                              </span>
                            )}
                          </div>

                          <p>
                            {getValue(
                              address,
                              'addressLine',
                              'AddressLine'
                            )}
                          </p>

                          <p>
                            {getValue(address, 'city', 'City')},{' '}
                            {getValue(address, 'state', 'State')}
                          </p>

                          <p>
                            PIN Code:{' '}
                            {getValue(
                              address,
                              'postalCode',
                              'PostalCode'
                            )}
                          </p>

                          {isDefault && (
                            <span className="default-address-label">
                              <FaStar />
                              Default Address
                            </span>
                          )}

                        </div>
                      </label>
                    );
                  })}

                </div>
              ) : (
                <div className="no-address">
                  <FaMapMarkerAlt />
                  <h3>No Address Found</h3>
                  <p>Please add your delivery address.</p>
                </div>
              )}

              <button
                type="button"
                className="add-address-btn"
                onClick={() =>
                  setShowAddressForm(previous => !previous)
                }
              >
                <FaPlus />
                {showAddressForm
                  ? 'Close Form'
                  : 'Add New Address'}
              </button>

              {showAddressForm && (
                <form
                  className="address-form"
                  onSubmit={handleAddAddress}
                >
                  <h3>Add New Delivery Address</h3>

                  <div className="address-form-grid">

                    <input
                      type="text"
                      name="addressLine"
                      placeholder="House No / Street Address"
                      value={addressForm.addressLine}
                      onChange={handleAddressChange}
                      maxLength={200}
                      required
                    />

                    <input
                      type="text"
                      name="city"
                      placeholder="City"
                      value={addressForm.city}
                      onChange={handleAddressChange}
                      maxLength={100}
                      required
                    />

                    <input
                      type="text"
                      name="state"
                      placeholder="State"
                      value={addressForm.state}
                      onChange={handleAddressChange}
                      maxLength={100}
                      required
                    />

                    <input
                      type="text"
                      name="postalCode"
                      placeholder="Postal Code"
                      value={addressForm.postalCode}
                      onChange={handleAddressChange}
                      maxLength={10}
                      required
                    />

                  </div>

                  <label className="default-checkbox">
                    <input
                      type="checkbox"
                      name="isDefault"
                      checked={addressForm.isDefault}
                      onChange={handleAddressChange}
                    />

                    Set as default address
                  </label>

                  <button
                    type="submit"
                    className="save-address-btn"
                    disabled={savingAddress}
                  >
                    {savingAddress
                      ? 'Saving Address...'
                      : 'Save Address'}
                  </button>
                </form>
              )}

            </section>

            {/* Order Items */}
            <section className="checkout-section">

              <div className="section-heading">
                <div className="section-icon">
                  <FaShoppingBag />
                </div>

                <div>
                  <h2>Order Items</h2>
                  <p>
                    {cart.length} product(s) in your order.
                  </p>
                </div>
              </div>

              <div className="checkout-products">

                {cart.map((item, index) => {
                  const id =
                    getValue(item, 'cartItemId', 'CartItemId') ??
                    `${getValue(item, 'productId', 'ProductId')}-${index}`;

                  const name =
                    getValue(item, 'productName', 'ProductName') ||
                    'Grocery Product';

                  const image =
                    getValue(item, 'imageUrl', 'ImageUrl');

                  const quantity = Number(
                    getValue(item, 'quantity', 'Quantity') || 0
                  );

                  const price = Number(
                    getValue(item, 'unitPrice', 'UnitPrice') || 0
                  );

                  const total =
                    getValue(item, 'subTotal', 'SubTotal') ??
                    quantity * price;

                  return (
                    <div className="checkout-product" key={id}>

                      <div className="checkout-product-image">
                        {image && (
                          <img
                            src={image}
                            alt={name}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';

                              const fallback =
                                e.currentTarget.parentElement?.querySelector(
                                  '.checkout-image-fallback'
                                );

                              if (fallback) {
                                fallback.style.display = 'flex';
                              }
                            }}
                          />
                        )}

                        <div
                          className="checkout-image-fallback"
                          style={{
                            display: image ? 'none' : 'flex'
                          }}
                        >
                          <FaShoppingBag />
                        </div>
                      </div>

                      <div className="checkout-product-info">
                        <h3>{name}</h3>

                        <p>
                          ₹{price.toFixed(2)} × {quantity}
                        </p>
                      </div>

                      <strong className="checkout-product-price">
                        ₹{Number(total).toFixed(2)}
                      </strong>

                    </div>
                  );
                })}

              </div>

            </section>

          </main>

          {/* Order Summary */}
          <aside className="checkout-sidebar">

            <div className="order-summary">

              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>₹{subtotal.toFixed(2)}</strong>
              </div>

              <div className="summary-row">
                <span>Delivery Fee</span>

                <strong className={deliveryFee === 0 ? 'free-text' : ''}>
                  {deliveryFee === 0
                    ? 'FREE'
                    : `₹${deliveryFee.toFixed(2)}`}
                </strong>
              </div>

              <div className="free-delivery-message">
                <FaTruck />

                <span>
                  {subtotal >= 499
                    ? 'Congratulations! You have free delivery.'
                    : `Add ₹${Math.max(0, 499 - subtotal).toFixed(2)} more for free delivery.`}
                </span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total">
                <span>Total Amount</span>
                <strong>₹{grandTotal.toFixed(2)}</strong>
              </div>

              <button
                type="button"
                className="place-order-btn"
                onClick={handlePlaceOrder}
                disabled={
                  placingOrder ||
                  !selectedAddressId ||
                  addresses.length === 0
                }
              >
                {placingOrder ? (
                  'Placing Order...'
                ) : (
                  <>
                    Place Order
                    <FaCheckCircle />
                  </>
                )}
              </button>

              <div className="secure-checkout">
                <FaShieldAlt />
                Secure order processing
              </div>

              <div className="payment-info">
                <FaCreditCard />

                <div>
                  <strong>Payment Method</strong>
                  <p>
                    Payment integration can be added separately.
                  </p>
                </div>
              </div>

              <div className="checkout-delivery-info">
                <FaTruck />

                <div>
                  <strong>Delivery Information</strong>
                  <p>
                    Your order will be delivered to your selected address.
                  </p>
                </div>
              </div>

            </div>

          </aside>

        </div>
      </div>
    </div>
  );
}

export default Checkout;