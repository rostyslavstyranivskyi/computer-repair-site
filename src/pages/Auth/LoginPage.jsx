import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import GoogleIcon from "../../components/GoogleIcon/GoogleIcon";
import styles from "../../App.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/cabinet");
    } catch {
      setError("Невірний email або пароль. Перевірте дані та спробуйте знову.");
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
          <h1 className={styles.authTitle}>Вхід в кабінет</h1>
          <p className={styles.authSub}>Введіть свої дані для входу</p>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}

        <button
          type="button"
          className={styles.btnGoogle}
          onClick={handleGoogle}
          disabled={loading}
        >
          <GoogleIcon /> Увійти через Google
        </button>

        <div className={styles.authDivider}><span>або</span></div>

        <form onSubmit={handleSubmit} className={styles.authForm}>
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
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            className={`${styles.btnPrimary} ${styles.btnFull}`}
            disabled={loading}
          >
            {loading ? "Вхід..." : "Увійти"}
          </button>
        </form>

        <p className={styles.authFooter}>
          Немає акаунту? <Link to="/register">Зареєструватись</Link>
        </p>
      </div>
    </div>
  );
}
