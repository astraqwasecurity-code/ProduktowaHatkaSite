# PRD — Продуктова Хатка (Production E-commerce)

## Latest state (Iteration 4 — 2026-02-10)

Full production e-commerce site for local Ukrainian grocery chain in Sumy.

## Architecture
- **Frontend**: React 19 + React Router 7 + Tailwind + Shadcn UI + Sonner + lucide-react
- **Backend**: FastAPI + MongoDB (motor)
- **Auth**: Emergent Google OAuth (email allowlist for admins)
- **Payment**: Stripe Checkout (test key `sk_test_emergent`)
- **Language**: UA (default) + EN toggle
- **Theme**: Light + Dark toggle
- **City**: Geolocation-based (12 Ukrainian cities)

## Personas
- **Customer** — brows catalog, searches products, adds to cart, checkouts with cash/card/online
- **Owner/Admin** — manages products (CRUD), sets prices/discounts with dates, imports from CSV, processes orders through status pipeline

## Core Requirements (static)
1. UA language default, EN optional
2. Real store info (8 stores in Sumy)
3. Working cart + checkout with 3 payment methods
4. Admin panel for product/order management
5. CSV import for bulk product updates
6. No "Demo" mentions anywhere (except platform "Made with Emergent" widget — removes on deploy)

## Implemented Features (Iter 4)

### Storefront
- Home: hero, category tiles with real photos, promo cards, hot deals, benefits, CTA
- Catalog: 10 categories × 38 seeded products; sort (popularity/price asc/desc/discount/new); filters (category, price range, availability, promo, brand); search with autocomplete suggestions
- Promotions page with weekly promo cards
- Stores page: 8 real Sumy addresses + OpenStreetMap iframe + Google Maps route link
- Cart drawer + `/checkout` page: name, phone, pickup/delivery, store, time, contact method, payment method (cash/card_on_delivery/online), comment
- Stripe Checkout redirect for online payment + status polling
- Inline stepper (− qty +) in product cards, no top toast
- Search autocomplete: debounced, keyboard nav, top-6 results with images
- City picker: geolocation auto-detect + 12-city list + banner "Delivery from Sumy" for cities without stores
- Red brand text "Продуктова Хатка" beside logo (per user request)

### Admin Panel (`/admin`)
- Google OAuth login (ADMIN_EMAILS allowlist)
- Overview: stats + last 5 orders
- Products: CRUD via modal editor with fields: name, name_en, category, price, old_price, weight, description, image URL, brand, tags, promo_start/promo_end datetimes, available/is_new/is_hit toggles
- Toggle availability inline (green/red button)
- Orders: filter by status (new/accepted/preparing/ready/delivered/cancelled) + expand for details + change status
- CSV Import: upload with UA headers (Назва, Категорія, Ціна, Стара ціна, Наявність, Опис, Фото URL, Вага, Бренд); dedupes by name; downloadable template

### Backend endpoints
- Public: `/api/categories`, `/api/products` (with filters), `/api/promotions`, `/api/stores`, `/api/orders` (POST/GET)
- Auth: `/api/auth/session`, `/api/auth/me`, `/api/auth/logout`
- Admin: `/api/admin/stats`, `/api/admin/orders` (GET/PATCH), `/api/admin/products` (CRUD), `/api/admin/categories` (CRUD), `/api/admin/products/import` (multipart), `/api/admin/import/template`
- Payment: `/api/checkout/session`, `/api/checkout/status/{sid}`, `/api/webhook/stripe`

### Testing (Iter 4)
- Backend: 27/27 pytest passing (auth guards, admin CRUD, filters, Stripe, CSV import)
- Frontend: 100% flows (home no demo, admin login, admin protect, 4 admin subpages, checkout nav + submit)

## Roadmap / Backlog

### P1 — Ready-to-add
- LiqPay integration (Ukrainian Stripe equivalent) — mirror /api/checkout/session
- Nova Poshta API for delivery city/branch selection
- SMS/Telegram notifications to admin on new order
- Multi-photo product gallery + product detail page

### P2 — Business features
- CRM/1С sync endpoint for inventory
- Loyalty points program
- Newsletter subscription with double opt-in
- Per-store inventory (stock per location)
- Product reviews & ratings

### P3 — Infra
- Split server.py into routers (auth/admin/csv/stripe modules) — currently ~750 lines
- MinIO/S3 for image uploads (currently URL only)
