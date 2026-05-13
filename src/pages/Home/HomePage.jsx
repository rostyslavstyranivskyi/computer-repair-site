import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import OrderModal from "../../components/OrderModal/OrderModal";
import styles from "../../App.module.css";

const SERVICES = [
  { icon: "◈", title: "Діагностика", desc: "Повна апаратна та програмна діагностика пристрою із звітом.", price: "від 150 грн" },
  { icon: "◉", title: "Чистка та охолодження", desc: "Чистка від пилу, заміна термопасти, перевірка системи охолодження.", price: "від 300 грн" },
  { icon: "◫", title: "Заміна компонентів", desc: "Встановлення нових HDD/SSD, RAM, відеокарт, блоків живлення.", price: "від 200 грн" },
  { icon: "◪", title: "Програмне забезпечення", desc: "Встановлення ОС, драйверів, антивірусів, відновлення даних.", price: "від 200 грн" },
  { icon: "◬", title: "Ремонт ноутбуків", desc: "Заміна матриць, клавіатур, роз'ємів живлення, корпусних деталей.", price: "від 400 грн" },
  { icon: "◭", title: "Мережа та Wi-Fi", desc: "Налаштування роутерів, домашньої мережі, Wi-Fi точок доступу.", price: "від 250 грн" },
];

export default function HomePage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [orderModal, setOrderModal] = useState(null);

  const handleOrder = (serviceName) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    setOrderModal(serviceName);
  };

  return (
    <div>
      {orderModal && (
        <OrderModal serviceName={orderModal} onClose={() => setOrderModal(null)} />
      )}

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Ремонт комп'ютерів<br />і ноутбуків
          </h1>
          <p className={styles.heroSub}>
            Швидка діагностика, якісний ремонт, гарантія на всі роботи.
            Більше 3 000 задоволених клієнтів у місті.
          </p>
          <div className={styles.heroBtns}>
            <Link to="/services" className={styles.btnPrimary}>Переглянути послуги</Link>
            {!currentUser && (
              <Link to="/register" className={styles.btnOutline}>Зареєструватись</Link>
            )}
            {currentUser && (
              <Link to="/cabinet" className={styles.btnOutline}>Мій кабінет</Link>
            )}
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Основні послуги</h2>
            <Link to="/services" className={styles.sectionLink}>Всі послуги</Link>
          </div>
          <div className={styles.cardsGrid}>
            {SERVICES.map((s) => (
              <div key={s.title} className={styles.serviceCard}>
                <div className={styles.serviceIcon}>{s.icon}</div>
                <h3 className={styles.serviceTitle}>{s.title}</h3>
                <p className={styles.serviceDesc}>{s.desc}</p>
                <div className={styles.servicePrice}>{s.price}</div>
                <button
                  className={styles.orderBtn}
                  style={{ marginTop: "12px", width: "100%" }}
                  onClick={() => handleOrder(s.title)}
                >
                  {currentUser ? "Замовити" : "Увійти та замовити"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!currentUser && (
        <section className={styles.cta}>
          <div className={styles.container}>
            <div className={styles.ctaBox}>
              <h2 className={styles.ctaTitle}>Залиште заявку онлайн</h2>
              <p className={styles.ctaSub}>
                Зареєструйтесь, щоб подати заявку на ремонт та відстежувати статус вашого пристрою в особистому кабінеті.
              </p>
              <div className={styles.ctaBtns}>
                <Link to="/register" className={styles.btnPrimary}>Зареєструватись</Link>
                <Link to="/login" className={styles.btnOutline}>Вже маю акаунт</Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
