import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FaShoppingCart,
  FaTrash,
  FaPlus,
  FaMinus,
  FaArrowLeft,
  FaLeaf,
  FaShoppingBag,
  FaTruck,
  FaShieldAlt,
  FaRedo,
  FaBoxOpen
} from 'react-icons/fa';

import api from '../Services/Api';
import './Auth.css';

function Cart() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  // Get cart item properties
  const getItemId = (item) =>
    item.cartItemId ?? item.CartItemId;

  const getProductId = (item) =>
    item.productId ?? item.ProductId;

  const getProductName = (item) =>
    item.productName || item.ProductName || 'Fresh Product';

  const getImage = (item) =>
    item.imageUrl ||
    item.ImageUrl ||
    'https://placehold.co/300x250?text=FreshCart';

  const getQuantity = (item) =>
    Number(item.quantity ?? item.Quantity ?? 1);

  const getPrice = (item) =>
    Number(item.unitPrice ?? item.UnitPrice ?? 0);

  const getSubtotal = (item) =>
    getQuantity(item) * getPrice(item);

  // Fetch cart from database
  const fetchCart = useCallback(async () => {
    if (!user?.userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await api.get(`/Carts/${user.userId}`);

      const data = response.data;

      const items = data.items ?? data.Items ?? [];

      setCartItems(items);

    } catch (err) {
      console.error('Cart API Error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load your cart. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Update quantity
  const updateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return;

    const itemId = getItemId(item);

    try {
      setUpdatingId(itemId);

      await api.put(`/Carts/items/${itemId}`, {
        userId: user.userId,
        quantity: newQuantity
      });

      await fetchCart();

    } catch (err) {
      console.error('Update Quantity Error:', err);

      alert(
        err.response?.data?.message ||
        'Unable to update product quantity.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Remove product
  const removeItem = async (item) => {
    const itemId = getItemId(item);

    try {
      setUpdatingId(itemId);

      await api.delete(
        `/Carts/items/${itemId}?userId=${user.userId}`
      );

      setCartItems(previous =>
        previous.filter(
          current => String(getItemId(current)) !== String(itemId)
        )
      );

    } catch (err) {
      console.error('Remove Cart Item Error:', err);

      alert(
        err.response?.data?.message ||
        'Unable to remove product from cart.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Clear entire cart
  const clearCart = async () => {
    if (cartItems.length === 0) return;

    const confirmed = window.confirm(
      'Are you sure you want to remove all products from your cart?'
    );

    if (!confirmed) return;

    try {
      setLoading(true);

      await api.delete(`/Carts/${user.userId}/clear`);

      setCartItems([]);

      alert('Your cart has been cleared.');

    } catch (err) {
      console.error('Clear Cart Error:', err);

      alert(
        err.response?.data?.message ||
        'Unable to clear your cart.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals
  const subtotal = cartItems.reduce(
    (total, item) => total + getSubtotal(item),
    0
  );

  const deliveryCharge = subtotal === 0 || subtotal >= 499 ? 0 : 40;

  const totalAmount = subtotal + deliveryCharge;

  const totalQuantity = cartItems.reduce(
    (total, item) => total + getQuantity(item),
    0
  );

  // Login screen
  if (!user?.userId) {
    return (
      <div className="cart-login-page">
        <div className="cart-login-card">
          <FaShoppingCart className="cart-login-icon" />

          <h2>Please Login First</h2>

          <p>
            Login to your FreshCart account to view and manage
            your shopping cart.
          </p>

          <button onClick={() => navigate('/login')}>
            Login Now
          </button>

          <Link to="/products">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">

      {/* Page Header */}
      <div className="cart-header">
        <div>
          <span className="cart-header-tag">
            <FaLeaf /> FreshCart Shopping
          </span>

          <h1>My Shopping Cart</h1>

          <p>
            Fresh products, delivered right to your doorstep.
          </p>
        </div>

        <div className="cart-header-icon">
          <FaShoppingBag />
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="cart-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Shopping Cart</span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="cart-loading">
          <div className="spinner-border text-success" />
          <p>Loading your fresh cart...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="cart-error">
          <p>{error}</p>

          <button onClick={fetchCart}>
            <FaRedo /> Try Again
          </button>
        </div>
      )}

      {/* Empty Cart */}
      {!loading && !error && cartItems.length === 0 && (
        <div className="empty-cart">
          <div className="empty-cart-icon">
            <FaShoppingCart />
          </div>

          <h2>Your Cart is Empty!</h2>

          <p>
            You haven't added any products yet.
            Explore our fresh groceries and start shopping.
          </p>

          <Link to="/products" className="shop-now-btn">
            <FaShoppingBag /> Start Shopping
          </Link>
        </div>
      )}

      {/* Cart Content */}
      {!loading && !error && cartItems.length > 0 && (
        <div className="cart-layout">

          {/* Cart Products */}
          <div className="cart-products-section">

            <div className="cart-products-heading">
              <div>
                <h2>Cart Items</h2>
                <p>
                  {totalQuantity} items in your cart
                </p>
              </div>

              <button
                className="clear-cart-btn"
                onClick={clearCart}
              >
                <FaTrash /> Clear Cart
              </button>
            </div>

            {cartItems.map(item => {
              const itemId = getItemId(item);
              const quantity = getQuantity(item);
              const price = getPrice(item);
              const isUpdating =
                String(updatingId) === String(itemId);

              return (
                <div
                  className="cart-product-card"
                  key={itemId}
                >

                  {/* Product Image */}
                  <div className="cart-product-image">
                    <img
                      src={getImage(item)}
                      alt={getProductName(item)}
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://placehold.co/300x250?text=Product';
                      }}
                    />
                  </div>

                  {/* Product Information */}
                  <div className="cart-product-info">

                    <span className="cart-fresh-label">
                      <FaLeaf /> Fresh Quality
                    </span>

                    <h3>{getProductName(item)}</h3>

                    <p>
                      {item.description ||
                       item.Description ||
                       'Quality grocery product'}
                    </p>

                    <div className="cart-product-price">
                      ₹{price.toFixed(2)}
                      <span> / item</span>
                    </div>

                    {/* Quantity */}
                    <div className="cart-product-actions">

                      <div className="quantity-control">

                        <button
                          disabled={quantity <= 1 || isUpdating}
                          onClick={() =>
                            updateQuantity(item, quantity - 1)
                          }
                          aria-label="Decrease quantity"
                        >
                          <FaMinus />
                        </button>

                        <span>{quantity}</span>

                        <button
                          disabled={isUpdating}
                          onClick={() =>
                            updateQuantity(item, quantity + 1)
                          }
                          aria-label="Increase quantity"
                        >
                          <FaPlus />
                        </button>

                      </div>

                      <button
                        className="remove-item-btn"
                        disabled={isUpdating}
                        onClick={() => removeItem(item)}
                      >
                        <FaTrash /> Remove
                      </button>

                    </div>

                  </div>

                  {/* Item Total */}
                  <div className="cart-item-total">
                    <span>Subtotal</span>

                    <strong>
                      ₹{getSubtotal(item).toFixed(2)}
                    </strong>
                  </div>

                </div>
              );
            })}

            {/* Continue Shopping */}
            <Link to="/products" className="continue-shopping">
              <FaArrowLeft /> Continue Shopping
            </Link>

          </div>

          {/* Order Summary */}
          <aside className="cart-summary">

            <h2>Order Summary</h2>

            <div className="summary-item">
              <span>Items ({totalQuantity})</span>
              <strong>₹{subtotal.toFixed(2)}</strong>
            </div>

            <div className="summary-item">
              <span>Delivery Charge</span>

              <strong>
                {deliveryCharge === 0
                  ? 'FREE'
                  : `₹${deliveryCharge.toFixed(2)}`}
              </strong>
            </div>

            <div className="summary-delivery-note">
              {subtotal >= 499
                ? 'Congratulations! You have free delivery.'
                : `Add ₹${(499 - subtotal).toFixed(2)} more for free delivery.`}
            </div>

            <div className="summary-divider" />

            <div className="summary-total">
              <span>Total Amount</span>
              <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>

            <button
  className="checkout-btn"
  onClick={() => navigate('/checkout')}
  disabled={cartItems.length === 0}
>
  Proceed to Checkout
  <FaShoppingCart />
</button>

            <div className="cart-benefits">

              <div>
                <FaTruck />
                <span>Fresh delivery</span>
              </div>

              <div>
                <FaShieldAlt />
                <span>Secure shopping</span>
              </div>

              <div>
                <FaLeaf />
                <span>Quality groceries</span>
              </div>

            </div>

          </aside>

        </div>
      )}

      {/* Bottom Banner */}
      <div className="cart-bottom-banner">
        <FaLeaf />

        <div>
          <h3>Fresh Choices, Happy Living!</h3>
          <p>Thank you for shopping with FreshCart.</p>
        </div>
      </div>

    </div>
  );
}

export default Cart;
