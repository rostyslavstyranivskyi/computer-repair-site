import React from "react";
import { Link } from "react-router-dom";
import styles from "../../App.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerGrid}>
          <div className={styles.footerCol}>
            <div className={styles.footerLogo}>
              <span className={styles.logoIcon}>⬡</span> TechFix
            </div>
          </div>

          <div className={styles.footerCol}>
            <div className={styles.footerHeading}>Послуги</div>
            <div className={styles.footerLinks}>
              <Link to="/services">Діагностика</Link>
              <Link to="/services">Ремонт ноутбуків</Link>
              <Link to="/services">Заміна комплектуючих</Link>
              <Link to="/services">Програмне забезпечення</Link>
            </div>
          </div>

          <div className={styles.footerCol}>
            <div className={styles.footerHeading}>Інформація</div>
            <div className={styles.footerLinks}>
              <Link to="/prices">Ціни</Link>
              <Link to="/contacts">Контакти</Link>
              <Link to="/login">Вхід</Link>
              <Link to="/register">Реєстрація</Link>
            </div>
          </div>

          <div className={styles.footerCol}>
            <div className={styles.footerHeading}>Контакти</div>
            <div className={styles.footerContact}>
              <div>вул. Карпатська, 15</div>
              <div>Івано-Франківськ</div>
              <a href="tel:+380971234567">+38 (097) 123-45-67</a>
              <a href="mailto:rostyslav.styranivskyi-ip233@nung.edu.ua">
                rostyslav.styranivskyi-ip233@nung.edu.ua
              </a>
            </div>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <span>© 2026 TechFix. Всі права захищені.</span>
        </div>
      </div>
    </footer>
  );
}
