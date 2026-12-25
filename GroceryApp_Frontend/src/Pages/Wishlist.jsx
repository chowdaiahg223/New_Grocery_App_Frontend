
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaHeart,
  FaShoppingCart,
  FaTrash,
  FaArrowRight,
  FaLeaf,
  FaShoppingBag,
  FaRegHeart,
  FaCheckCircle,
  FaExclamationCircle
} from "react-icons/fa";

import api from "../Services/Api";
import "./Wishlist.css";

const WISHLIST_KEY = "freshcart_wishlist";

function getProductId(product) {
  return product?.productId ?? product?.ProductId;
}

function getProductName(product) {
  return product?.productName ?? product?.ProductName ?? "Product";
}

function getProductPrice(product) {
  return Number(
    product?.discountPrice ??
    product?.DiscountPrice ??
    product?.price ??
    product?.Price ??
    0
  );
}

function getProductImage(product) {
  return (
    product?.imageUrl ??
    product?.ImageUrl ??
    "https://placehold.co/300x250/eaf5e6/438f37?text=FreshCart"
  );
}

function getProductStock(product) {
  return Number(product?.stock ?? product?.Stock ?? 0);
}

function Wishlist() {
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [addingProduct, setAddingProduct] = useState(null);

  // Load wishlist from localStorage
  const loadWishlist = useCallback(() => {
    try {
      const savedWishlist = JSON.parse(
        localStorage.getItem(WISHLIST_KEY) || "[]"
      );

      setWishlist(Array.isArray(savedWishlist) ? savedWishlist : []);
    } catch {
      setWishlist([]);
      localStorage.removeItem(WISHLIST_KEY);
    }
  }, []);

  useEffect(() => {
    loadWishlist();

    const handleWishlistUpdate = () => loadWishlist();

    window.addEventListener("wishlistUpdated", handleWishlistUpdate);
    window.addEventListener("storage", handleWishlistUpdate);

    return () => {
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
      window.removeEventListener("storage", handleWishlistUpdate);
    };
  }, [loadWishlist]);

  // Save wishlist
  const saveWishlist = (updatedWishlist) => {
    setWishlist(updatedWishlist);
    localStorage.setItem(
      WISHLIST_KEY,
      JSON.stringify(updatedWishlist)
    );

    window.dispatchEvent(new Event("wishlistUpdated"));
  };

  // Remove product
  const removeFromWishlist = (productId) => {
    const updatedWishlist = wishlist.filter(
      (product) => String(getProductId(product)) !== String(productId)
    );

    saveWishlist(updatedWishlist);

    setMessage("Product removed from your wishlist.");
    setMessageType("success");
  };

  // Clear wishlist
  const clearWishlist = () => {
    if (wishlist.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to clear your wishlist?"
    );

    if (confirmed) {
      saveWishlist([]);
      setMessage("Your wishlist has been cleared.");
      setMessageType("success");
    }
  };

  // Add product to cart
  const addToCart = async (product) => {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user?.userId && !user?.UserId) {
      navigate("/login");
      return;
    }

    const userId = user.userId ?? user.UserId;
    const productId = getProductId(product);

    if (!productId) {
      setMessage("Invalid product information.");
      setMessageType("error");
      return;
    }

    if (getProductStock(product) <= 0) {
      setMessage("This product is currently out of stock.");
      setMessageType("error");
      return;
    }

    try {
      setAddingProduct(productId);

      await api.post("/Carts/items", {
        userId: Number(userId),
        productId: Number(productId),
        quantity: 1
      });

      setMessage(`${getProductName(product)} added to your cart.`);
      setMessageType("success");

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Add to cart error:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to add this product to your cart."
      );

      setMessageType("error");
    } finally {
      setAddingProduct(null);
    }
  };

  const totalItems = wishlist.length;

  const totalValue = wishlist.reduce(
    (total, product) => total + getProductPrice(product),
    0
  );

  return (
    <div className="wishlist-page">

      {/* Hero Section */}
      <section className="wishlist-hero">
        <div className="container">
          <div className="wishlist-hero-content">
            <div>
              <span className="wishlist-hero-tag">
                <FaHeart /> Your Favourite Products
              </span>

              <h1>My Wishlist</h1>

              <p>
                Keep your favourite groceries in one place
                and add them to your cart whenever you need.
              </p>

              <div className="wishlist-breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <strong>Wishlist</strong>
              </div>
            </div>

            <div className="wishlist-hero-icon">
              <FaHeart />
            </div>
          </div>
        </div>
      </section>

      {/* Main Wishlist */}
      <section className="wishlist-main">
        <div className="container">

          {/* Summary */}
          <div className="wishlist-summary">
            <div className="wishlist-summary-item">
              <div className="wishlist-summary-icon">
                <FaHeart />
              </div>

              <div>
                <span>Saved Products</span>
                <h3>{totalItems}</h3>
              </div>
            </div>

            <div className="wishlist-summary-item">
              <div className="wishlist-summary-icon price-icon">
                <FaShoppingBag />
              </div>

              <div>
                <span>Total Product Value</span>
                <h3>₹{totalValue.toFixed(2)}</h3>
              </div>
            </div>

            {wishlist.length > 0 && (
              <button
                className="wishlist-clear-btn"
                onClick={clearWishlist}
              >
                <FaTrash /> Clear Wishlist
              </button>
            )}
          </div>

          {/* Message */}
          {message && (
            <div className={`wishlist-message ${messageType}`}>
              {messageType === "success" ? (
                <FaCheckCircle />
              ) : (
                <FaExclamationCircle />
              )}

              <span>{message}</span>

              <button
                type="button"
                onClick={() => setMessage("")}
                aria-label="Close message"
              >
                ×
              </button>
            </div>
          )}

          {/* Wishlist Heading */}
          <div className="wishlist-section-heading">
            <div>
              <span>YOUR COLLECTION</span>
              <h2>Favourite Products</h2>
            </div>

            <Link to="/products" className="wishlist-continue-btn">
              Continue Shopping <FaArrowRight />
            </Link>
          </div>

          {/* Empty Wishlist */}
          {wishlist.length === 0 ? (
            <div className="wishlist-empty">
              <div className="wishlist-empty-icon">
                <FaRegHeart />
              </div>

              <h3>Your Wishlist is Empty!</h3>

              <p>
                You haven't saved any products yet.
                Explore our grocery collection and add your favourites.
              </p>

              <Link to="/products" className="wishlist-shop-btn">
                <FaShoppingCart /> Explore Products
              </Link>
            </div>
          ) : (

            /* Wishlist Products */
            <div className="row g-4">
              {wishlist.map((product) => {
                const productId = getProductId(product);
                const stock = getProductStock(product);
                const price = getProductPrice(product);

                return (
                  <div
                    className="col-sm-6 col-lg-4 col-xl-3"
                    key={productId}
                  >
                    <div className="wishlist-product-card">

                      <button
                        type="button"
                        className="wishlist-remove-btn"
                        onClick={() => removeFromWishlist(productId)}
                        title="Remove from wishlist"
                        aria-label={`Remove ${getProductName(product)}`}
                      >
                        <FaTrash />
                      </button>

                      <Link
                        to={`/products`}
                        className="wishlist-product-image"
                      >
                        <img
                          src={getProductImage(product)}
                          alt={getProductName(product)}
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://placehold.co/300x250/eaf5e6/438f37?text=FreshCart";
                          }}
                        />
                      </Link>

                      <div className="wishlist-product-details">

                        <span className="wishlist-product-category">
                          <FaLeaf /> FreshCart Selection
                        </span>

                        <h4>{getProductName(product)}</h4>

                        <div className="wishlist-product-price">
                          ₹{price.toFixed(2)}
                        </div>

                        <div className={`wishlist-stock ${stock > 0 ? "available" : "unavailable"}`}>
                          {stock > 0 ? "In Stock" : "Out of Stock"}
                        </div>

                        <button
                          type="button"
                          className="wishlist-cart-btn"
                          disabled={stock <= 0 || addingProduct === productId}
                          onClick={() => addToCart(product)}
                        >
                          <FaShoppingCart />

                          {addingProduct === productId
                            ? "Adding..."
                            : stock > 0
                              ? "Add to Cart"
                              : "Out of Stock"}
                        </button>

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Banner */}
          {wishlist.length > 0 && (
            <div className="wishlist-bottom-banner">
              <div className="wishlist-banner-icon">
                <FaLeaf />
              </div>

              <div>
                <h4>Love Fresh Products?</h4>
                <p>
                  Discover more everyday grocery essentials at FreshCart.
                </p>
              </div>

              <Link to="/products">
                Explore More <FaArrowRight />
              </Link>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}

export default Wishlist;