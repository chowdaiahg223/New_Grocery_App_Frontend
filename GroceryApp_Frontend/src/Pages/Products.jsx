
import React, { useEffect, useMemo, useState } from 'react';
import {
  Link,
  useSearchParams,
  useNavigate
} from 'react-router-dom';

import {
  FaSearch,
  FaShoppingCart,
  FaHeart,
  FaStar,
  FaFilter,
  FaRedo,
  FaLeaf,
  FaBoxOpen
} from 'react-icons/fa';

import api from '../Services/Api';
import './Auth.css';
import './Product.css';

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  const [addingProductId, setAddingProductId] = useState(null);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Fetch products and categories from API
  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [productResponse, categoryResponse] = await Promise.all([
        api.get('/Products'),
        api.get('/Categories')
      ]);

      const productData = Array.isArray(productResponse.data)
        ? productResponse.data
        : productResponse.data?.data || [];

      const categoryData = Array.isArray(categoryResponse.data)
        ? categoryResponse.data
        : categoryResponse.data?.data || [];

      setProducts(productData);
      setCategories(categoryData);

    } catch (err) {
      console.error('Products API Error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load products. Please check your API connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Read categoryId from URL
  useEffect(() => {
    const categoryId = searchParams.get('categoryId');
    setSelectedCategory(categoryId || 'all');
  }, [searchParams]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = products.filter(product => {
      const name = product.productName || product.ProductName || '';
      const description = product.description || product.Description || '';

      const isActive = product.isActive ?? product.IsActive ?? true;

      const productCategoryId =
        product.categoryId ?? product.CategoryId;

      const matchesSearch =
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === 'all' ||
        String(productCategoryId) === String(selectedCategory);

      return isActive && matchesSearch && matchesCategory;
    });

    if (sortBy === 'lowToHigh') {
      result.sort((a, b) =>
        Number(a.price ?? a.Price ?? 0) -
        Number(b.price ?? b.Price ?? 0)
      );
    }

    if (sortBy === 'highToLow') {
      result.sort((a, b) =>
        Number(b.price ?? b.Price ?? 0) -
        Number(a.price ?? a.Price ?? 0)
      );
    }

    if (sortBy === 'name') {
      result.sort((a, b) =>
        (a.productName || a.ProductName || '')
          .localeCompare(b.productName || b.ProductName || '')
      );
    }

    return result;
  }, [products, searchTerm, selectedCategory, sortBy]);

  // Add product to database cart through API
  const handleAddToCart = async (product) => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    // Check login
    if (!user?.userId) {
      alert('Please login before adding products to your cart.');
      navigate('/login');
      return;
    }

    const productId = product.productId ?? product.ProductId;

    try {
      setAddingProductId(productId);

      const response = await api.post('/Carts/items', {
        userId: user.userId,
        productId: productId,
        quantity: 1
      });

      alert(
        response.data?.message ||
        'Product added to cart successfully!'
      );

    } catch (err) {
      console.error('Add to Cart Error:', err);

      const errorMessage =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string'
          ? err.response.data
          : 'Unable to add product to cart. Please try again.');

      alert(errorMessage);

    } finally {
      setAddingProductId(null);
    }
  };
  const addToWishlist = (product) => {
  try {
    const savedWishlist = JSON.parse(
      localStorage.getItem("freshcart_wishlist") || "[]"
    );

    const productId = product.productId ?? product.ProductId;

    const alreadyExists = savedWishlist.some(
      (item) =>
        String(item.productId ?? item.ProductId) === String(productId)
    );

    if (alreadyExists) {
      alert("This product is already in your wishlist.");
      return;
    }

    const updatedWishlist = [...savedWishlist, product];

    localStorage.setItem(
      "freshcart_wishlist",
      JSON.stringify(updatedWishlist)
    );

    window.dispatchEvent(new Event("wishlistUpdated"));

    alert("Product added to your wishlist!");
  } catch (error) {
    console.error("Wishlist error:", error);
    alert("Unable to update wishlist.");
  }
};

  // Product image fallback
  const getImage = (product) => {
    const image =
      product.imageUrl ||
      product.ImageUrl;

    return image || 'https://placehold.co/400x300?text=FreshCart+Product';
  };

  const getProductName = (product) =>
    product.productName || product.ProductName || 'Fresh Product';

  const getPrice = (product) =>
    Number(product.price ?? product.Price ?? 0);

  const getDiscountPrice = (product) => {
    const value = product.discountPrice ?? product.DiscountPrice;

    return value !== null && value !== undefined && value !== ''
      ? Number(value)
      : null;
  };

  const getProductId = (product) =>
    product.productId ?? product.ProductId;

  const getCategoryId = (category) =>
    category.categoryId ?? category.CategoryId;

  const getCategoryName = (category) =>
    category.categoryName || category.CategoryName;

  return (
    <div className="products-page">

      {/* Hero Section */}
      <section className="products-hero">
        <div className="products-hero-content">

          <span className="products-tag">
            <FaLeaf /> Freshness Delivered
          </span>

          <h1>
            Explore Our <span>Fresh Products</span>
          </h1>

          <p>
            Discover fresh fruits, vegetables and everyday grocery
            essentials at great prices.
          </p>

          <div className="products-hero-search">
            <FaSearch />

            <input
              type="text"
              placeholder="Search fruits, vegetables, groceries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
              >
                Clear
              </button>
            )}

          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="products-container">

        <div className="products-heading">
          <div>
            <h2>Our Products</h2>
            <p>Fresh products selected for you</p>
          </div>

          <div className="products-count">
            {filteredProducts.length} Products
          </div>
        </div>

        {/* Filters */}
        <div className="products-filters">

          <div className="category-filter">
            <FaFilter />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Categories</option>

              {categories.map(category => (
                <option
                  key={getCategoryId(category)}
                  value={getCategoryId(category)}
                >
                  {getCategoryName(category)}
                </option>
              ))}
            </select>
          </div>

          <div className="sort-filter">
            <label>Sort By:</label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Recommended</option>
              <option value="lowToHigh">Price: Low to High</option>
              <option value="highToLow">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

        </div>

        {/* Loading */}
        {loading && (
          <div className="products-loading">
            <div className="spinner-border text-success" />
            <p>Loading fresh products...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="products-error">
            <p>{error}</p>

            <button onClick={fetchData}>
              <FaRedo /> Try Again
            </button>
          </div>
        )}

        {/* Product Cards */}
        {!loading && !error && (
          <>
            {filteredProducts.length > 0 ? (

              <div className="products-grid">

                {filteredProducts.map(product => {
                  const price = getPrice(product);
                  const discountPrice = getDiscountPrice(product);

                  const hasDiscount =
                    discountPrice !== null &&
                    discountPrice > 0 &&
                    discountPrice < price;

                  const productId = getProductId(product);

                  const isAdding =
                    String(addingProductId) === String(productId);

                  const category = categories.find(
                    category =>
                      String(getCategoryId(category)) ===
                      String(product.categoryId ?? product.CategoryId)
                  );

                  return (
                    <div
                      className="product-card"
                      key={productId}
                    >

                      <div className="product-image-container">

                        {hasDiscount && (
                          <span className="discount-badge">
                            {Math.round(
                              ((price - discountPrice) / price) * 100
                            )}% OFF
                          </span>
                        )}

                        <img
                          src={getImage(product)}
                          alt={getProductName(product)}
                          onError={(e) => {
                            e.currentTarget.src =
                              'https://placehold.co/400x300?text=Product';
                          }}
                        />

                        <button
  type="button"
  className="wishlist-heart-btn"
  onClick={() => addToWishlist(product)}
  title="Add to Wishlist"
>
  <FaHeart />
</button>

                      </div>

                      <div className="product-card-body">

                        <span className="product-category-name">
                          {getCategoryName(category || {}) || 'Grocery'}
                        </span>

                        <h3>{getProductName(product)}</h3>

                        <div className="product-rating">
                          <FaStar />
                          <span>Fresh Quality</span>
                        </div>

                        <div className="product-price">

                          {hasDiscount ? (
                            <>
                              <strong>
                                ₹{discountPrice.toFixed(2)}
                              </strong>

                              <del>
                                ₹{price.toFixed(2)}
                              </del>
                            </>
                          ) : (
                            <strong>₹{price.toFixed(2)}</strong>
                          )}

                        </div>

                        {/* Add to Cart Button */}
                        <button
                          className="add-cart-btn"
                          type="button"
                          disabled={isAdding}
                          onClick={() => handleAddToCart(product)}
                        >
                          <FaShoppingCart />

                          {isAdding ? 'Adding...' : 'Add to Cart'}
                        </button>

                      </div>
                    </div>
                  );
                })}

              </div>

            ) : (

              <div className="no-products">
                <FaBoxOpen />

                <h3>No Products Found</h3>

                <p>
                  Try changing your search or category filter.
                </p>

                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                    setSortBy('default');
                  }}
                >
                  View All Products
                </button>
              </div>

            )}
          </>
        )}

      </section>

      {/* Bottom Banner */}
      <section className="products-bottom-banner">
        <div>
          <h2>Fresh Choices, Happy Living!</h2>
          <p>Shop your daily essentials with FreshCart.</p>
        </div>

        <Link to="/categories">
          Explore Categories <FaLeaf />
        </Link>
      </section>

    </div>
  );
}

export default Products;