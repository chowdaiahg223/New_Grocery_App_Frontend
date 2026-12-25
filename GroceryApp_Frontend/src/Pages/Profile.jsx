
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaShieldAlt,
  FaMapMarkerAlt,
  FaPlus,
  FaStar,
  FaEdit,
  FaTrash,
  FaSignOutAlt,
  FaShoppingBag
} from 'react-icons/fa';

import api from '../Services/Api';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });

  const userId = user?.userId ?? user?.UserId;

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [addressForm, setAddressForm] = useState({
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: false
  });

  const getValue = (obj, camel, pascal, fallback = '') => {
    return obj?.[camel] ?? obj?.[pascal] ?? fallback;
  };

  const fullName = getValue(user, 'fullName', 'FullName', 'Customer');
  const email = getValue(user, 'email', 'Email', 'Not available');
  const phoneNumber = getValue(
    user,
    'phoneNumber',
    'PhoneNumber',
    'Not available'
  );
  const role = getValue(user, 'role', 'Role', 'Customer');

  // Load saved addresses.
  const fetchAddresses = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await api.get(`/Addresses/user/${userId}`);

      const data = response.data?.data ?? response.data;

      setAddresses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Address loading error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load your saved addresses.'
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }

    fetchAddresses();
  }, [userId, navigate, fetchAddresses]);

  // Handle address inputs.
  const handleAddressChange = (e) => {
    const { name, value, checked, type } = e.target;

    setAddressForm(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Save new address.
  const handleAddAddress = async (e) => {
    e.preventDefault();

    if (!userId) {
      navigate('/login');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = {
        userId: Number(userId),
        addressLine: addressForm.addressLine.trim(),
        city: addressForm.city.trim(),
        state: addressForm.state.trim(),
        postalCode: addressForm.postalCode.trim(),
        isDefault: addressForm.isDefault
      };

      await api.post('/Addresses', payload);

      setAddressForm({
        addressLine: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false
      });

      setShowAddressForm(false);
      setSuccess('Address added successfully.');

      await fetchAddresses();
    } catch (err) {
      console.error('Address save error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to save your address. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete address.
  const handleDeleteAddress = async (addressId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this address?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await api.delete(`/Addresses/${addressId}`);

      setSuccess('Address deleted successfully.');
      await fetchAddresses();
    } catch (err) {
      console.error('Address delete error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to delete this address.'
      );
    }
  };

  // Logout.
  const handleLogout = () => {
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('authChanged'));
    navigate('/login');
  };

  if (!userId) {
    return (
      <div className="profile-message">
        <FaUser />
        <h2>Please Login</h2>
        <p>Login to view your profile and saved addresses.</p>
        <Link to="/login" className="profile-primary-btn">
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        {/* Page Heading */}
        <div className="profile-heading">
          <div>
            <span className="profile-tag">FRESHCART ACCOUNT</span>
            <h1>My Profile</h1>
            <p>Manage your personal information and delivery addresses.</p>
          </div>

          <div className="profile-heading-icon">
            <FaUser />
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div className="profile-alert profile-alert-error">
            {error}
          </div>
        )}

        {success && (
          <div className="profile-alert profile-alert-success">
            {success}
          </div>
        )}

        <div className="profile-layout">

          {/* User Information */}
          <section className="profile-card">

            <div className="profile-card-heading">
              <h2>Personal Information</h2>
              <FaUser />
            </div>

            <div className="profile-user-header">
              <div className="profile-avatar">
                {String(fullName).charAt(0).toUpperCase()}
              </div>

              <div>
                <h3>{fullName}</h3>
                <span className="profile-role">
                  {role}
                </span>
              </div>
            </div>

            <div className="profile-details">

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <FaUser />
                </div>

                <div>
                  <span>Full Name</span>
                  <strong>{fullName}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <FaEnvelope />
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{email}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <FaPhone />
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{phoneNumber}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <FaShieldAlt />
                </div>

                <div>
                  <span>Account Role</span>
                  <strong>{role}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <FaShoppingBag />
                </div>

                <div>
                  <span>User ID</span>
                  <strong>#{userId}</strong>
                </div>
              </div>

            </div>

            <div className="profile-actions">
              <Link to="/orders" className="profile-orders-btn">
                <FaShoppingBag />
                My Orders
              </Link>

              <button
                type="button"
                className="profile-logout-btn"
                onClick={handleLogout}
              >
                <FaSignOutAlt />
                Logout
              </button>
            </div>

          </section>

          {/* Address Section */}
          <section className="profile-card address-profile-card">

            <div className="profile-card-heading">
              <div>
                <h2>My Delivery Addresses</h2>
                <p>Manage your saved delivery locations.</p>
              </div>

              <FaMapMarkerAlt />
            </div>

            <button
              type="button"
              className="profile-add-address-btn"
              onClick={() => {
                setShowAddressForm(previous => !previous);
                setError('');
                setSuccess('');
              }}
            >
              <FaPlus />
              {showAddressForm ? 'Close Form' : 'Add New Address'}
            </button>

            {/* Address Form */}
            {showAddressForm && (
              <form
                className="profile-address-form"
                onSubmit={handleAddAddress}
              >
                <h3>Add Delivery Address</h3>

                <input
                  type="text"
                  name="addressLine"
                  placeholder="House No / Street Address"
                  value={addressForm.addressLine}
                  onChange={handleAddressChange}
                  maxLength={200}
                  required
                />

                <div className="profile-form-row">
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
                </div>

                <input
                  type="text"
                  name="postalCode"
                  placeholder="Postal Code"
                  value={addressForm.postalCode}
                  onChange={handleAddressChange}
                  maxLength={10}
                  required
                />

                <label className="profile-default-checkbox">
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
                  className="profile-save-address-btn"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Address'}
                </button>
              </form>
            )}

            {/* Saved Addresses */}
            {loading ? (
              <div className="profile-address-loading">
                Loading saved addresses...
              </div>
            ) : addresses.length === 0 ? (
              <div className="profile-no-address">
                <FaMapMarkerAlt />
                <h3>No Saved Addresses</h3>
                <p>Add your delivery address to make checkout easier.</p>
              </div>
            ) : (
              <div className="profile-address-list">
                {addresses.map((address, index) => {
                  const addressId = getValue(
                    address,
                    'addressId',
                    'AddressId',
                    index
                  );

                  const isDefault = getValue(
                    address,
                    'isDefault',
                    'IsDefault',
                    false
                  );

                  return (
                    <div
                      className="profile-address-card"
                      key={addressId}
                    >
                      <div className="profile-address-top">
                        <div className="profile-address-icon">
                          <FaMapMarkerAlt />
                        </div>

                        {isDefault && (
                          <span className="profile-default-badge">
                            <FaStar />
                            Default
                          </span>
                        )}
                      </div>

                      <div className="profile-address-content">
                        <strong>
                          {getValue(
                            address,
                            'addressLine',
                            'AddressLine'
                          )}
                        </strong>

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
                      </div>

                      <div className="profile-address-actions">
                        <button
                          type="button"
                          className="profile-delete-address-btn"
                          onClick={() => handleDeleteAddress(addressId)}
                          aria-label="Delete address"
                        >
                          <FaTrash />
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </section>

        </div>
      </div>
    </div>
  );
}

export default Profile;