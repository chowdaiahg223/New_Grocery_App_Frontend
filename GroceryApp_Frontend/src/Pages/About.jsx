
import React from "react";
import { Link } from "react-router-dom";
import {
  FaLeaf,
  FaTruck,
  FaShieldAlt,
  FaHeart,
  FaCheckCircle,
  FaShoppingBasket,
  FaAppleAlt,
  FaSeedling
} from "react-icons/fa";

import "./About.css";

function About() {
  const features = [
    {
      icon: <FaLeaf />,
      title: "Fresh Quality",
      description:
        "We focus on bringing fresh fruits, vegetables and everyday grocery essentials to your home."
    },
    {
      icon: <FaTruck />,
      title: "Fast Delivery",
      description:
        "Enjoy a convenient shopping experience with doorstep delivery."
    },
    {
      icon: <FaShieldAlt />,
      title: "Trusted Shopping",
      description:
        "A simple and secure shopping experience designed around customer convenience."
    },
    {
      icon: <FaHeart />,
      title: "Customer First",
      description:
        "Your satisfaction matters. We aim to make grocery shopping easier every day."
    }
  ];

  return (
    <div className="about-page">

      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-overlay">
          <div className="container">
            <div className="about-hero-content">
              <span className="about-tag">
                <FaLeaf /> Welcome to FreshCart
              </span>

              <h1>
                Fresh Food.
                <br />
                <span>Happy Living.</span>
              </h1>

              <p>
                Your everyday grocery shopping partner.
                Discover fresh products, quality essentials and
                convenient doorstep delivery.
              </p>

              <div className="about-hero-buttons">
                <Link to="/products" className="about-primary-btn">
                  Shop Now <FaShoppingBasket />
                </Link>

                <Link to="/contact" className="about-outline-btn">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="about-intro section-padding">
        <div className="container">
          <div className="row align-items-center g-5">

            <div className="col-lg-6">
              <div className="about-image-wrapper">
                <img
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=900"
                  alt="Fresh fruits and vegetables"
                  className="about-main-image"
                />

                <div className="about-image-badge">
                  <FaSeedling />
                  <div>
                    <strong>Fresh Choices</strong>
                    <span>For everyday living</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <span className="section-subtitle">Who We Are</span>

              <h2 className="about-section-title">
                Making Grocery Shopping
                <span> Simple & Convenient</span>
              </h2>

              <p className="about-description">
                FreshCart is an online grocery shopping platform
                designed to make your daily shopping simple and
                convenient.
              </p>

              <p className="about-description">
                From fresh fruits and vegetables to dairy products
                and household essentials, our platform helps you
                discover the products you need in one place.
              </p>

              <div className="about-check-list">
                <div><FaCheckCircle /> Easy online grocery shopping</div>
                <div><FaCheckCircle /> Wide range of daily essentials</div>
                <div><FaCheckCircle /> Convenient ordering experience</div>
                <div><FaCheckCircle /> Customer-focused service</div>
              </div>

              <Link to="/products" className="about-read-btn">
                Explore Products <span>→</span>
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="about-mission section-padding">
        <div className="container">
          <div className="section-heading text-center">
            <span className="section-subtitle">Our Purpose</span>
            <h2>Our Mission & Vision</h2>
            <p>Building a convenient and enjoyable grocery shopping experience.</p>
          </div>

          <div className="row g-4 mt-3">
            <div className="col-md-6">
              <div className="mission-card">
                <div className="mission-icon"><FaSeedling /></div>
                <h3>Our Mission</h3>
                <p>
                  To make everyday grocery shopping easier by
                  providing a convenient platform to discover
                  fresh products and daily essentials.
                </p>
              </div>
            </div>

            <div className="col-md-6">
              <div className="mission-card vision-card">
                <div className="mission-icon"><FaAppleAlt /></div>
                <h3>Our Vision</h3>
                <p>
                  To create a reliable and user-friendly online
                  grocery destination that makes shopping
                  convenient for every household.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="about-features section-padding">
        <div className="container">
          <div className="section-heading text-center">
            <span className="section-subtitle">Why FreshCart?</span>
            <h2>A Better Way to Shop Groceries</h2>
            <p>Everything you need for a convenient shopping experience.</p>
          </div>

          <div className="row g-4 mt-3">
            {features.map((feature, index) => (
              <div className="col-sm-6 col-lg-3" key={index}>
                <div className="about-feature-card">
                  <div className="feature-icon">{feature.icon}</div>
                  <h4>{feature.title}</h4>
                  <p>{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="about-cta">
        <div className="container">
          <div className="about-cta-content">
            <div>
              <span>FreshCart – Your Everyday Grocery Partner</span>
              <h2>Make Your Grocery Shopping Easier!</h2>
              <p>Explore our products and enjoy convenient online shopping.</p>
            </div>

            <Link to="/products" className="about-cta-btn">
              Start Shopping <span>→</span>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

export default About;
