
import React, { useState } from "react";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaPaperPlane,
  FaHeadset,
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaTruck
} from "react-icons/fa";

import "./Contact.css";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setSuccess(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      return;
    }

    setSuccess(true);

    // Demo only: connect this form to your Contact API
    // when you create the backend endpoint.

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: ""
    });
  };

  return (
    <div className="contact-page">

      {/* Contact Hero */}
      <section className="contact-hero">
        <div className="container">
          <div className="contact-hero-content">
            <span className="contact-hero-tag">
              <FaHeadset /> We're Here to Help
            </span>

            <h1>Get In Touch With Us</h1>

            <p>
              Have a question about your order or our products?
              Our team is ready to help you with your grocery shopping experience.
            </p>

            <div className="contact-breadcrumb">
              <span>Home</span>
              <span>/</span>
              <strong>Contact Us</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="contact-info-section">
        <div className="container">
          <div className="row g-4">

            <div className="col-md-6 col-lg-3">
              <div className="contact-info-card">
                <div className="contact-info-icon">
                  <FaPhoneAlt />
                </div>
                <h5>Call Us</h5>
                <p>+91 9876543210</p>
                <span>Contact our support team</span>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="contact-info-card">
                <div className="contact-info-icon">
                  <FaEnvelope />
                </div>
                <h5>Email Us</h5>
                <p>support@freshcart.com</p>
                <span>Send us your questions</span>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="contact-info-card">
                <div className="contact-info-icon">
                  <FaMapMarkerAlt />
                </div>
                <h5>Our Location</h5>
                <p>India</p>
                <span>FreshCart Online Store</span>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="contact-info-card">
                <div className="contact-info-icon">
                  <FaClock />
                </div>
                <h5>Working Hours</h5>
                <p>Customer Support</p>
                <span>Update support hours here</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="contact-main-section">
        <div className="container">
          <div className="row g-5">

            {/* Left Information */}
            <div className="col-lg-5">
              <div className="contact-left-content">
                <span className="contact-section-label">Contact FreshCart</span>

                <h2>
                  We'd Love to
                  <span> Hear From You!</span>
                </h2>

                <p>
                  Your feedback helps us improve our services.
                  Send us your questions, suggestions or concerns.
                </p>

                <div className="contact-benefit">
                  <div><FaHeadset /></div>
                  <section>
                    <h5>Customer Support</h5>
                    <p>Get assistance with your shopping experience.</p>
                  </section>
                </div>

                <div className="contact-benefit">
                  <div><FaTruck /></div>
                  <section>
                    <h5>Order Assistance</h5>
                    <p>Get help with orders and delivery-related questions.</p>
                  </section>
                </div>

                <div className="contact-social">
                  <h5>Follow FreshCart</h5>

                  <div className="contact-social-links">
                    <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">
                      <FaFacebookF />
                    </a>

                    <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
                      <FaInstagram />
                    </a>

                    <a href="https://www.twitter.com/" target="_blank" rel="noreferrer" aria-label="Twitter">
                      <FaTwitter />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Form */}
            <div className="col-lg-7">
              <div className="contact-form-card">

                <div className="contact-form-heading">
                  <h3>Send Us a Message</h3>
                  <p>Fill in the details below and let us know how we can help.</p>
                </div>

                {success && (
                  <div className="contact-success">
                    Your message has been captured in this demo.
                    Connect the form to your backend to deliver it to FreshCart.
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">

                    <div className="col-md-6">
                      <label htmlFor="contact-name">Your Name</label>
                      <input
                        type="text"
                        id="contact-name"
                        name="name"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-email">Email Address</label>
                      <input
                        type="email"
                        id="contact-email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-subject">Subject</label>
                      <input
                        type="text"
                        id="contact-subject"
                        name="subject"
                        placeholder="What is your enquiry about?"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-message">Your Message</label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows="5"
                        placeholder="Write your message here..."
                        value={formData.message}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <button type="submit" className="contact-submit-btn">
                        Send Message <FaPaperPlane />
                      </button>
                    </div>

                  </div>
                </form>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Bottom Banner */}
      <section className="contact-bottom-banner">
        <div className="container">
          <div className="contact-bottom-content">
            <div>
              <h3>Need groceries for your home?</h3>
              <p>Explore FreshCart and discover your everyday essentials.</p>
            </div>

            <a href="/products" className="contact-shop-btn">
              Shop Now →
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}

export default Contact;
