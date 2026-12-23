
import React from "react";
import { Link, NavLink } from "react-router-dom";
import {
  FaShoppingCart,
  FaUser,
  FaSearch,
  FaMapMarkerAlt
} from "react-icons/fa";
import "./Navbar.css";

function Navbar() {
  return (
    <>
      {/* Top information bar */}
      <div className="top-bar">
        <div className="container d-flex justify-content-between">
          <span>Welcome to FreshCart - Freshness Delivered!</span>
          <span>Customer Support: +91 9876543210</span>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="navbar navbar-expand-lg fresh-navbar">
        <div className="container">

          <Link className="navbar-brand" to="/">
            <span className="brand-fresh">Fresh</span>
            <span className="brand-cart">Cart</span>
            <span className="brand-icon"> 🛒</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#freshNavbar"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="freshNavbar">

            {/* Search */}
            <form className="search-box mx-lg-4 my-3 my-lg-0">
              <input
                type="search"
                placeholder="Search for products..."
                className="form-control"
              />
              <button type="button">
                <FaSearch />
              </button>
            </form>

            {/* Navigation Links */}
            <ul className="navbar-nav ms-auto align-items-lg-center">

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

              <li className="nav-item">
                <Link to="/cart" className="nav-link cart-link">
                  <FaShoppingCart /> Cart
                </Link>
              </li>

              <li className="nav-item">
                <Link to="/login" className="login-btn">
                  <FaUser /> Login
                </Link>
              </li>

            </ul>
          </div>
        </div>
      </nav>

      {/* Location Bar */}
      <div className="location-bar">
        <div className="container">
          <FaMapMarkerAlt />
          <span>Delivering fresh groceries to your doorstep</span>
        </div>
      </div>
    </>
  );
}

export default Navbar;
