// frontend/src/AppRoutes.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import MoodGate from "./pages/MoodGate.jsx";
import Home from "./pages/Home.jsx";
import Product from "./pages/Product.jsx";
import Checkout from "./pages/Checkout.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      {/* first screen */}
      <Route path="/" element={<MoodGate />} />

      {/* main */}
      <Route path="/home" element={<Home />} />

      {/* ✅ 예전 slug 링크도 살리고, 새 id도 살림 */}
      <Route path="/product/:id" element={<Product />} />
      <Route path="/product/:slug" element={<Product />} />

      {/* ✅ 기존 /checkout도 살리고 /checkout/:id도 받기 */}
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/checkout/:id" element={<Checkout />} />

      {/* ✅ fallback은 /로 보내서 MoodGate 루프 방지 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
