import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import OrderModal from "../../components/OrderModal/OrderModal";
import styles from "../../App.module.css";

const SERVICES = [
  {
    category: "Діагностика",
    items: [
      { name: "Загальна апаратна діагностика", price: "150–250 грн", time: "1–2 год" },
      { name: "Діагностика ноутбука", price: "200–350 грн", time: "1–3 год" },
      { name: "Стрес-тест системи", price: "200 грн", time: "2–4 год" },
    ],
  },
  {
    category: "Технічне обслуговування",
    items: [
      { name: "Чистка ПК від пилу", price: "250–350 грн", time: "1 год" },
      { name: "Чистка ноутбука + термопаста", price: "350–500 грн", time: "1–2 год" },
      { name: "Заміна термопасти (ПК)", price: "150–200 грн", time: "30 хв" },
    ],
  },
  {
    category: "Заміна комплектуючих",
    items: [
      { name: "Встановлення SSD", price: "200 грн + вартість", time: "30 хв" },
      { name: "Встановлення/додавання RAM", price: "150 грн + вартість", time: "20 хв" },
      { name: "Заміна блоку живлення", price: "250 грн + вартість", time: "1 год" },
      { name: "Заміна відеокарти", price: "300 грн + вартість", time: "1 год" },
      { name: "Заміна матриці ноутбука", price: "500–800 грн + вартість", time: "1–2 год" },
      { name: "Заміна клавіатури ноутбука", price: "300–500 грн + вартість", time: "1 год" },
    ],
  },
  {
    category: "Програмне забезпечення",
    items: [
      { name: "Встановлення Windows 10/11", price: "350 грн", time: "1–2 год" },
      { name: "Відновлення даних (базове)", price: "від 500 грн", time: "2–24 год" },
      { name: "Видалення вірусів", price: "300–500 грн", time: "1–3 год" },
      { name: "Оптимізація системи", price: "250 грн", time: "1–2 год" },
      { name: "Налаштування Windows + драйвери", price: "400 грн", time: "2–3 год" },
    ],
  },
  {
    category: "Мережа",
    items: [
      { name: "Налаштування роутера", price: "250–350 грн", time: "30–60 хв" },
      { name: "Прокладка мережевого кабелю (до 10м)", price: "від 300 грн", time: "1–2 год" },
      { name: "Налаштування VPN", price: "200 грн", time: "30 хв" },
    ],
  },
];

export default function ServicesPage() {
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
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Послуги та ціни</h1>
          <p className={styles.pageSubtitle}>
            Детальний перелік послуг з орієнтовними цінами та термінами виконання.
            Точна вартість визначається після діагностики.
          </p>
        </div>

        <div className={styles.servicesList}>
          {SERVICES.map((cat) => (
            <div key={cat.category} className={styles.serviceCategory}>
              <h2 className={styles.catTitle}>{cat.category}</h2>
              <div className={styles.catTable}>
                <div className={styles.catTableHeader}>
                  <span>Послуга</span>
                  <span>Вартість</span>
                  <span>Термін</span>
                  <span></span>
                </div>
                {cat.items.map((item) => (
                  <div key={item.name} className={styles.catTableRow}>
                    <span>{item.name}</span>
                    <span className={styles.tablePrice}>{item.price}</span>
                    <span className={styles.tableTime}>{item.time}</span>
                    <span>
                      <button
                        className={styles.orderBtn}
                        onClick={() => handleOrder(item.name)}
                      >
                        {currentUser ? "Замовити" : "Увійти"}
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.noteBox}>
          <strong>Примітка.</strong> Вказані ціни є орієнтовними. Остаточна вартість
          погоджується після діагностики та консультації з клієнтом. Гарантія на всі
          виконані роботи — 30 днів.
        </div>
      </div>

      {orderModal && (
        <OrderModal serviceName={orderModal} onClose={() => setOrderModal(null)} />
      )}
    </div>
  );
}
