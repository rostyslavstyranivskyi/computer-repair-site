import React, { useState, useEffect } from "react";
import {
  collection, getDocs, updateDoc, deleteDoc,
  doc, writeBatch, query, where,
} from "firebase/firestore";
import { db } from "../../firebase";
import styles from "../../App.module.css";

const STATUS_INFO = {
  new:         { label: "Нова",      color: "#2563eb" },
  in_progress: { label: "В роботі",  color: "#d97706" },
  ready:       { label: "Готово",    color: "#16a34a" },
  done:        { label: "Видано",    color: "#6b6560" },
  cancelled:   { label: "Скасовано", color: "#dc2626" },
};

export default function AdminPage() {
  const [orders, setOrders]           = useState([]);
  const [users, setUsers]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [tab, setTab]                 = useState("orders");
  const [filter, setFilter]           = useState("all");
  const [editOrder, setEditOrder]     = useState(null);
  const [editStatus, setEditStatus]   = useState("");
  const [editComment, setEditComment] = useState("");
  const [saving, setSaving]           = useState(false);
  const [deletingUserId, setDeletingUserId] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "orders"));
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

  const loadUsers = async () => {
    try {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadOrders();
    loadUsers();
  }, []);

  const openEdit = (order) => {
    setEditOrder(order);
    setEditStatus(order.status);
    setEditComment(order.comment || "");
  };

  const saveOrder = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "orders", editOrder.id), {
        status: editStatus,
        comment: editComment,
      });
      setEditOrder(null);
      loadOrders();
    } catch (e) {
      console.error(e);
    }
    setSaving(false);
  };

  const deleteOrder = async (id) => {
    if (!window.confirm("Видалити цю заявку?")) return;
    await deleteDoc(doc(db, "orders", id));
    loadOrders();
  };

  const changeUserRole = async (userId, newRole) => {
    await updateDoc(doc(db, "users", userId), { role: newRole });
    loadUsers();
  };

  const deleteUser = async (user) => {
    const userOrderCount = orders.filter((o) => o.userId === user.id).length;
    if (!window.confirm(
      `Видалити користувача «${user.name}»?\n\n` +
      `Разом з ним буде видалено ${userOrderCount} заявок.\n\n` +
      `Увага: акаунт у Firebase Auth не видаляється — ` +
      `для повного видалення потрібен серверний доступ.`
    )) return;

    setDeletingUserId(user.id);
    try {
      const batch = writeBatch(db);

      // Видаляємо всі заявки користувача
      const ordersSnap = await getDocs(
        query(collection(db, "orders"), where("userId", "==", user.id))
      );
      ordersSnap.forEach((d) => batch.delete(d.ref));

      // Видаляємо документ користувача
      batch.delete(doc(db, "users", user.id));

      await batch.commit();

      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setOrders((prev) => prev.filter((o) => o.userId !== user.id));
    } catch (e) {
      console.error(e);
      alert("Помилка при видаленні. Перевірте консоль.");
    }
    setDeletingUserId(null);
  };

  const filteredOrders = filter === "all"
    ? orders
    : orders.filter((o) => o.status === filter);

  const counts = Object.fromEntries(
    Object.keys(STATUS_INFO).map((k) => [k, orders.filter((o) => o.status === k).length])
  );

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.adminHeader}>
          <h1 className={styles.pageTitle}>Панель адміністратора</h1>
        </div>

        {/* Summary stats */}
        <div className={styles.adminStats}>
          <div className={styles.adminStat}>
            <div className={styles.adminStatNum}>{orders.length}</div>
            <div className={styles.adminStatLabel}>Всього заявок</div>
          </div>
          {Object.entries(STATUS_INFO).map(([k, v]) => (
            <div key={k} className={styles.adminStat}>
              <div className={styles.adminStatNum} style={{ color: v.color }}>{counts[k] || 0}</div>
              <div className={styles.adminStatLabel}>{v.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === "orders" ? styles.tabActive : ""}`}
            onClick={() => setTab("orders")}
          >
            Заявки
          </button>
          <button
            className={`${styles.tab} ${tab === "users" ? styles.tabActive : ""}`}
            onClick={() => setTab("users")}
          >
            Користувачі
          </button>
        </div>

        {/* Orders tab */}
        {tab === "orders" && (
          <>
            <div className={styles.filterRow}>
              {[["all", "Всі"], ...Object.entries(STATUS_INFO).map(([k, v]) => [k, v.label])].map(
                ([val, label]) => (
                  <button
                    key={val}
                    className={`${styles.filterBtn} ${filter === val ? styles.filterBtnActive : ""}`}
                    onClick={() => setFilter(val)}
                  >
                    {label}
                  </button>
                )
              )}
            </div>

            {loading ? (
              <div className={styles.loadingText}>Завантаження...</div>
            ) : filteredOrders.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>◫</div>
                <p>Заявок за вибраним фільтром немає.</p>
              </div>
            ) : (
              <div className={styles.adminTable}>
                <div className={styles.adminTableHead}>
                  <span>Клієнт</span>
                  <span>Пристрій</span>
                  <span>Статус</span>
                  <span>Дата</span>
                  <span>Дії</span>
                </div>
                {filteredOrders.map((order) => {
                  const st = STATUS_INFO[order.status] || STATUS_INFO.new;
                  return (
                    <div key={order.id} className={styles.adminTableRow}>
                      <span>
                        <div className={styles.adminRowName}>{order.userName}</div>
                        <div className={styles.adminRowEmail}>{order.userEmail}</div>
                      </span>
                      <span>
                        <div>{order.device}</div>
                        <div className={styles.adminRowIssue}>{order.issue}</div>
                      </span>
                      <span>
                        <span className={styles.statusDot} style={{ color: st.color }}>
                          ● {st.label}
                        </span>
                      </span>
                      <span className={styles.adminRowDate}>
                        {order.createdAt?.toDate
                          ? order.createdAt.toDate().toLocaleDateString("uk-UA")
                          : "—"}
                      </span>
                      <span className={styles.adminActions}>
                        <button className={styles.actionBtn} onClick={() => openEdit(order)}>
                          Редагувати
                        </button>
                        <button
                          className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                          onClick={() => deleteOrder(order.id)}
                        >
                          Видалити
                        </button>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Users tab */}
        {tab === "users" && (
          <div className={styles.adminTable}>
            <div className={styles.adminTableHead}>
              <span>Ім'я</span>
              <span>Email</span>
              <span>Роль</span>
              <span>Заявок</span>
              <span>Дії</span>
            </div>
            {users.map((user) => {
              const userOrderCount = orders.filter((o) => o.userId === user.id).length;
              const isDeleting = deletingUserId === user.id;
              return (
                <div key={user.id} className={styles.adminTableRow}>
                  <span>
                    <div className={styles.adminRowName}>{user.name}</div>
                    <div className={styles.adminRowDate}>
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString("uk-UA") : "—"}
                    </div>
                  </span>
                  <span className={styles.adminRowEmail}>{user.email}</span>
                  <span>
                    <span className={`${styles.rolePill} ${user.role === "admin" ? styles.rolePillAdmin : ""}`}>
                      {user.role === "admin" ? "Адміністратор" : "Клієнт"}
                    </span>
                  </span>
                  <span>
                    <span className={styles.orderCountBadge}>{userOrderCount}</span>
                  </span>
                  <span className={styles.adminActions}>
                    <button
                      className={styles.actionBtn}
                      onClick={() => changeUserRole(user.id, user.role === "admin" ? "client" : "admin")}
                    >
                      {user.role === "admin" ? "→ Клієнт" : "→ Адмін"}
                    </button>
                    <button
                      className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                      onClick={() => deleteUser(user)}
                      disabled={isDeleting}
                    >
                      {isDeleting ? "..." : "Видалити"}
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Edit modal */}
        {editOrder && (
          <div className={styles.modalOverlay} onClick={() => setEditOrder(null)}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <h2 className={styles.modalTitle}>Редагувати заявку</h2>
              <div className={styles.modalInfo}>
                <div><strong>{editOrder.device}</strong></div>
                <div className={styles.adminRowIssue}>{editOrder.issue}</div>
                <div>{editOrder.userName} / {editOrder.phone}</div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Статус заявки</label>
                <select
                  className={styles.input}
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                >
                  {Object.entries(STATUS_INFO).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Коментар для клієнта</label>
                <textarea
                  className={styles.textarea}
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  rows={3}
                  placeholder="Повідомте клієнта про стан ремонту..."
                />
              </div>
              <div className={styles.modalBtns}>
                <button className={styles.btnOutline} onClick={() => setEditOrder(null)}>
                  Скасувати
                </button>
                <button className={styles.btnPrimary} onClick={saveOrder} disabled={saving}>
                  {saving ? "Збереження..." : "Зберегти"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
