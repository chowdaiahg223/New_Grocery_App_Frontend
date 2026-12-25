import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { NotificationPopup } from "../Pages/Notifications";

import {
  FaShoppingCart,
  FaUser,
  FaUserCircle,
  FaSearch,
  FaMapMarkerAlt,
  FaSignOutAlt,
  FaHeart,
  FaTachometerAlt,
  FaListAlt
} from "react-icons/fa";

import "./Navbar.css";

function Navbar() {
  const [user, setUser] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [searchText, setSearchText] = useState("");

  const navigate = useNavigate();
  const profileRef = useRef(null);

  // Check login status and listen for login/logout changes
  useEffect(() => {
    const checkLogin = () => {
      const savedUser = localStorage.getItem("user");

      try {
        setUser(savedUser ? JSON.parse(savedUser) : null);
      } catch {
        localStorage.removeItem("user");
        setUser(null);
      }
    };

    checkLogin();

    window.addEventListener("authChanged", checkLogin);

    return () => {
      window.removeEventListener("authChanged", checkLogin);
    };
  }, []);

  // Admin role check
  const isAdmin =
    String(user?.role ?? user?.Role ?? "")
      .trim()
      .toLowerCase() === "admin";

  // Close profile when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfile(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Search products - customers and guests only
  const handleSearch = (e) => {
    e.preventDefault();

    const search = searchText.trim();

    if (search && !isAdmin) {
      navigate(`/products?search=${encodeURIComponent(search)}`);
      setSearchText("");
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("user");

    setUser(null);
    setShowProfile(false);
    setSearchText("");

    window.dispatchEvent(new Event("authChanged"));

    navigate("/login");
  };

  const closeProfile = () => {
    setShowProfile(false);
  };

  const toggleProfile = () => {
    setShowProfile((previous) => !previous);
  };

  return (
    <>
      {/* TOP INFORMATION BAR */}
      <div className="top-bar">
        <div className="container-fluid px-4 d-flex justify-content-between">
          <span>
            Welcome to FreshCart - Freshness Delivered!
          </span>

          <span>
            Customer Support: +91 9876543210
          </span>
        </div>
      </div>

      {/* MAIN NAVBAR */}
      <nav className="navbar navbar-expand-lg fresh-navbar">
        <div className="container-fluid px-lg-4">

          {/* LOGO */}
          <Link className="navbar-brand" to={isAdmin ? "/admin" : "/"}>
            <span className="brand-fresh">Fresh</span>
            <span className="brand-cart">Cart</span>
            <span className="brand-icon"> 🛒</span>
          </Link>

          {/* MOBILE TOGGLE */}
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#freshNavbar"
            aria-controls="freshNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div
            className="collapse navbar-collapse"
            id="freshNavbar"
          >

            {/* SEARCH BAR - HIDE FOR ADMIN */}
            {!isAdmin && (
              <form
                className="search-box"
                onSubmit={handleSearch}
              >
                <FaSearch className="search-icon" />

                <input
                  type="search"
                  placeholder="Search fresh fruits, vegetables..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="form-control"
                />

                <button type="submit" aria-label="Search products">
                  Search
                </button>
              </form>
            )}

            {/* NAVIGATION LINKS */}
            <ul className="navbar-nav ms-auto align-items-lg-center">

              {/* CUSTOMER AND GUEST NAVIGATION */}
              {!isAdmin && (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/">
                      Home
                    </NavLink>
                  </li>

                  <li className="nav-item">
                    <NavLink className="nav-link" to="/products">
                      Products
                    </NavLink>
                  </li>

                  <li className="nav-item">
                    <NavLink className="nav-link" to="/categories">
                      Categories
                    </NavLink>
                  </li>

                  <li className="nav-item">
                    <NavLink className="nav-link" to="/about">
                      About Us
                    </NavLink>
                  </li>

                  <li className="nav-item">
                    <NavLink className="nav-link" to="/contact">
                      Contact
                    </NavLink>
                  </li>
                </>
              )}

              {/* BEFORE LOGIN */}
              {!user && (
                <>
                  {!isAdmin && (
                    <li className="nav-item">
                      <Link to="/cart" className="nav-link cart-link">
                        <FaShoppingCart />
                        <span>Cart</span>
                      </Link>
                    </li>
                  )}

                  <li className="nav-item">
                    <Link to="/login" className="login-btn">
                      <FaUser />
                      <span>Login</span>
                    </Link>
                  </li>
                </>
              )}

              {/* AFTER LOGIN */}
              {user && (
                <li className="nav-item profile-dropdown">
                  <div className="customer-toolbar">

                    {/* CUSTOMER NOTIFICATIONS */}
                    {!isAdmin && (
                      <div className="toolbar-action notification-action">
                        <NotificationPopup />
                      </div>
                    )}

                    {/* CUSTOMER WISHLIST */}
                    {!isAdmin && (
                      <Link
                        to="/wishlist"
                        className="toolbar-icon"
                        title="Wishlist"
                      >
                        <FaHeart />
                      </Link>
                    )}

                    {/* CUSTOMER CART */}
                    {!isAdmin && (
                      <Link
                        to="/cart"
                        className="toolbar-icon"
                        title="Shopping Cart"
                      >
                        <FaShoppingCart />
                      </Link>
                    )}

                    {/* PROFILE */}
                    <div
                      className="profile-trigger"
                      ref={profileRef}
                      onMouseEnter={() => setShowProfile(true)}
                      onMouseLeave={() => setShowProfile(false)}
                    >
                      <button
                        type="button"
                        className="profile-avatar-btn"
                        title="My Account"
                        aria-label="My Account"
                        aria-expanded={showProfile}
                        onClick={toggleProfile}
                      >
                        <FaUserCircle />
                      </button>

                      {/* PROFILE DROPDOWN */}
                      {showProfile && (
                        <div className="profile-menu">

                          <div className="profile-menu-header">
                            <FaUserCircle className="profile-menu-avatar" />

                            <div className="profile-customer-details">
                              <h6>
                                {user.fullName ||
                                  user.FullName ||
                                  "Customer"}
                              </h6>

                              <p>
                                {user.email || user.Email}
                              </p>

                              {isAdmin && (
                                <span className="admin-role-label">
                                  Administrator
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="profile-menu-divider"></div>

                          {/* ADMIN DASHBOARD */}
                          {isAdmin && (
                            <Link
                              to="/admin"
                              className="profile-menu-item admin-menu-item"
                              onClick={closeProfile}
                            >
                              <FaTachometerAlt />
                              <span>Admin Dashboard</span>
                            </Link>
                          )}

                          {/* CUSTOMER DASHBOARD */}
                          {!isAdmin && (
                            <>
                              <Link
                                to="/dashboard"
                                className="profile-menu-item"
                                onClick={closeProfile}
                              >
                                <FaTachometerAlt />
                                <span>Dashboard</span>
                              </Link>

                              <Link
                                to="/orders"
                                className="profile-menu-item"
                                onClick={closeProfile}
                              >
                                <FaListAlt />
                                <span>My Orders</span>
                              </Link>

                              <Link
                                to="/profile"
                                className="profile-menu-item"
                                onClick={closeProfile}
                              >
                                <FaUser />
                                <span>My Profile</span>
                              </Link>
                            </>
                          )}

                          <div className="profile-menu-divider"></div>

                          {/* LOGOUT */}
                          <button
                            type="button"
                            className="profile-menu-logout"
                            onClick={handleLogout}
                          >
                            <FaSignOutAlt />
                            <span>Logout</span>
                          </button>

                        </div>
                      )}
                    </div>
                  </div>
                </li>
              )}

            </ul>
          </div>
        </div>
      </nav>

      {/* LOCATION BAR - CUSTOMER AND GUEST ONLY */}
      {!isAdmin && (
        <div className="location-bar">
          <div className="container-fluid px-lg-4">
            <FaMapMarkerAlt />

            <span>
              Delivering fresh groceries to your doorstep
            </span>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
