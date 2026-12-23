
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

function Home() {
  return (
    <div className="container py-5">
      <h2>Welcome to FreshCart</h2>
      <p>Fresh groceries delivered to your doorstep.</p>
    </div>
  );
}

function Products() {
  return <div className="container py-5"><h2>Products Page</h2></div>;
}

function Cart() {
  return <div className="container py-5"><h2>Shopping Cart</h2></div>;
}

function Login() {
  return <div className="container py-5"><h2>Login Page</h2></div>;
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
