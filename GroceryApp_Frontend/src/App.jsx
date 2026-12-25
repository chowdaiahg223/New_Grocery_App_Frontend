
import { Routes, Route } from 'react-router-dom';

// Components
import Navbar from './components/Navbar';
import Footer from './Components/Footer';

// Pages
import About from './Pages/About';
import Contact from './Pages/Contact';
import Home from './Pages/Home';
import Products from './Pages/Products';
import Cart from './Pages/Cart';
import Login from './Pages/Login';
import Register from './Pages/Register';
import Profile from './Pages/Profile';
import Categories from './Pages/categories';
import Checkout from './Pages/Checkout';
import Order from './Pages/Order';
import Dashboard from './Pages/Dashboard';
import Wishlist from './Pages/Wishlist';
import Notifications from './Pages/Notifications';
import Admin from './Pages/Admin';
import Payment from "./Pages/Payment";
import Tracker from './Pages/Tracker';

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<Order />} />
          <Route path="/order/:orderId" element={<Order />} />
           <Route path="/orders" element={<Order />} />
           <Route path="/dashboard" element={<Dashboard />} />
           <Route path="/about" element={<About />} />
<Route path="/contact" element={<Contact />} />
<Route path="/wishlist" element={<Wishlist />} />
<Route path="/notifications" element={<Notifications />} />
<Route path="/admin" element={<Admin />} />
<Route path="/payment" element={<Payment />} />
<Route path="/tracker/:id" element={<Tracker />} />
          {/* Page not found */}
          <Route
            path="*"
            element={
              <div className="container text-center py-5">
                <h2>404 - Page Not Found</h2>
                <p>The page you are looking for does not exist.</p>
              </div>
            }
          />
        </Routes>
      </main>

      <Footer />
    </>
  );
}

export default App;