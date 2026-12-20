import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SendSwapRequest from "./pages/SendSwapRequest";
import Profile from "./pages/Profile";
import PublicProfile from "./pages/PublicProfile";
import EditProfile from "./pages/EditProfile";
import Clothing from "./pages/Clothing";
import SwipeToSwap from "./pages/SwipeToSwap";
import StampPreview from "./pages/StampPreview";
import Exchanges from "./pages/Exchanges";
import Navigation from "./components/Navigation";
import PassportPage from "./pages/PassportPage";
import PassportStampPopup from "./components/PassportStampPopup";
import Wishlist from "./pages/Wishlist";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";

import "./assets/styles/App.css";
import "./assets/styles/ExperienceLayout.css";
import "./assets/styles/HomeRedesign.css";

function App() {
  return (
    <BrowserRouter>

      <ScrollToTop />

      <PassportStampPopup />
      <Navigation />

      <div className="site-content">

        <Routes>

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route path="/member/:userId" element={<PublicProfile />} />

          <Route
            path="/edit-profile"
            element={<EditProfile />}
          />

          <Route
            path="/clothing"
            element={<Clothing />}
          />

          <Route
            path="/swipe"
            element={<SwipeToSwap />}
          />

          {/* CASE 3 - WISHLIST */}

          <Route
            path="/wishlist"
            element={<Wishlist />}
          />

          <Route
            path="/exchanges"
            element={<Exchanges />}
          />
          <Route
            path="/swap-request/:id"
            element={<SendSwapRequest />}
          />

          <Route
            path="/sent-requests"
            element={<Exchanges />}
          />
          {/* NEW INTERACTIVE FASHION PASSPORT */}

          <Route
            path="/passport"
            element={<PassportPage />}
          />

          {/* ORIGINAL STAMP ANIMATION PREVIEW */}

          <Route
            path="/stamp-preview"
            element={<StampPreview />}
          />

        </Routes>

      </div>

      <Footer />

    </BrowserRouter>
  );
}

export default App;
