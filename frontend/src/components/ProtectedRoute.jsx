import React from 'react';
import { Navigate } from 'react-router-dom';

// Komponen Pembungkus Aman
export default function ProtectedRoute({ children }) {
  // Cek apakah ada data login staff di memori
  const staffData = localStorage.getItem('staff_token');

  if (!staffData) {
    // Kalau tidak ada, tendang ke halaman login
    return <Navigate to="/login-staff" replace />;
  }

  // Kalau ada, silakan masuk
  return children;
}