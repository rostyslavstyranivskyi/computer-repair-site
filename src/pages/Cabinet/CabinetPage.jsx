import React, { useState, useEffect } from "react";
import {
  collection, addDoc, getDocs, updateDoc, deleteDoc,
  doc, query, where, serverTimestamp,
} from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { db, auth } from "../../firebase";
import { useAuth } from "../../AuthContext";
import { validateUkrPhone } from "../../utils/phoneValidation";
import styles from "../../App.module.css";

const STATUS_INFO = {
  new:         { label: "Нова",      color: "#2563eb", bg: "#eff6ff" },
  in_progress: { label: "В роботі",  color: "#d97706", bg: "#fffbeb" },
  ready:       { label: "Готово",    color: "#16a34a", bg: "#f0fdf4" },
  done:        { label: "Видано",    color: "#6b6560", bg: "#f0ede8" },
  cancelled:   { label: "Скасовано", color: "#dc2626", bg: "#fef2f2" },
};

export default function CabinetPage() {
  const { currentUser, userRole } = useAuth();

  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState({ device: "", issue: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]       = useState("");
  const [formError, setFormError]   = useState("");

  // inline edit
  const [editingId, setEditingId]   = useState(null);
  const [editForm, setEditForm]     = useState({ device: "", issue: "", phone: "" });
  const [editSaving, setEditSaving] = useState(false);

  // profile editing
  const [showProfile, setShowProfile]   = useState(false);
  const [profileForm, setProfileForm]   = useState({ name: "", phone: "" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "orders"), where("userId", "==", currentUser.uid));
      const snap = await getDocs(q);
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      docs.sort((a, b) => {
        const at = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const bt = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return bt - at;
      });
      setOrders(docs);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { loadOrders(); }, []); // eslint-disable-line

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validateUkrPhone(form.phone)) {
      setFormError("Введіть коректний номер телефону (наприклад: 097 123-45-67)");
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
      setSuccess("Заявку подано! Ми зв'яжемося з вами найближчим часом.");
      setForm({ device: "", issue: "", phone: "" });
      setShowForm(false);
      loadOrders();
    } catch (e) {
      console.error(e);
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Видалити заявку? Цю дію не можна скасувати.")) return;
    try {
      await deleteDoc(doc(db, "orders", id));
      setOrders((prev) => prev.filter((o) => o.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const startEdit = (order) => {
    setEditingId(order.id);
    setEditForm({ device: order.device, issue: order.issue, phone: order.phone });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ device: "", issue: "", phone: "" });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!validateUkrPhone(editForm.phone)) {
      setFormError("Введіть коректний номер телефону (наприклад: 097 123-45-67)");
      return;
    }
    setFormError("");
    setEditSaving(true);
    try {
      await updateDoc(doc(db, "orders", editingId), {
        device: editForm.device,
        issue: editForm.issue,
        phone: editForm.phone,
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === editingId ? { ...o, ...editForm } : o))
      );
      cancelEdit();
    } catch (e) {
      console.error(e);
    }
    setEditSaving(false);
  };

  const openProfile = () => {
    setProfileForm({
      name:  currentUser?.displayName || "",
      phone: "",
    });
    // Load current phone from Firestore
    (async () => {
      try {
        const { getDoc } = await import("firebase/firestore");
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        if (snap.exists()) {
          setProfileForm({
            name:  snap.data().name  || currentUser?.displayName || "",
            phone: snap.data().phone || "",
          });
        }
      } catch {}
    })();
    setProfileSuccess("");
    setShowProfile(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (profileForm.phone && !validateUkrPhone(profileForm.phone)) {
      setFormError("Введіть коректний номер телефону");
      return;
    }
    setFormError("");
    setProfileSaving(true);
    try {
      // Update Firebase Auth display name
      await updateProfile(auth.currentUser, { displayName: profileForm.name });
      // Update Firestore user document
      await updateDoc(doc(db, "users", currentUser.uid), {
        name:  profileForm.name,
        phone: profileForm.phone,
      });
      setProfileSuccess("Профіль оновлено успішно!");
    } catch (e) {
      console.error(e);
      setFormError("Помилка при збереженні. Спробуйте ще раз.");
    }
    setProfileSaving(false);
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.cabinetHeader}>
          <div>
            <h1 className={styles.pageTitle}>Особистий кабінет</h1>
            <p className={styles.pageSubtitle}>
              {currentUser?.displayName || currentUser?.email}
              {userRole === "admin" && (
                <span className={styles.roleTag}>Адміністратор</span>
              )}
            </p>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button className={styles.btnOutline} onClick={openProfile}>
              ✎ Профіль
            </button>
            <button
              className={styles.btnPrimary}
              onClick={() => { setShowForm(!showForm); setSuccess(""); setFormError(""); }}
            >
              {showForm ? "Скасувати" : "Нова заявка"}
            </button>
          </div>
        </div>

        {success   && <div className={styles.alertSuccess}>{success}</div>}
        {formError && <div className={styles.alertError}>{formError}</div>}

        {showForm && (
          <div className={styles.formCard}>
            <h2 className={styles.formCardTitle}>Нова заявка на ремонт</h2>
            <form onSubmit={handleSubmitOrder} className={styles.authForm}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Пристрій (модель, бренд)</label>
                <input
                  type="text" className={styles.input} value={form.device}
                  onChange={(e) => setForm({ ...form, device: e.target.value })}
                  placeholder="Наприклад: Lenovo IdeaPad 5, 2020" required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Опис проблеми</label>
                <textarea
                  className={styles.textarea} value={form.issue} rows={3}
                  onChange={(e) => setForm({ ...form, issue: e.target.value })}
                  placeholder="Опишіть несправність детально..." required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Контактний телефон</label>
                <input
                  type="tel" className={styles.input} value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+38 (0__) ___-__-__" required
                />
              </div>
              <button type="submit" className={styles.btnPrimary} disabled={submitting}>
                {submitting ? "Відправлення..." : "Подати заявку"}
              </button>
            </form>
          </div>
        )}

        <h2 className={styles.sectionTitle} style={{ marginBottom: "1rem" }}>Мої заявки</h2>

        {loading ? (
          <div className={styles.loadingText}>Завантаження...</div>
        ) : orders.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>◫</div>
            <p>У вас ще немає заявок. Подайте першу заявку на ремонт.</p>
          </div>
        ) : (
          <div className={styles.ordersList}>
            {orders.map((order) => {
              const st      = STATUS_INFO[order.status] || STATUS_INFO.new;
              const isNew   = order.status === "new";
              const isEditing = editingId === order.id;

              return (
                <div key={order.id} className={styles.orderCard}>
                  {isEditing ? (
                    <form onSubmit={handleSaveEdit}>
                      <div className={styles.orderEditHeader}>
                        <span className={styles.orderEditTitle}>Редагування заявки</span>
                        <span className={styles.statusBadge} style={{ color: st.color, background: st.bg }}>
                          {st.label}
                        </span>
                      </div>
                      <div className={styles.formGroup} style={{ marginTop: "0.75rem" }}>
                        <label className={styles.label}>Пристрій</label>
                        <input type="text" className={styles.input} value={editForm.device}
                          onChange={(e) => setEditForm({ ...editForm, device: e.target.value })} required />
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Опис проблеми</label>
                        <textarea className={styles.textarea} value={editForm.issue} rows={2}
                          onChange={(e) => setEditForm({ ...editForm, issue: e.target.value })} required />
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Телефон</label>
                        <input type="tel" className={styles.input} value={editForm.phone}
                          onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} required />
                      </div>
                      <div className={styles.orderEditBtns}>
                        <button type="button" className={styles.btnOutline} onClick={cancelEdit}>
                          Скасувати
                        </button>
                        <button type="submit" className={styles.btnPrimary} disabled={editSaving}>
                          {editSaving ? "Збереження..." : "Зберегти"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className={styles.orderTop}>
                        <div>
                          <div className={styles.orderDevice}>{order.device}</div>
                          <div className={styles.orderIssue}>{order.issue}</div>
                        </div>
                        <span className={styles.statusBadge} style={{ color: st.color, background: st.bg }}>
                          {st.label}
                        </span>
                      </div>
                      <div className={styles.orderBottom}>
                        <span>{order.phone}</span>
                        <span>
                          {order.createdAt?.toDate
                            ? order.createdAt.toDate().toLocaleDateString("uk-UA")
                            : "—"}
                        </span>
                      </div>
                      {order.comment && (
                        <div className={styles.orderComment}>
                          <strong>Коментар майстра:</strong> {order.comment}
                        </div>
                      )}
                      <div className={styles.orderActions}>
                        {isNew && (
                          <button className={styles.btnEditOrder} onClick={() => startEdit(order)}>
                            ✎ Редагувати
                          </button>
                        )}
                        <button className={styles.btnDeleteOrder} onClick={() => handleDelete(order.id)}>
                          ✕ Видалити
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Profile edit modal */}
      {showProfile && (
        <div className={styles.modalOverlay} onClick={() => setShowProfile(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>Редагувати профіль</h2>

            {profileSuccess && (
              <div className={styles.alertSuccess} style={{ marginBottom: "1rem" }}>
                {profileSuccess}
              </div>
            )}
            {formError && (
              <div className={styles.alertError} style={{ marginBottom: "1rem" }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className={styles.authForm}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Ім'я</label>
                <input
                  type="text"
                  className={styles.input}
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="Ваше ім'я"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Контактний телефон</label>
                <input
                  type="tel"
                  className={styles.input}
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+38 (0__) ___-__-__"
                />
                <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  Необов'язково
                </span>
              </div>
              <div className={styles.modalBtns}>
                <button
                  type="button"
                  className={styles.btnOutline}
                  onClick={() => { setShowProfile(false); setFormError(""); setProfileSuccess(""); }}
                >
                  Закрити
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={profileSaving}>
                  {profileSaving ? "Збереження..." : "Зберегти"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
