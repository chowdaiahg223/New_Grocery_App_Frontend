
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaLeaf
} from 'react-icons/fa';

import api from '../Services/Api';
import './Auth.css';

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);

      const response = await api.post('/Users/login', {
        email: formData.email.trim(),
        password: formData.password,
      });

      const user = response.data;
         
      if (!user || !(user.userId ?? user.UserId)) {
        setError('Invalid login response from server.');
        return;
      }

      // Get user role
      const role = String(
        user.role ?? user.Role ?? 'Customer'
      ).trim().toLowerCase();


      // Save customer details
      localStorage.setItem('user', JSON.stringify(user));

      // Update Navbar immediately
      window.dispatchEvent(new Event('authChanged'));

      // Navigate based on user role
      if (role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }

    } catch (err) {
      console.error('Login Error:', err);

      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === 'string'
          ? err.response.data
          : 'Invalid email or password. Please try again.')
      );

    } finally {
      setLoading(false);
    }
  };

  
  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* Logo */}
        <Link to="/" className="auth-logo">
          <FaLeaf className="logo-icon" />
          <span className="brand-fresh">Fresh</span>
          <span className="brand-cart">Cart</span>
        </Link>

        <h2>Welcome Back!</h2>

        <p className="auth-subtitle">
          Login to continue shopping with FreshCart.
        </p>

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>

          {/* Email */}
          <label className="auth-label">Email Address</label>

          <div className="auth-input">
            <FaEnvelope className="input-icon" />

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <label className="auth-label">Password</label>

          <div className="auth-input">
            <FaLock className="input-icon" />

            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          {/* Login Button */}
          <button
            className="auth-button"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        {/* Register Link */}
        <p className="auth-switch">
          Don't have an account?
          <Link to="/register"> Create Account</Link>
        </p>

        <div className="auth-footer">
          Fresh groceries, delivered to your doorstep.
        </div>

      </div>
    </div>
  );
}

export default Login;