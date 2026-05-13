import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./AuthContext";
import styles from "./App.module.css";

import Navbar          from "./components/Navbar/Navbar";
import Footer          from "./components/Footer/Footer";
import ProtectedRoute  from "./components/ProtectedRoute/ProtectedRoute";

import HomePage        from "./pages/Home/HomePage";
import ServicesPage    from "./pages/Services/ServicesPage";
import PricesPage      from "./pages/Prices/PricesPage";
import ContactsPage    from "./pages/Contacts/ContactsPage";
import LoginPage       from "./pages/Auth/LoginPage";
import RegisterPage    from "./pages/Auth/RegisterPage";
import CabinetPage     from "./pages/Cabinet/CabinetPage";
import AdminPage       from "./pages/Admin/AdminPage";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className={styles.appWrapper}>
          <Navbar />
          <main className={styles.main}>
            <Routes>
              <Route path="/"         element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/prices"   element={<PricesPage />} />
              <Route path="/contacts" element={<ContactsPage />} />
              <Route path="/login"    element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/cabinet"
                element={
                  <ProtectedRoute>
                    <CabinetPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}
