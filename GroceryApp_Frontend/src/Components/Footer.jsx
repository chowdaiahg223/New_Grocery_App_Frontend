
import React from "react";
import { Link } from "react-router-dom";
import {
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope
} from "react-icons/fa";
import "./Footer.css";

function Footer() {
  return (
    <footer className="fresh-footer">
      <div className="container">
        <div className="row gy-4">

          <div className="col-lg-4 col-md-6">
            <h3 className="footer-logo">
              Fresh<span>Cart</span> 🛒
            </h3>
            <p>
              FreshCart brings fresh fruits, vegetables,
              groceries and daily essentials directly
              to your doorstep.
            </p>

            <div className="social-icons">
              <a href="https://facebook.com" aria-label="Facebook"><FaFacebook /></a>
              <a href="https://instagram.com" aria-label="Instagram"><FaInstagram /></a>
              <a href="https://twitter.com" aria-label="Twitter"><FaTwitter /></a>
              <a href="https://youtube.com" aria-label="YouTube"><FaYoutube /></a>
            </div>
          </div>

          <div className="col-lg-2 col-md-6">
            <h5>Quick Links</h5>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/categories">Categories</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h5>Customer Service</h5>
            <ul>
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/shipping">Shipping Policy</Link></li>
              <li><Link to="/returns">Return Policy</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms & Conditions</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h5>Contact Us</h5>
            <p><FaMapMarkerAlt /> India</p>
            <p><FaPhone /> +91 9876543210</p>
            <p><FaEnvelope /> support@freshcart.com</p>
          </div>

        </div>

        <hr />

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} FreshCart. All Rights Reserved.</p>
          <p>Designed with care for fresh living.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
