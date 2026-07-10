"""Backend tests for Продуктова Хатка — iteration 4 (auth, admin, catalog filters, CSV, Stripe)."""
import io
import os

import pytest
import requests

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
ADMIN_TOKEN = "test_session_token_iter4_stable"  # pre-seeded in Mongo (see /app/memory/test_credentials.md)


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json", "Authorization": f"Bearer {ADMIN_TOKEN}"})
    return s


# ---------------- AUTH ----------------
class TestAuth:
    def test_me_without_cookie_401(self, api):
        r = api.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 401

    def test_session_invalid_id_401(self, api):
        r = api.post(f"{BASE_URL}/api/auth/session", json={"session_id": "not_a_real_session_xyz"})
        assert r.status_code == 401

    def test_me_with_admin_bearer_returns_admin(self, admin):
        r = admin.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["role"] == "admin"
        assert d["email"] == "admin@produktovahatka.ua"


# ---------------- ADMIN GUARDS ----------------
class TestAdminGuards:
    @pytest.mark.parametrize("method,path", [
        ("GET", "/api/admin/orders"),
        ("GET", "/api/admin/stats"),
        ("GET", "/api/admin/import/template"),
        ("POST", "/api/admin/products"),
        ("POST", "/api/admin/products/import"),
    ])
    def test_admin_endpoints_require_auth(self, api, method, path):
        r = api.request(method, f"{BASE_URL}{path}")
        assert r.status_code == 401, f"{method} {path} -> {r.status_code}"


# ---------------- ADMIN CRUD ----------------
class TestAdminCRUD:
    def test_stats(self, admin):
        r = admin.get(f"{BASE_URL}/api/admin/stats")
        assert r.status_code == 200
        d = r.json()
        for k in ("products", "orders", "new_orders", "categories"):
            assert k in d
        assert d["products"] >= 38
        assert d["categories"] >= 10

    def test_orders_list(self, admin):
        r = admin.get(f"{BASE_URL}/api/admin/orders")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_product_create_update_delete(self, admin):
        payload = {
            "name": "TEST_AdminProduct",
            "category_id": "bakery",
            "price": 12.34,
            "weight": "100 г",
            "description": "TEST",
            "image": "https://example.com/x.jpg",
            "brand": "TESTBRAND",
            "available": True,
        }
        r = admin.post(f"{BASE_URL}/api/admin/products", json=payload)
        assert r.status_code == 200, r.text
        pid = r.json()["id"]
        assert pid.startswith("p_")

        r2 = admin.put(f"{BASE_URL}/api/admin/products/{pid}", json={**payload, "price": 99.99})
        assert r2.status_code == 200
        assert r2.json()["price"] == 99.99

        r3 = admin.delete(f"{BASE_URL}/api/admin/products/{pid}")
        assert r3.status_code == 200

    def test_order_status_update(self, api, admin):
        # Seed an order via public endpoint
        order = api.post(f"{BASE_URL}/api/orders", json={
            "customer_name": "TEST_StatusFlow", "phone": "+380501112233",
            "delivery_type": "pickup", "store_id": "s1",
            "payment_method": "cash",
            "items": [{"product_id": "p001", "name": "Х", "price": 10, "quantity": 1, "weight": "1"}],
            "total": 10,
        }).json()
        r = admin.patch(f"{BASE_URL}/api/admin/orders/{order['id']}/status", json={"status": "accepted"})
        assert r.status_code == 200
        assert r.json()["status"] == "accepted"


# ---------------- CATALOG FILTERS ----------------
class TestCatalogFilters:
    def test_sort_price_asc(self, api):
        d = api.get(f"{BASE_URL}/api/products?sort=price_asc").json()
        prices = [p["price"] for p in d]
        assert prices == sorted(prices)

    def test_sort_price_desc(self, api):
        d = api.get(f"{BASE_URL}/api/products?sort=price_desc").json()
        prices = [p["price"] for p in d]
        assert prices == sorted(prices, reverse=True)

    def test_sort_new(self, api):
        d = api.get(f"{BASE_URL}/api/products?sort=new").json()
        assert len(d) > 0
        # first items should be is_new=True (may be some)
        if any(p.get("is_new") for p in d):
            assert d[0].get("is_new") is True

    def test_price_range(self, api):
        d = api.get(f"{BASE_URL}/api/products?price_min=50&price_max=100").json()
        assert all(50 <= p["price"] <= 100 for p in d)
        assert len(d) > 0

    def test_available_only(self, api):
        d = api.get(f"{BASE_URL}/api/products?available_only=true").json()
        assert all(p.get("available", True) for p in d)

    def test_brand_filter(self, api):
        brands = api.get(f"{BASE_URL}/api/products/brands").json()
        assert isinstance(brands, list) and len(brands) > 0
        target = brands[0]
        d = api.get(f"{BASE_URL}/api/products?brand={target}").json()
        assert len(d) > 0
        assert all(p.get("brand") == target for p in d)


# ---------------- ORDERS payment ----------------
class TestOrdersPayment:
    def _payload(self, method):
        return {
            "customer_name": "TEST_Pay", "phone": "+380501234567",
            "delivery_type": "pickup", "store_id": "s1",
            "payment_method": method,
            "items": [{"product_id": "p001", "name": "X", "price": 25, "quantity": 2, "weight": "1"}],
            "total": 50,
        }

    def test_order_cash_not_applicable(self, api):
        r = api.post(f"{BASE_URL}/api/orders", json=self._payload("cash"))
        assert r.status_code == 200
        assert r.json()["payment_status"] == "not_applicable"

    def test_order_online_pending(self, api):
        r = api.post(f"{BASE_URL}/api/orders", json=self._payload("online"))
        assert r.status_code == 200
        assert r.json()["payment_status"] == "pending"


# ---------------- STRIPE ----------------
class TestStripe:
    def test_checkout_session_creates_transaction(self, api):
        order = api.post(f"{BASE_URL}/api/orders", json={
            "customer_name": "TEST_Stripe", "phone": "+380501234567",
            "delivery_type": "pickup", "store_id": "s1", "payment_method": "online",
            "items": [{"product_id": "p001", "name": "X", "price": 250, "quantity": 1, "weight": "1"}],
            "total": 250,
        }).json()
        r = api.post(f"{BASE_URL}/api/checkout/session", json={
            "order_id": order["id"], "origin_url": BASE_URL,
        })
        assert r.status_code == 200, r.text
        d = r.json()
        assert "url" in d and d["url"].startswith("http")
        assert "session_id" in d

        # status endpoint should respond
        s = api.get(f"{BASE_URL}/api/checkout/status/{d['session_id']}")
        assert s.status_code == 200
        sd = s.json()
        assert "payment_status" in sd


# ---------------- CSV IMPORT ----------------
CSV_ONE = (
    "Назва,Категорія,Ціна,Стара ціна,Наявність,Опис,Фото URL,Вага,Бренд\n"
    "TEST_CsvItem,bakery,25.50,,так,Тестовий опис,https://example.com/img.jpg,300 г,ХатковаМарка\n"
)
CSV_BAD = (
    "Назва,Категорія,Ціна,Стара ціна,Наявність,Опис,Фото URL,Вага,Бренд\n"
    ",bakery,25.50,,так,,,,\n"
    "TEST_CsvItem2,bakery,abc,,так,,,,\n"
)


class TestCSVImport:
    def _upload(self, csv_text):
        files = {"file": ("t.csv", io.BytesIO(csv_text.encode("utf-8-sig")), "text/csv")}
        return requests.post(
            f"{BASE_URL}/api/admin/products/import",
            files=files,
            headers={"Authorization": f"Bearer {ADMIN_TOKEN}"},
        )

    def test_import_create_then_update(self):
        r1 = self._upload(CSV_ONE)
        assert r1.status_code == 200, r1.text
        d1 = r1.json()
        assert d1["created"] + d1["updated"] == 1
        # 2nd time -> update
        r2 = self._upload(CSV_ONE)
        assert r2.status_code == 200
        d2 = r2.json()
        assert d2["updated"] == 1
        assert d2["created"] == 0
        assert d2["skipped"] == []

    def test_import_skipped(self):
        r = self._upload(CSV_BAD)
        assert r.status_code == 200
        d = r.json()
        assert len(d["skipped"]) == 2

    def test_template_download(self, admin):
        r = admin.get(f"{BASE_URL}/api/admin/import/template")
        assert r.status_code == 200
        assert "Назва" in r.text


# ---------------- REGRESSION ----------------
class TestRegression:
    def test_stores_8(self, api):
        assert len(api.get(f"{BASE_URL}/api/stores").json()) == 8

    def test_products_38(self, api):
        assert len(api.get(f"{BASE_URL}/api/products").json()) >= 38

    def test_categories_10(self, api):
        assert len(api.get(f"{BASE_URL}/api/categories").json()) == 10
