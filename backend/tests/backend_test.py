"""Backend regression + feature tests for Продуктова Хатка."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://domashnia-lavka.preview.emergentagent.com").rstrip("/")

EXPECTED_ADDRESSES = [
    "Охтирська, 26",
    "СКД, 22",
    "Лисенка, 10",
    "Г. Кондратьєва, 165",
    "Привокзальна, 31",
    "Карбишева, 19",
    "Лушпи, 42/1",
    "Охтирська, 21-А",
]


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# --- Stores feature ---
class TestStores:
    def test_stores_count_is_8(self, api):
        r = api.get(f"{BASE_URL}/api/stores")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 8, f"expected 8 stores, got {len(data)}"

    def test_stores_addresses_present(self, api):
        data = api.get(f"{BASE_URL}/api/stores").json()
        addresses_joined = " | ".join(s["address"] for s in data)
        for expected in EXPECTED_ADDRESSES:
            assert expected in addresses_joined, f"missing address fragment: {expected}"

    def test_stores_lat_lng_within_sumy(self, api):
        data = api.get(f"{BASE_URL}/api/stores").json()
        for s in data:
            assert 50.88 <= s["lat"] <= 50.93, f"lat OOB for {s['id']}: {s['lat']}"
            assert 34.77 <= s["lng"] <= 34.82, f"lng OOB for {s['id']}: {s['lng']}"

    def test_stores_have_required_fields(self, api):
        data = api.get(f"{BASE_URL}/api/stores").json()
        for s in data:
            for f in ["id", "name", "address", "hours", "phone", "lat", "lng"]:
                assert f in s, f"missing field {f} in store {s.get('id')}"
            assert s["phone"].startswith("+380")


# --- Regression: catalog ---
class TestCatalog:
    def test_categories(self, api):
        r = api.get(f"{BASE_URL}/api/categories")
        assert r.status_code == 200
        assert len(r.json()) == 10

    def test_products(self, api):
        r = api.get(f"{BASE_URL}/api/products")
        assert r.status_code == 200
        assert len(r.json()) == 38

    def test_promotions(self, api):
        r = api.get(f"{BASE_URL}/api/promotions")
        assert r.status_code == 200
        assert len(r.json()) == 4


# --- Regression: orders ---
class TestOrders:
    def test_create_order(self, api):
        payload = {
            "customer_name": "TEST_User",
            "phone": "+380501112233",
            "delivery_type": "delivery",
            "preferred_time": "asap",
            "contact_method": "phone",
            "items": [
                {"product_id": "p001", "name": "Хліб", "price": 42.9, "quantity": 2, "weight": "500 г"}
            ],
            "total": 85.8,
        }
        r = api.post(f"{BASE_URL}/api/orders", json=payload)
        assert r.status_code in (200, 201), r.text
        data = r.json()
        assert "id" in data
        assert data["customer_name"] == "TEST_User"
        assert data["total"] == 85.8
