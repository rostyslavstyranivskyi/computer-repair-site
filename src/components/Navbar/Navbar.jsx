import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import styles from "../../App.module.css";

export default function Navbar() {
  const { currentUser, userRole, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navInner}>
        <Link to="/" className={styles.navLogo}>
          <span className={styles.logoIcon}>⬡</span>
          <span>TechFix</span>
        </Link>

        <div className={`${styles.navLinks} ${menuOpen ? styles.navLinksOpen : ""}`}>
          <Link to="/" className={styles.navLink} onClick={() => setMenuOpen(false)}>Головна</Link>
          <Link to="/services" className={styles.navLink} onClick={() => setMenuOpen(false)}>Послуги</Link>
          <Link to="/prices" className={styles.navLink} onClick={() => setMenuOpen(false)}>Ціни</Link>
          <Link to="/contacts" className={styles.navLink} onClick={() => setMenuOpen(false)}>Контакти</Link>

          {currentUser && (
            <Link to="/cabinet" className={styles.navLink} onClick={() => setMenuOpen(false)}>
              Кабінет
            </Link>
          )}
          {userRole === "admin" && (
            <Link
              to="/admin"
              className={`${styles.navLink} ${styles.navLinkAdmin}`}
              onClick={() => setMenuOpen(false)}
            >
              Адмін
            </Link>
          )}

          {currentUser ? (
            <button className={styles.navBtn} onClick={handleLogout}>Вийти</button>
          ) : (
            <Link to="/login" className={styles.navBtn} onClick={() => setMenuOpen(false)}>Увійти</Link>
          )}
        </div>

        <button className={styles.burger} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}
