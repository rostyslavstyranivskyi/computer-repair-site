import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import GoogleIcon from "../../components/GoogleIcon/GoogleIcon";
import styles from "../../App.module.css";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("Паролі не співпадають.");
    if (password.length < 6) return setError("Пароль має бути щонайменше 6 символів.");
    setLoading(true);
    try {
      await register(email, password, name);
      navigate("/cabinet");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("Цей email вже зареєстрований.");
      } else {
        setError("Помилка реєстрації. Спробуйте ще раз.");
      }
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate("/cabinet");
    } catch {
      setError("Помилка входу через Google. Спробуйте ще раз.");
    }
    setLoading(false);
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>Реєстрація</h1>
          <p className={styles.authSub}>Створіть акаунт для подачі заявок</p>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}

        <button
          type="button"
          className={styles.btnGoogle}
          onClick={handleGoogle}
          disabled={loading}
        >
          <GoogleIcon /> Зареєструватись через Google
        </button>

        <div className={styles.authDivider}><span>або</span></div>

        <form onSubmit={handleSubmit} className={styles.authForm}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Ваше ім'я</label>
            <input
              type="text"
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Іван Іваненко"
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Email</label>
            <input
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Пароль</label>
            <input
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Мін. 6 символів"
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Підтвердження пароля</label>
            <input
              type="password"
              className={styles.input}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Повторіть пароль"
              required
            />
          </div>
          <button
            type="submit"
            className={`${styles.btnPrimary} ${styles.btnFull}`}
            disabled={loading}
          >
            {loading ? "Реєстрація..." : "Зареєструватись"}
          </button>
        </form>

        <p className={styles.authFooter}>
          Вже маєте акаунт? <Link to="/login">Увійти</Link>
        </p>
      </div>
    </div>
  );
}
