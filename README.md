# TechFix — Сайт фірми з ремонту комп'ютерів

React-додаток з Firebase Authentication, Firestore та Firebase Hosting.

---

## Стек технологій

- **React 18** + React Router v6
- **Firebase 10**: Authentication, Firestore, Hosting
- **CSS Modules** (без зовнішніх UI-бібліотек)

---

## Ролі користувачів

| Стан | Можливості |
|---|---|
| **Неавторизований** | Головна, Послуги, Ціни, Контакти, Реєстрація/Вхід |
| **Авторизований клієнт** | + Особистий кабінет, подача заявок, перегляд статусів |
| **Адміністратор** | + Панель адміна: всі заявки, зміна статусів, управління ролями |

---

## Налаштування Firebase

### 1. Створення проекту

1. Перейдіть на [console.firebase.google.com](https://console.firebase.google.com/)
2. Натисніть "Add project" та створіть новий проект
3. Назвіть проект, наприклад: `techfix-ua`

### 2. Увімкнення Authentication

1. У лівому меню: **Build → Authentication**
2. Натисніть "Get started"
3. Вкладка **Sign-in method** → увімкніть **Email/Password**

### 3. Створення Firestore Database

1. У лівому меню: **Build → Firestore Database**
2. Натисніть "Create database"
3. Оберіть **"Start in production mode"** (потім застосуємо правила)
4. Оберіть регіон (рекомендовано: `europe-west1`)

### 4. Отримання конфігурації Firebase

1. **Project Settings** (шестерня вгорі ліворуч) → вкладка **General**
2. Прокрутіть до **"Your apps"** → натисніть іконку `</>`  (Web)
3. Дайте назву додатку і натисніть **Register app**
4. Скопіюйте об'єкт `firebaseConfig`

### 5. Вставте конфіг у проект

Відкрийте файл `src/firebase.js` та замініть значення:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### 6. Застосування правил безпеки Firestore

1. У консолі Firestore → вкладка **Rules**
2. Вставте вміст файлу `firestore.rules` та натисніть **Publish**

---

## Створення першого адміністратора

Після реєстрації першого користувача через сайт:

1. У Firebase Console → **Firestore Database**
2. Відкрийте колекцію `users`
3. Знайдіть документ потрібного користувача
4. Змініть поле `role` з `"client"` на `"admin"`

Після цього цей користувач матиме доступ до **панелі адміністратора** (`/admin`).

---

## Запуск проекту локально

```bash
# Встановлення залежностей
npm install

# Запуск dev-сервера
npm start
```

Відкрийте [http://localhost:3000](http://localhost:3000)

---

## Деплой на Firebase Hosting

### Встановлення Firebase CLI

```bash
npm install -g firebase-tools
```

### Авторизація

```bash
firebase login
```

### Ініціалізація проекту (якщо ще не зроблено)

```bash
firebase init hosting
```

Оберіть:
- Use an existing project → ваш проект
- Public directory: `build`
- Single-page app: **Yes**
- Overwrite `build/index.html`: **No**

### Збірка та деплой

```bash
npm run build
firebase deploy
```

Або одночасно:
```bash
npm run deploy
```

---

## Структура проекту

```
src/
  firebase.js        # Конфігурація Firebase
  AuthContext.js     # Контекст авторизації
  App.js             # Головний компонент, всі сторінки
  App.module.css     # Стилі (CSS Modules)
  index.js           # Точка входу
  index.css          # Глобальні CSS-змінні
public/
  index.html         # HTML-шаблон
firebase.json        # Конфігурація хостингу
firestore.rules      # Правила безпеки Firestore
.firebaserc          # ID Firebase-проекту
```

---

## Структура Firestore

### Колекція `users`
```
users/{uid}
  name: string
  email: string
  role: "client" | "admin"
  createdAt: string (ISO)
```

### Колекція `orders`
```
orders/{orderId}
  userId: string
  userName: string
  userEmail: string
  device: string
  issue: string
  phone: string
  status: "new" | "in_progress" | "ready" | "done" | "cancelled"
  comment: string (коментар майстра)
  createdAt: Timestamp
```

---

## Сторінки

| Шлях | Сторінка | Доступ |
|---|---|---|
| `/` | Головна | Всі |
| `/services` | Послуги та ціни | Всі |
| `/prices` | Пакети обслуговування | Всі |
| `/contacts` | Контакти | Всі |
| `/login` | Вхід | Всі |
| `/register` | Реєстрація | Всі |
| `/cabinet` | Особистий кабінет | Авторизовані |
| `/admin` | Панель адміністратора | Адміни |
