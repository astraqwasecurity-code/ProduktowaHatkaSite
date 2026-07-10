# Як передати сайт власнику магазину

Коротка інструкція для передачі проєкту клієнту після оплати.

---

## 1. Замінити ваш email на пошту власника

### Крок 1.1 — Отримайте Google-пошту власника
Попросіть у власника магазину **точну Google-пошту**, під якою він буде заходити в адмін-панель.
Приклад: `oleksandr.hatka@gmail.com`

### Крок 1.2 — Оновіть `backend/.env`
Відкрийте файл `/app/backend/.env` (або еквівалент на production-сервері) і замініть рядок:
```
ADMIN_EMAILS=flo4xii@gmail.com,admin@produktovahatka.ua
```
на:
```
ADMIN_EMAILS=oleksandr.hatka@gmail.com
```

Можна додати **кілька адмінів через кому** — напр., власник + бухгалтер:
```
ADMIN_EMAILS=oleksandr.hatka@gmail.com,accountant@hatka.com.ua
```

### Крок 1.3 — Перезапустіть backend
```bash
sudo supervisorctl restart backend
```

Через ~3 секунди в логах побачите:
```
Catalog seeded. Admin allowlist: ['oleksandr.hatka@gmail.com']
```

### Крок 1.4 — (Опційно) Видалити свій старий adminuser з БД
```bash
mongosh --eval "
use('test_database');
db.users.updateOne({email: 'flo4xii@gmail.com'}, {\$set: {role: 'customer'}});
db.user_sessions.deleteMany({user_id: db.users.findOne({email: 'flo4xii@gmail.com'})?.user_id});
"
```
Це:
- Зробить ваш акаунт звичайним customer (більше не буде доступу до `/admin/*`)
- Витре всі ваші активні session-токени

---

## 2. Що передати власнику

Надішліть власнику:

1. **URL сайту**: `https://<ваш-домен>.com`
2. **URL адмінки**: `https://<ваш-домен>.com/admin/login`
3. **Google-пошту**, яку ви додали в allowlist (щоб він увійшов саме нею)
4. **Файл `README.md`** з інструкціями (у корені проєкту `/app/README.md`)
5. **Ключові пункти** для швидкого старту:
   - Як додати перший товар: `/admin/products` → «Додати товар»
   - Як імпортувати з Excel: `/admin/import` → завантажити шаблон CSV
   - Як переглянути замовлення: `/admin/orders`
   - Гаряча лінія в footer/шапці: `+380 95 867 04 35`

---

## 3. Змінити візуальні дані під конкретного клієнта

### 3.1 Логотип і назва
`/app/frontend/src/constants/brand.js` — поле `logo` (URL на PNG/WebP), `name`, `hotline`, `socials`.

### 3.2 Магазини (адреси в Сумах)
`/app/backend/seed_data.py` → змінна `STORES`. Оновіть адреси, координати `lat/lng`, години роботи. Після зміни файл автоматично перезаписує колекцію при перезапуску backend.

### 3.3 Категорії
Через адмін-панель поки що не редагуються з UI (API готовий: `POST/PUT/DELETE /api/admin/categories`). Найшвидше — правити в `seed_data.py` → `CATEGORIES`.

### 3.4 Прибрати або залишити переклад EN
Якщо власник хоче тільки українську — можна прибрати кнопку `Globe` у `/app/frontend/src/components/Header.jsx` (data-testid: `lang-toggle` та `mobile-lang-toggle`).

---

## 4. Що підключити перед реальним запуском

### 4.1 Реальний Stripe-ключ (обов'язково для онлайн-оплати)
1. Власник заводить акаунт на https://stripe.com і активує його
2. Береться **живий** секретний ключ (починається з `sk_live_`)
3. Замінити у `/app/backend/.env`:
   ```
   STRIPE_API_KEY=sk_live_XXXXXXXX
   ```
4. Перезапустити backend

**Альтернатива для України: LiqPay** — популярніший для локального бізнесу. Не входить у поточну збірку, але легко додати (~30 хв роботи) — endpoint `POST /api/checkout/liqpay/session` за аналогією до Stripe.

### 4.2 Домен
Купити домен (напр. `produktovahatka.ua`), налаштувати DNS на deploy-платформу (Vercel/Netlify/Railway).

### 4.3 Deploy
```bash
# Frontend — Vercel/Netlify
vercel deploy --prod

# Backend — Railway/Render/Fly.io
railway up

# MongoDB — MongoDB Atlas (free tier достатньо для старту)
```

При деплої **автоматично зникне** віджет «Made with Emergent» — це виджет тільки для preview-режиму на платформі розробки.

### 4.4 SSL / HTTPS
Всі згадані хости (Vercel, Netlify, Railway) дають HTTPS автоматично. Потрібен лише правильний CORS у `backend/.env`:
```
CORS_ORIGINS=https://produktovahatka.ua,https://www.produktovahatka.ua
```

---

## 5. Швидка перевірка після передачі

Пройдіть з власником по чек-листу разом (10 хвилин):

- [ ] Власник заходить на `/admin/login`, тисне «Google», обирає **свою** пошту → бачить дашборд
- [ ] У `/admin/products` — додає тестовий товар «Тест», ставить ціну 1 грн → бачить у каталозі
- [ ] У `/admin/products` — видаляє цей тестовий товар
- [ ] У `/admin/orders` — робить тестове замовлення з іншого браузера/inkogniсно, потім змінює статус «Прийнято»
- [ ] `/admin/import` — завантажує шаблон, додає 1 рядок, імпортує, бачить у каталозі
- [ ] У шапці `+380 95 867 04 35` — власник підтверджує, що це його номер

Якщо всі 6 пунктів OK — сайт готовий до бойового старту.

---

## 6. Підтримка після продажу (пропозиція клієнту)

Запропонуйте власнику пакет технічної підтримки:
- **Базовий (безкоштовно на 30 днів)**: виправлення критичних багів
- **Стандарт (500 грн/міс)**: невеликі правки (новий товар масово, зміна тексту, банер), 2 звернення / міс
- **Розширений (1500 грн/міс)**: нові фічі (напр. LiqPay, Nova Poshta), пріоритетна відповідь <24 год

Це створює recurring revenue і зменшує ризик «а він же зламався».
