import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import OrderModal from "../../components/OrderModal/OrderModal";
import styles from "../../App.module.css";

const PLANS = [
  {
    name: "Базовий",
    price: "799",
    period: "на рік",
    popular: false,
    features: [
      "1 планова чистка на рік",
      "Діагностика при зверненні",
      "Телефонна консультація",
      "Знижка 5% на ремонт",
    ],
  },
  {
    name: "Стандарт",
    price: "1 499",
    period: "на рік",
    popular: true,
    features: [
      "2 планові чистки на рік",
      "Пріоритетна черга",
      "Онлайн-консультації",
      "Знижка 10% на ремонт",
      "Безкоштовна діагностика",
    ],
  },
  {
    name: "Бізнес",
    price: "3 999",
    period: "на рік",
    popular: false,
    features: [
      "До 5 пристроїв",
      "4 чистки на рік",
      "Виїзд спеціаліста",
      "Знижка 15% на запчастини",
      "Підтримка 7 днів на тиждень",
      "Резервне копіювання даних",
    ],
  },
];

export default function PricesPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [orderModal, setOrderModal] = useState(null);

  const handleSelectPlan = (planName, planPrice) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    setOrderModal(`Пакет «${planName}» — ${planPrice} грн/рік`);
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Пакети обслуговування</h1>
          <p className={styles.pageSubtitle}>
            Оберіть зручний пакет для регулярного обслуговування вашої техніки.
          </p>
        </div>

        <div className={styles.plansGrid}>
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`${styles.planCard} ${plan.popular ? styles.planCardPopular : ""}`}
            >
              {plan.popular && <div className={styles.planBadge}>Популярний</div>}
              <div className={styles.planName}>{plan.name}</div>
              <div className={styles.planPrice}>
                <span className={styles.planAmount}>{plan.price}</span>
                <span className={styles.planCurrency}> грн</span>
              </div>
              <div className={styles.planPeriod}>{plan.period}</div>
              <ul className={styles.planFeatures}>
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <button
                className={plan.popular ? styles.btnPrimary : styles.btnOutline}
                style={{ width: "100%", marginTop: "auto" }}
                onClick={() => handleSelectPlan(plan.name, plan.price)}
              >
                {currentUser ? "Обрати план" : "Увійти та обрати"}
              </button>
            </div>
          ))}
        </div>

        {!currentUser && (
          <p style={{ textAlign: "center", marginTop: "2rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Щоб оформити пакет,{" "}
            <Link to="/login" style={{ color: "var(--accent)" }}>увійдіть в акаунт</Link>
            {" "}або{" "}
            <Link to="/register" style={{ color: "var(--accent)" }}>зареєструйтесь</Link>.
          </p>
        )}
      </div>

      {orderModal && (
        <OrderModal serviceName={orderModal} onClose={() => setOrderModal(null)} />
      )}
    </div>
  );
}
