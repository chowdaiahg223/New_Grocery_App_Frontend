
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaAppleAlt,
  FaCarrot,
  FaCheese,
  FaBreadSlice,
  FaCoffee,
  FaCookieBite,
  FaSeedling,
  FaPumpSoap,
  FaHome,
  FaSearch,
  FaArrowRight,
  FaTags,
  FaRedo
} from "react-icons/fa";

import api from "../Services/Api";
import "./Auth.css";

// Icons and colors for common grocery categories
const categoryStyles = [
  { icon: FaAppleAlt, color: "#eaf7ed", iconColor: "#198754" },
  { icon: FaCarrot, color: "#fff0e5", iconColor: "#ed8b27" },
  { icon: FaCheese, color: "#fff8df", iconColor: "#d5a000" },
  { icon: FaBreadSlice, color: "#fff0e7", iconColor: "#b87536" },
  { icon: FaCoffee, color: "#f0e9e3", iconColor: "#795548" },
  { icon: FaCookieBite, color: "#fcebea", iconColor: "#d65b52" },
  { icon: FaSeedling, color: "#e8f5e9", iconColor: "#388e3c" },
  { icon: FaPumpSoap, color: "#eaf3ff", iconColor: "#3978c5" },
  { icon: FaHome, color: "#f1edff", iconColor: "#7654b5" }
];

function getCategoryStyle(name, index) {
  const categoryName = (name || "").toLowerCase();

  if (categoryName.includes("fruit")) return categoryStyles[0];
  if (categoryName.includes("vegetable")) return categoryStyles[1];
  if (categoryName.includes("dairy")) return categoryStyles[2];
  if (categoryName.includes("bakery")) return categoryStyles[3];
  if (categoryName.includes("beverage") || categoryName.includes("drink"))
    return categoryStyles[4];
  if (categoryName.includes("snack")) return categoryStyles[5];
  if (categoryName.includes("rice") || categoryName.includes("grain") ||
      categoryName.includes("dry fruit"))
    return categoryStyles[6];
  if (categoryName.includes("personal care")) return categoryStyles[7];
  if (categoryName.includes("household")) return categoryStyles[8];

  return categoryStyles[index % categoryStyles.length];
}

function Categories() {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch categories from .NET API
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/Categories");

      // Support either a direct array or an API object containing data
      const result = Array.isArray(response.data)
        ? response.data
        : response.data?.data;

      if (!Array.isArray(result)) {
        throw new Error("Invalid categories response from server.");
      }

      setCategories(result.filter(category => category.isActive !== false &&
        category.IsActive !== false));

    } catch (err) {
      console.error("Categories API Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load categories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Search categories
  const filteredCategories = useMemo(() => {
    return categories.filter(category => {
      const name = category.categoryName || category.CategoryName || "";
      const description = category.description || category.Description || "";

      return (
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [categories, searchTerm]);

  return (
    <div className="categories-page">

      {/* Hero Section */}
      <section className="categories-hero">
        <div className="container">
          <div className="categories-hero-content">
            <span className="categories-tag">
              <FaTags /> FreshCart Collections
            </span>

            <h1>Explore Our Categories</h1>

            <p>
              Everything you need for your home, all in one place.
              Explore fresh groceries and everyday essentials.
            </p>

            <div className="categories-hero-info">
              <span>
                <strong>{categories.length}</strong> Categories
              </span>
              <span>Fresh Quality</span>
              <span>Easy Shopping</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Content */}
      <section className="categories-content">
        <div className="container">

          <div className="categories-heading">
            <div>
              <span className="section-subtitle">SHOP BY CATEGORY</span>
              <h2>Our Grocery Categories</h2>
              <p>Find your favourite products quickly.</p>
            </div>

            {/* Search */}
            <div className="category-search">
              <FaSearch />
              <input
                type="search"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="categories-message">
              <div className="spinner-border text-success" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p>Loading fresh categories...</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="categories-message">
              <p className="text-danger">{error}</p>
              <button
                className="category-retry-btn"
                onClick={fetchCategories}
              >
                <FaRedo /> Try Again
              </button>
            </div>
          )}

          {/* Category Cards */}
          {!loading && !error && filteredCategories.length > 0 && (
            <div className="categories-grid">
              {filteredCategories.map((category, index) => {
                const id = category.categoryId ?? category.CategoryId;
                const name =
                  category.categoryName || category.CategoryName || "Category";
                const description =
                  category.description ||
                  category.Description ||
                  "Explore our quality products.";

                const style = getCategoryStyle(name, index);
                const CategoryIcon = style.icon;

                return (
                  <div className="category-card" key={id ?? index}>
                    <div
                      className="category-icon-box"
                      style={{ backgroundColor: style.color }}
                    >
                      <CategoryIcon
                        style={{ color: style.iconColor }}
                      />
                    </div>

                    <div className="category-card-content">
                      <h3>{name}</h3>
                      <p>{description}</p>

                      <Link
                        to={`/products?categoryId=${id}`}
                        className="category-shop-link"
                      >
                        Shop Now <FaArrowRight />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* No Categories */}
          {!loading && !error && filteredCategories.length === 0 && (
            <div className="categories-message">
              <FaSearch className="empty-category-icon" />
              <h4>No categories found</h4>
              <p>Try searching with a different category name.</p>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}

export default Categories;