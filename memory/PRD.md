# PRD — Продуктова Хатка (Demo)

## Original Problem
Демонстраційний сайт для локального продуктового магазину «Продуктова Хатка» (м. Суми). Мова — українська. Стиль — сучасний e-commerce + сільський затишок «хатки». Не копіювати ATB/Сільпо/VARUS, взяти найкращі UX-ідеї.

## Architecture
- **Backend**: FastAPI + MongoDB (motor). All routes prefixed `/api`.
- **Frontend**: React 19 + React Router 7 + Tailwind + Shadcn UI + Sonner + Lucide icons + framer-motion (bundled).
- **State**: Cart in React Context, persisted to localStorage (`hatka_cart_v1`).

## User Personas
- **Локальний клієнт (Sumy)** — хоче швидко знайти продукти, побачити акції, оформити самовивіз чи доставку.
- **Власник магазину** — приймає замовлення через Viber або дзвінок; заявки зберігаються в БД.

## Core Requirements (static)
1. Українська мова, теплі кольори (кремовий, темно-зелений, червоний, медовий, крафт).
2. Головна, Каталог, Акції, Магазини, Кошик-drawer.
3. Категорії з випадаючим меню, пошук, фільтр акцій, сортування.
4. Кошик: імʼя, телефон, самовивіз/доставка, магазин/адреса, час, спосіб звʼязку.
5. Кнопки «Оформити заявку», «Відкрити Viber», «Скопіювати».
6. Гаряча лінія: +380 95 867 04 35, 8:00-21:00.
7. Демо-банер на кожній сторінці.
8. Мобільна адаптивність, без горизонтального скролу.

## Implemented (2026-02-08)
- ✅ Full-stack MVP with 10 categories, 38 seeded products, 4 promotions, 4 stores.
- ✅ Home (hero, categories bento, promo banners, hot deals, benefits, CTA).
- ✅ Catalog with sidebar categories, search, promo filter, sorting.
- ✅ Promotions page with 4 promo banners + product grid.
- ✅ Stores page with 4 Sumy addresses + OpenStreetMap + Google Maps route.
- ✅ Cart drawer (right slide) with quantity, checkout form, POST /api/orders, Viber deep link, copy-to-clipboard.
- ✅ Mobile drawer nav + hotline button.
- ✅ EMERGENT_LLM_KEY added to backend/.env for future Gemini Nano Banana image generation.
- ✅ 100% test pass (backend + frontend E2E).

## Backlog / P1
- Generate custom AI product images via Nano Banana (currently using Unsplash — better quality real photos for MVP demo).
- Admin panel for orders management.
- Product detail modal/page.
- Product wishlist / favorites.

## P2
- Analytics dashboard for orders.
- Loyalty program mock.
- Multi-store inventory (per store stock).
- Newsletter signup with double opt-in.
