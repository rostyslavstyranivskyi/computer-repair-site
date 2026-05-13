import React from "react";
import styles from "../../App.module.css";

export default function ContactsPage() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Контакти</h1>
          <p className={styles.pageSubtitle}>Ми знаходимось у центрі міста та працюємо щодня.</p>
        </div>

        <div className={styles.contactsGrid}>
          <div className={styles.contactsInfo}>
            <div className={styles.contactItem}>
              <div className={styles.contactLabel}>Адреса</div>
              <div className={styles.contactValue}>вул. Карпатська, 15, Івано-Франківськ</div>
            </div>
            <div className={styles.contactItem}>
              <div className={styles.contactLabel}>Телефон</div>
              <div className={styles.contactValue}>
                <a href="tel:+380971234567">+38 (097) 123-45-67</a>
              </div>
            </div>
            <div className={styles.contactItem}>
              <div className={styles.contactLabel}>Email</div>
              <div className={styles.contactValue}>
                <a href="mailto:rostyslav.styranivskyi-ip233@nung.edu.ua">
                  rostyslav.styranivskyi-ip233@nung.edu.ua
                </a>
              </div>
            </div>
            <div className={styles.contactItem}>
              <div className={styles.contactLabel}>Графік роботи</div>
              <div className={styles.contactValue}>
                <div>Пн–Пт: 09:00–19:00</div>
                <div>Сб: 10:00–16:00</div>
                <div>Нд: вихідний</div>
              </div>
            </div>
          </div>

          <div className={styles.mapPlaceholder}>
            <div className={styles.mapInner}>
              <div className={styles.mapIcon}>◎</div>
              <div>вул. Карпатська, 15</div>
              <div className={styles.mapSub}>Івано-Франківськ</div>
              <a
                href="https://maps.google.com/?q=Ivano-Frankivsk,Karpatska+15"
                target="_blank"
                rel="noreferrer"
                className={styles.mapLink}
              >
                Відкрити в Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
