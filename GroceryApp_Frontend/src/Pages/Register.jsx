
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
} from 'react-icons/fa';

import api from '../Services/Api';
import './Auth.css';

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate passwords
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    // Validate password length
    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    // Validate phone number
    if (!/^\d{10}$/.test(formData.phoneNumber.trim())) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    try {
      setLoading(true);

      // Connect to existing UsersController register API
      const response = await api.post('/Users/register', {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        password: formData.password,
      });

      alert(response.data.message || 'Registration successful!');

      // Navigate to login after registration
      navigate('/login');

    } catch (err) {
      const responseData = err.response?.data;

      setError(
        responseData?.message ||
        (typeof responseData === 'string' ? responseData : '') ||
        'Registration failed. Please check your details.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">🥬 FreshCart</div>

        <h2>Create Account</h2>

        <p className="auth-subtitle">
          Register to enjoy fresh groceries delivered to your door.
        </p>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Full Name */}
          <div className="auth-input">
            <FaUser />

            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <div className="auth-input">
            <FaEnvelope />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Phone Number */}
          <div className="auth-input">
            <FaPhone />

            <input
              type="tel"
              name="phoneNumber"
              placeholder="Phone Number"
              value={formData.phoneNumber}
              onChange={handleChange}
              maxLength={10}
              pattern="[0-9]{10}"
              required
            />
          </div>

          {/* Password */}
          <div className="auth-input">
            <FaLock />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              required
            />
          </div>

          {/* Confirm Password */}
          <div className="auth-input">
            <FaLock />

            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              minLength={8}
              required
            />
          </div>

          {/* Register Button */}
          <button
            className="auth-button"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>

        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login">Login</Link>
        </p>

      </div>
    </div>
  );
}

export default Register;