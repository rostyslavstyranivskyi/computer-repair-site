import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../AuthContext";
import { validateUkrPhone } from "../../utils/phoneValidation";
import styles from "../../App.module.css";

export default function OrderModal({ serviceName, onClose }) {
  const { currentUser } = useAuth();
  const [form, setForm] = useState({ device: "", issue: serviceName || "", phone: "" });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validateUkrPhone(form.phone)) {
      setError("Введіть коректний номер телефону (наприклад: +38 (097) 123-45-67)");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, "orders"), {
        ...form,
        userId: currentUser.uid,
        userName: currentUser.displayName || currentUser.email,
        userEmail: currentUser.email,
        status: "new",
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
    } catch (e) {
      console.error(e);
      setError("Помилка при подачі заявки. Спробуйте ще раз.");
    }
    setSubmitting(false);
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(ev) => ev.stopPropagation()}>
        {success ? (
          <>
            <h2 className={styles.modalTitle}>Заявку подано! ✓</h2>
            <div className={styles.alertSuccess} style={{ marginBottom: "1rem" }}>
              Дякуємо! Ми зв'яжемося з вами найближчим часом.
            </div>
            <button className={styles.btnPrimary} onClick={onClose}>Закрити</button>
          </>
        ) : (
          <>
            <h2 className={styles.modalTitle}>Замовити послугу</h2>
            {serviceName && (
              <p style={{ marginBottom: "1rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                Послуга: <strong style={{ color: "var(--text-primary)" }}>{serviceName}</strong>
              </p>
            )}
            {error && (
              <div className={styles.alertError} style={{ marginBottom: "1rem" }}>{error}</div>
            )}
            <form onSubmit={handleSubmit} className={styles.authForm}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Пристрій (модель, бренд)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={form.device}
                  onChange={(e) => setForm({ ...form, device: e.target.value })}
                  placeholder="Наприклад: Lenovo IdeaPad 5, 2020"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Опис проблеми</label>
                <textarea
                  className={styles.textarea}
                  value={form.issue}
                  onChange={(e) => setForm({ ...form, issue: e.target.value })}
                  placeholder="Опишіть несправність детально..."
                  rows={3}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Контактний телефон</label>
                <input
                  type="tel"
                  className={styles.input}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+38 (0__) ___-__-__"
                  required
                />
              </div>
              <div className={styles.modalBtns}>
                <button type="button" className={styles.btnOutline} onClick={onClose}>
                  Скасувати
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={submitting}>
                  {submitting ? "Відправлення..." : "Подати заявку"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
