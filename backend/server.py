from fastapi import FastAPI, APIRouter, HTTPException, Query, Depends, Request, Response, UploadFile, File, Cookie, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import io
import csv
import uuid
import httpx
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout,
    CheckoutSessionRequest,
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY', 'sk_test_emergent')
ADMIN_EMAILS = [e.strip().lower() for e in os.environ.get('ADMIN_EMAILS', '').split(',') if e.strip()]

app = FastAPI(title="Продуктова Хатка API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ---------- MODELS ----------
class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    name_en: Optional[str] = None
    slug: str
    icon: str = ""
    color: str = "#E9C46A"
    image: Optional[str] = None


class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    name_en: Optional[str] = None
    category_id: str
    price: float
    old_price: Optional[float] = None
    weight: str = ""
    description: str = ""
    description_en: Optional[str] = None
    image: str = ""
    brand: Optional[str] = None
    tags: List[str] = []
    available: bool = True
    is_promo: bool = False
    is_new: bool = False
    is_hit: bool = False
    promo_start: Optional[str] = None
    promo_end: Optional[str] = None
    popularity: int = 0
    created_at: Optional[str] = None


class Promotion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    subtitle: str
    description: str
    image: str
    badge: str
    color: str
    valid_until: str


class Store(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    name_en: Optional[str] = None
    address: str
    address_en: Optional[str] = None
    hours: str
    phone: str
    lat: float
    lng: float


class OrderItem(BaseModel):
    product_id: str
    name: str
    price: float
    quantity: int
    weight: str = ""


class OrderCreate(BaseModel):
    customer_name: str
    phone: str
    delivery_type: str  # 'pickup' | 'delivery'
    store_id: Optional[str] = None
    address: Optional[str] = None
    preferred_time: str = ""
    contact_method: str = "phone"
    comment: Optional[str] = ""
    payment_method: str = "cash"  # 'cash' | 'card_on_delivery' | 'online'
    items: List[OrderItem]
    total: float
    promocode: Optional[str] = None


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_number: int = 0
    customer_name: str
    phone: str
    delivery_type: str
    store_id: Optional[str] = None
    address: Optional[str] = None
    preferred_time: str = ""
    contact_method: str = "phone"
    comment: Optional[str] = ""
    payment_method: str = "cash"
    payment_status: str = "pending"
    items: List[OrderItem]
    subtotal: float = 0
    delivery_cost: float = 0
    promocode: Optional[str] = None
    discount: float = 0
    total: float
    status: str = "new"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Promocode(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    code: str
    kind: str  # 'percent' | 'fixed'
    value: float
    start_at: Optional[str] = None
    end_at: Optional[str] = None
    min_order: float = 0
    usage_limit: int = 0  # 0 = unlimited
    used_count: int = 0
    active: bool = True


class PromocodeWrite(BaseModel):
    code: str
    kind: str
    value: float
    start_at: Optional[str] = None
    end_at: Optional[str] = None
    min_order: float = 0
    usage_limit: int = 0
    active: bool = True


class StoreSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "main"
    shop_name: str = "Продуктова Хатка"
    phone: str = "+380958670435"
    address: str = "м. Суми"
    hours: str = "Пн-Нд: 8:00-21:00"
    min_order: float = 0
    delivery_cost: float = 0
    free_delivery_from: float = 500
    pickup_enabled: bool = True
    delivery_enabled: bool = True
    delivery_zones: List[str] = []
    show_en_language: bool = True


class NotificationConfig(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "main"
    telegram_bot_token: Optional[str] = None
    telegram_chat_id: Optional[str] = None
    owner_email: Optional[str] = None
    enabled: bool = False


class HomepageContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "main"
    hero_title: str = "Затишок хатки."
    hero_subtitle: str = "Свіжість фермерська."
    hero_description: str = "Домашня випічка BakeryHouse, овочі з місцевих ферм, готова їжа як у бабусі."
    hero_button_text: str = "Каталог товарів"
    hero_button_link: str = "/catalog"
    promo_banner_enabled: bool = True
    promo_banner_text: str = "Знижки до 30% на овочі та фрукти!"
    promo_banner_link: str = "/promotions"
    weekly_deals_enabled: bool = True
    weekly_deals_title: str = "Гарячі пропозиції"


class OrderStatusUpdate(BaseModel):
    status: str


class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "customer"  # 'customer' | 'admin'
    created_at: str


class SessionAuthRequest(BaseModel):
    session_id: str


class ProductWrite(BaseModel):
    """Payload for admin create/update product."""
    name: str
    name_en: Optional[str] = None
    category_id: str
    price: float
    old_price: Optional[float] = None
    weight: str = ""
    description: str = ""
    description_en: Optional[str] = None
    image: str = ""
    brand: Optional[str] = None
    tags: List[str] = []
    available: bool = True
    is_promo: bool = False
    is_new: bool = False
    is_hit: bool = False
    promo_start: Optional[str] = None
    promo_end: Optional[str] = None


class CategoryWrite(BaseModel):
    name: str
    name_en: Optional[str] = None
    slug: str
    color: str = "#E9C46A"
    image: Optional[str] = None
    icon: str = ""


class CheckoutSessionCreate(BaseModel):
    order_id: str
    origin_url: str


# ---------- AUTH HELPERS ----------
async def get_current_user(
    session_token: Optional[str] = Cookie(default=None),
    authorization: Optional[str] = Header(default=None),
) -> Optional[User]:
    token = session_token
    if not token and authorization and authorization.startswith("Bearer "):
        token = authorization[7:]
    if not token:
        return None
    sess = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not sess:
        return None
    exp = sess.get("expires_at")
    if isinstance(exp, str):
        exp = datetime.fromisoformat(exp)
    if exp and exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp and exp < datetime.now(timezone.utc):
        await db.user_sessions.delete_one({"session_token": token})
        return None
    user_doc = await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0})
    if not user_doc:
        return None
    return User(**user_doc)


async def require_admin(user: Optional[User] = Depends(get_current_user)) -> User:
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


# ---------- CATALOG ENDPOINTS ----------
@api_router.get("/")
async def root():
    return {"message": "Продуктова Хатка API"}


@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    docs = await db.categories.find({}, {"_id": 0}).to_list(200)
    return docs


@api_router.get("/products", response_model=List[Product])
async def get_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    promo: Optional[bool] = None,
    brand: Optional[str] = None,
    price_min: Optional[float] = None,
    price_max: Optional[float] = None,
    available_only: Optional[bool] = None,
    sort: Optional[str] = None,  # popularity|price_asc|price_desc|discount|new
    limit: int = Query(200),
):
    q = {}
    if category:
        q["category_id"] = category
    if promo is True:
        q["is_promo"] = True
    if brand:
        q["brand"] = brand
    if available_only:
        q["available"] = True
    price_filter = {}
    if price_min is not None:
        price_filter["$gte"] = price_min
    if price_max is not None:
        price_filter["$lte"] = price_max
    if price_filter:
        q["price"] = price_filter
    if search:
        q["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"brand": {"$regex": search, "$options": "i"}},
        ]

    sort_spec = [("popularity", -1)]
    if sort == "price_asc":
        sort_spec = [("price", 1)]
    elif sort == "price_desc":
        sort_spec = [("price", -1)]
    elif sort == "new":
        sort_spec = [("is_new", -1), ("created_at", -1)]
    elif sort == "discount":
        sort_spec = [("is_promo", -1)]

    docs = await db.products.find(q, {"_id": 0}).sort(sort_spec).to_list(limit)
    # Auto-expire promos
    now = datetime.now(timezone.utc)
    for d in docs:
        if d.get("promo_end"):
            try:
                pend = datetime.fromisoformat(d["promo_end"].replace("Z", "+00:00"))
                if pend.tzinfo is None:
                    pend = pend.replace(tzinfo=timezone.utc)
                if pend < now:
                    d["is_promo"] = False
                    d["old_price"] = None
            except Exception:
                pass
    return docs


@api_router.get("/products/brands")
async def list_brands():
    brands = await db.products.distinct("brand")
    return [b for b in brands if b]


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    doc = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Товар не знайдено")
    return doc


@api_router.get("/promotions", response_model=List[Promotion])
async def get_promotions():
    docs = await db.promotions.find({}, {"_id": 0}).to_list(100)
    return docs


@api_router.get("/stores", response_model=List[Store])
async def get_stores():
    docs = await db.stores.find({}, {"_id": 0}).to_list(100)
    return docs


# ---------- HELPERS ----------
async def _send_telegram_notification(text: str):
    cfg = await db.notifications_config.find_one({"id": "main"}, {"_id": 0})
    if not cfg or not cfg.get("enabled") or not cfg.get("telegram_bot_token") or not cfg.get("telegram_chat_id"):
        return
    try:
        async with httpx.AsyncClient(timeout=10) as http:
            await http.post(
                f"https://api.telegram.org/bot{cfg['telegram_bot_token']}/sendMessage",
                json={"chat_id": cfg["telegram_chat_id"], "text": text, "parse_mode": "HTML"},
            )
    except Exception as e:
        logger.warning(f"Telegram notify failed: {e}")


async def _apply_promocode(code: Optional[str], subtotal: float):
    if not code:
        return 0.0, None
    pc = await db.promocodes.find_one({"code": code.upper(), "active": True}, {"_id": 0})
    if not pc:
        raise HTTPException(status_code=400, detail="Промокод не знайдено або неактивний")
    now = datetime.now(timezone.utc)
    for f in ["start_at", "end_at"]:
        if pc.get(f):
            try:
                dt = datetime.fromisoformat(pc[f].replace("Z", "+00:00"))
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                if f == "start_at" and dt > now:
                    raise HTTPException(status_code=400, detail="Промокод ще не активний")
                if f == "end_at" and dt < now:
                    raise HTTPException(status_code=400, detail="Термін дії промокода вичерпано")
            except HTTPException:
                raise
            except Exception:
                pass
    if pc.get("min_order", 0) > subtotal:
        raise HTTPException(status_code=400, detail=f"Мінімальна сума для промокода: {pc['min_order']} ₴")
    if pc.get("usage_limit", 0) and pc.get("used_count", 0) >= pc["usage_limit"]:
        raise HTTPException(status_code=400, detail="Ліміт використання промокода вичерпано")

    if pc["kind"] == "percent":
        discount = round(subtotal * pc["value"] / 100, 2)
    else:
        discount = min(pc["value"], subtotal)
    return discount, pc["code"]


# ---------- ORDERS ----------
@api_router.post("/orders", response_model=Order)
async def create_order(payload: OrderCreate):
    settings = await db.store_settings.find_one({"id": "main"}, {"_id": 0}) or {}
    subtotal = sum(i.price * i.quantity for i in payload.items)

    if settings.get("min_order", 0) > subtotal:
        raise HTTPException(status_code=400, detail=f"Мінімальна сума замовлення: {settings['min_order']} ₴")

    discount, code_used = await _apply_promocode(payload.promocode, subtotal)

    delivery_cost = 0.0
    if payload.delivery_type == "delivery" and settings.get("delivery_enabled", True):
        free_from = settings.get("free_delivery_from", 0)
        if free_from == 0 or subtotal < free_from:
            delivery_cost = float(settings.get("delivery_cost", 0))

    total = round(subtotal - discount + delivery_cost, 2)

    # Assign incremental order number
    counter = await db.counters.find_one_and_update(
        {"_id": "orders"}, {"$inc": {"seq": 1}}, upsert=True, return_document=True
    )
    order_number = (counter or {}).get("seq", 1)

    order = Order(
        order_number=order_number,
        subtotal=subtotal,
        delivery_cost=delivery_cost,
        promocode=code_used,
        discount=discount,
        **payload.model_dump(exclude={"total", "promocode"}),
    )
    order.total = total
    if order.payment_method != "online":
        order.payment_status = "not_applicable"

    await db.orders.insert_one(order.model_dump())
    if code_used:
        await db.promocodes.update_one({"code": code_used}, {"$inc": {"used_count": 1}})
    logger.info(f"Order #{order_number} ({order.id}) for {order.customer_name}, total={total}")

    # Telegram notification
    items_txt = "\n".join([f"• {i.name} × {i.quantity} = {i.price*i.quantity:.2f} ₴" for i in order.items])
    notif = (
        f"🛒 <b>Нове замовлення №{order_number}</b>\n"
        f"👤 {order.customer_name}\n☎️ {order.phone}\n"
        f"💰 <b>{total:.2f} ₴</b>"
        f"{f' (знижка -{discount:.2f} ₴)' if discount else ''}\n"
        f"🚚 {order.delivery_type}"
        f"{f' | {order.address}' if order.address else ''}\n\n"
        f"{items_txt}\n\n"
        f"💳 {order.payment_method}"
    )
    await _send_telegram_notification(notif)
    return order


@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    doc = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Замовлення не знайдено")
    return doc


# ---------- PROMOCODES (public validate) ----------
@api_router.post("/promocodes/validate")
async def validate_promocode(code: str, subtotal: float):
    discount, code_used = await _apply_promocode(code, subtotal)
    return {"code": code_used, "discount": discount, "final": round(subtotal - discount, 2)}


# ---------- PUBLIC SETTINGS ----------
@api_router.get("/settings/store", response_model=StoreSettings)
async def get_store_settings():
    doc = await db.store_settings.find_one({"id": "main"}, {"_id": 0})
    if not doc:
        doc = StoreSettings().model_dump()
        await db.store_settings.insert_one(doc)
    return doc


@api_router.get("/settings/homepage", response_model=HomepageContent)
async def get_homepage():
    doc = await db.homepage_content.find_one({"id": "main"}, {"_id": 0})
    if not doc:
        doc = HomepageContent().model_dump()
        await db.homepage_content.insert_one(doc)
    return doc


# ---------- AUTH ----------
@api_router.post("/auth/session")
async def auth_session(payload: SessionAuthRequest, response: Response):
    # REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    async with httpx.AsyncClient(timeout=10) as http:
        r = await http.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": payload.session_id},
        )
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session_id")
    data = r.json()
    email = data["email"].lower()
    name = data.get("name") or email
    picture = data.get("picture")
    session_token = data["session_token"]

    # Upsert user
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        role = existing.get("role", "customer")
        if email in ADMIN_EMAILS and role != "admin":
            role = "admin"
            await db.users.update_one({"user_id": user_id}, {"$set": {"role": role}})
        await db.users.update_one({"user_id": user_id}, {"$set": {"name": name, "picture": picture}})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        role = "admin" if email in ADMIN_EMAILS else "customer"
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "role": role,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })

    # Session
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc),
    })
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60,
    )
    return {"user_id": user_id, "email": email, "name": name, "picture": picture, "role": role}


@api_router.get("/auth/me")
async def auth_me(user: Optional[User] = Depends(get_current_user)):
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user


@api_router.post("/auth/logout")
async def auth_logout(response: Response, session_token: Optional[str] = Cookie(default=None)):
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# ---------- ADMIN ENDPOINTS ----------
@api_router.get("/admin/orders", response_model=List[Order])
async def admin_list_orders(limit: int = 200, _admin: User = Depends(require_admin)):
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return docs


@api_router.patch("/admin/orders/{order_id}/status")
async def admin_set_order_status(order_id: str, payload: OrderStatusUpdate, _admin: User = Depends(require_admin)):
    allowed = {"new", "accepted", "preparing", "ready", "delivered", "cancelled"}
    if payload.status not in allowed:
        raise HTTPException(status_code=400, detail=f"Invalid status. Allowed: {sorted(allowed)}")
    res = await db.orders.update_one({"id": order_id}, {"$set": {"status": payload.status}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Замовлення не знайдено")
    doc = await db.orders.find_one({"id": order_id}, {"_id": 0})
    return doc


@api_router.get("/admin/stats")
async def admin_stats(_admin: User = Depends(require_admin)):
    products = await db.products.count_documents({})
    orders_total = await db.orders.count_documents({})
    orders_new = await db.orders.count_documents({"status": "new"})
    categories_c = await db.categories.count_documents({})
    return {"products": products, "orders": orders_total, "new_orders": orders_new, "categories": categories_c}


@api_router.post("/admin/products", response_model=Product)
async def admin_create_product(payload: ProductWrite, _admin: User = Depends(require_admin)):
    product = Product(
        id=f"p_{uuid.uuid4().hex[:10]}",
        created_at=datetime.now(timezone.utc).isoformat(),
        **payload.model_dump(),
    )
    await db.products.insert_one(product.model_dump())
    return product


@api_router.put("/admin/products/{product_id}", response_model=Product)
async def admin_update_product(product_id: str, payload: ProductWrite, _admin: User = Depends(require_admin)):
    existing = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Товар не знайдено")
    updated = {**existing, **payload.model_dump()}
    await db.products.replace_one({"id": product_id}, updated)
    return updated


@api_router.delete("/admin/products/{product_id}")
async def admin_delete_product(product_id: str, _admin: User = Depends(require_admin)):
    res = await db.products.delete_one({"id": product_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Товар не знайдено")
    return {"ok": True}


@api_router.post("/admin/categories", response_model=Category)
async def admin_create_category(payload: CategoryWrite, _admin: User = Depends(require_admin)):
    category = Category(id=payload.slug, **payload.model_dump())
    await db.categories.insert_one(category.model_dump())
    return category


@api_router.put("/admin/categories/{category_id}", response_model=Category)
async def admin_update_category(category_id: str, payload: CategoryWrite, _admin: User = Depends(require_admin)):
    existing = await db.categories.find_one({"id": category_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Категорія не знайдена")
    updated = {**existing, **payload.model_dump(), "id": category_id}
    await db.categories.replace_one({"id": category_id}, updated)
    return updated


@api_router.delete("/admin/categories/{category_id}")
async def admin_delete_category(category_id: str, _admin: User = Depends(require_admin)):
    res = await db.categories.delete_one({"id": category_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Категорія не знайдена")
    return {"ok": True}


# ---------- CSV IMPORT ----------
UKR_HEADERS = {
    "назва": "name",
    "name": "name",
    "категорія": "category_slug",
    "категория": "category_slug",
    "category": "category_slug",
    "ціна": "price",
    "цена": "price",
    "price": "price",
    "стара ціна": "old_price",
    "стара_ціна": "old_price",
    "old_price": "old_price",
    "наявність": "available",
    "наличие": "available",
    "available": "available",
    "опис": "description",
    "описание": "description",
    "description": "description",
    "фото": "image",
    "фото url": "image",
    "фото_url": "image",
    "image": "image",
    "вага": "weight",
    "вес": "weight",
    "weight": "weight",
    "бренд": "brand",
    "brand": "brand",
}


def _parse_bool(v):
    if v is None: return True
    s = str(v).strip().lower()
    if s in {"так", "yes", "true", "1", "є", "y", "+"}: return True
    if s in {"ні", "no", "false", "0", "-"}: return False
    return True


def _parse_float(v):
    if v is None or v == "":
        return None
    s = str(v).replace(",", ".").replace(" ", "").replace("₴", "").strip()
    try:
        return float(s)
    except ValueError:
        return None


@api_router.post("/admin/products/import")
async def admin_import_products(file: UploadFile = File(...), _admin: User = Depends(require_admin)):
    if not (file.filename or "").lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Очікується CSV файл")
    raw = await file.read()
    text = raw.decode("utf-8-sig", errors="ignore")
    reader = csv.DictReader(io.StringIO(text))
    if not reader.fieldnames:
        raise HTTPException(status_code=400, detail="Порожній файл")

    # Normalize headers
    header_map = {}
    for h in reader.fieldnames:
        key = h.strip().lower()
        norm = UKR_HEADERS.get(key)
        if norm:
            header_map[h] = norm

    if "name" not in header_map.values() or "price" not in header_map.values():
        raise HTTPException(status_code=400, detail="Обов'язкові колонки: Назва, Ціна")

    categories = {c["slug"]: c["id"] for c in await db.categories.find({}, {"_id": 0}).to_list(500)}
    created, updated, skipped = 0, 0, []

    for line_no, row in enumerate(reader, start=2):
        # Map to normalized keys
        data = {}
        for orig_key, norm_key in header_map.items():
            data[norm_key] = row.get(orig_key, "")

        name = (data.get("name") or "").strip()
        if not name:
            skipped.append({"line": line_no, "reason": "Порожня назва"})
            continue
        price = _parse_float(data.get("price"))
        if price is None or price <= 0:
            skipped.append({"line": line_no, "reason": "Невірна ціна"})
            continue

        cat_slug = (data.get("category_slug") or "").strip().lower()
        cat_id = categories.get(cat_slug) or "grocery"

        product_doc = {
            "name": name,
            "category_id": cat_id,
            "price": price,
            "old_price": _parse_float(data.get("old_price")),
            "weight": (data.get("weight") or "").strip(),
            "description": (data.get("description") or "").strip(),
            "image": (data.get("image") or "").strip(),
            "brand": (data.get("brand") or "").strip() or None,
            "available": _parse_bool(data.get("available")),
            "is_promo": bool(_parse_float(data.get("old_price"))),
            "tags": [],
        }

        existing = await db.products.find_one({"name": name}, {"_id": 0})
        if existing:
            await db.products.update_one({"id": existing["id"]}, {"$set": product_doc})
            updated += 1
        else:
            new_id = f"p_{uuid.uuid4().hex[:10]}"
            product_doc.update({
                "id": new_id,
                "is_new": True,
                "is_hit": False,
                "popularity": 0,
                "created_at": datetime.now(timezone.utc).isoformat(),
            })
            await db.products.insert_one(product_doc)
            created += 1

    return {"created": created, "updated": updated, "skipped": skipped}


@api_router.get("/admin/import/template")
async def admin_import_template(_admin: User = Depends(require_admin)):
    csv_text = "Назва,Категорія,Ціна,Стара ціна,Наявність,Опис,Фото URL,Вага,Бренд\n"
    csv_text += "Молоко фермерське 2.5%,dairy,38.90,44.90,так,Пряме молоко від локального господарства,https://example.com/milk.jpg,1 л,Хатка\n"
    csv_text += "Хліб «Хатковий» на заквасці,bakery,42.90,54.90,так,Ремісничий хліб на пшеничній заквасці,https://example.com/bread.jpg,500 г,BakeryHouse\n"
    return Response(
        content=csv_text.encode("utf-8-sig"),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="hatka_products_template.csv"'},
    )


# ---------- STRIPE CHECKOUT ----------
@api_router.post("/checkout/session")
async def create_checkout(payload: CheckoutSessionCreate, request: Request):
    order = await db.orders.find_one({"id": payload.order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Замовлення не знайдено")

    # SECURITY: get amount from server (order), NEVER from frontend
    amount = float(order["total"])
    origin = payload.origin_url.rstrip("/")
    success_url = f"{origin}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}&order_id={order['id']}"
    cancel_url = f"{origin}/checkout/cancel?order_id={order['id']}"

    host_url = str(request.base_url)
    webhook_url = f"{host_url.rstrip('/')}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)

    req = CheckoutSessionRequest(
        amount=amount,
        currency="uah",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={"order_id": order["id"], "customer_phone": order["phone"]},
    )
    try:
        session = await stripe_checkout.create_checkout_session(req)
    except Exception as e:
        msg = str(e)
        # Stripe minimum amount: ~50¢ USD (~20₴). Surface a friendlier 400.
        if "amount" in msg.lower() or "minimum" in msg.lower():
            raise HTTPException(status_code=400, detail="Мінімальна сума для онлайн-оплати — приблизно 20 ₴. Оберіть готівку/картку при отриманні.")
        logger.exception("Stripe checkout error")
        raise HTTPException(status_code=502, detail="Помилка платіжної системи. Спробуйте пізніше.")

    await db.payment_transactions.insert_one({
        "session_id": session.session_id,
        "order_id": order["id"],
        "amount": amount,
        "currency": "uah",
        "payment_status": "initiated",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"url": session.url, "session_id": session.session_id}


@api_router.get("/checkout/status/{session_id}")
async def checkout_status(session_id: str, request: Request):
    host_url = str(request.base_url)
    webhook_url = f"{host_url.rstrip('/')}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    status = await stripe_checkout.get_checkout_status(session_id)

    tx = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if tx and tx.get("payment_status") != status.payment_status:
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"payment_status": status.payment_status, "updated_at": datetime.now(timezone.utc).isoformat()}},
        )
        if status.payment_status == "paid" and tx.get("order_id"):
            await db.orders.update_one({"id": tx["order_id"]}, {"$set": {"payment_status": "paid", "status": "accepted"}})

    return {
        "status": status.status,
        "payment_status": status.payment_status,
        "amount_total": status.amount_total,
        "currency": status.currency,
        "order_id": (tx or {}).get("order_id"),
    }


@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    host_url = str(request.base_url)
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=f"{host_url.rstrip('/')}/api/webhook/stripe")
    try:
        evt = await stripe_checkout.handle_webhook(body, sig)
    except Exception as e:
        logger.warning(f"Webhook parse error: {e}")
        return {"ok": False}
    if evt.payment_status == "paid" and evt.metadata.get("order_id"):
        oid = evt.metadata["order_id"]
        await db.orders.update_one({"id": oid}, {"$set": {"payment_status": "paid", "status": "accepted"}})
        await db.payment_transactions.update_one(
            {"session_id": evt.session_id}, {"$set": {"payment_status": "paid"}}
        )
    return {"ok": True}


# ---------- ADMIN SETTINGS / NOTIFICATIONS / HOMEPAGE ----------
@api_router.put("/admin/settings/store", response_model=StoreSettings)
async def admin_set_store_settings(payload: StoreSettings, _admin: User = Depends(require_admin)):
    doc = payload.model_dump()
    doc["id"] = "main"
    await db.store_settings.replace_one({"id": "main"}, doc, upsert=True)
    return doc


@api_router.put("/admin/settings/homepage", response_model=HomepageContent)
async def admin_set_homepage(payload: HomepageContent, _admin: User = Depends(require_admin)):
    doc = payload.model_dump()
    doc["id"] = "main"
    await db.homepage_content.replace_one({"id": "main"}, doc, upsert=True)
    return doc


@api_router.get("/admin/notifications", response_model=NotificationConfig)
async def admin_get_notifications(_admin: User = Depends(require_admin)):
    doc = await db.notifications_config.find_one({"id": "main"}, {"_id": 0})
    if not doc:
        doc = NotificationConfig().model_dump()
        await db.notifications_config.insert_one(doc)
    return doc


@api_router.put("/admin/notifications", response_model=NotificationConfig)
async def admin_set_notifications(payload: NotificationConfig, _admin: User = Depends(require_admin)):
    doc = payload.model_dump()
    doc["id"] = "main"
    await db.notifications_config.replace_one({"id": "main"}, doc, upsert=True)
    return doc


@api_router.post("/admin/notifications/test")
async def admin_test_notification(_admin: User = Depends(require_admin)):
    await _send_telegram_notification("✅ <b>Тест-повідомлення від Продуктова Хатка</b>\nПідключення працює!")
    return {"ok": True}


# ---------- ADMIN PROMOCODES ----------
@api_router.get("/admin/promocodes", response_model=List[Promocode])
async def admin_list_promocodes(_admin: User = Depends(require_admin)):
    docs = await db.promocodes.find({}, {"_id": 0}).to_list(500)
    return docs


@api_router.post("/admin/promocodes", response_model=Promocode)
async def admin_create_promocode(payload: PromocodeWrite, _admin: User = Depends(require_admin)):
    code = payload.code.strip().upper()
    if await db.promocodes.find_one({"code": code}):
        raise HTTPException(status_code=400, detail="Промокод уже існує")
    pc = Promocode(id=f"pc_{uuid.uuid4().hex[:10]}", **payload.model_dump())
    pc.code = code
    await db.promocodes.insert_one(pc.model_dump())
    return pc


@api_router.put("/admin/promocodes/{pc_id}", response_model=Promocode)
async def admin_update_promocode(pc_id: str, payload: PromocodeWrite, _admin: User = Depends(require_admin)):
    existing = await db.promocodes.find_one({"id": pc_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Промокод не знайдено")
    updated = {**existing, **payload.model_dump()}
    updated["code"] = payload.code.strip().upper()
    await db.promocodes.replace_one({"id": pc_id}, updated)
    return updated


@api_router.delete("/admin/promocodes/{pc_id}")
async def admin_delete_promocode(pc_id: str, _admin: User = Depends(require_admin)):
    await db.promocodes.delete_one({"id": pc_id})
    return {"ok": True}


# ---------- ADMIN CSV EXPORT ----------
@api_router.get("/admin/orders/export.csv")
async def admin_export_orders(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    status: Optional[str] = None,
    _admin: User = Depends(require_admin),
):
    q = {}
    date_q = {}
    if date_from:
        date_q["$gte"] = date_from
    if date_to:
        date_q["$lte"] = date_to
    if date_q:
        q["created_at"] = date_q
    if status:
        q["status"] = status
    docs = await db.orders.find(q, {"_id": 0}).sort("created_at", -1).to_list(5000)

    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["№", "Дата", "Ім'я", "Телефон", "Адреса", "Товари", "Сума", "Знижка", "Доставка", "Статус", "Оплата"])
    for o in docs:
        items = " | ".join([f"{i['name']} × {i['quantity']}" for i in o.get("items", [])])
        w.writerow([
            o.get("order_number", ""),
            o.get("created_at", ""),
            o.get("customer_name", ""),
            o.get("phone", ""),
            o.get("address") or o.get("store_id") or "",
            items,
            o.get("total", 0),
            o.get("discount", 0),
            o.get("delivery_cost", 0),
            o.get("status", ""),
            o.get("payment_method", ""),
        ])
    return Response(
        content=("\ufeff" + buf.getvalue()).encode("utf-8"),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="orders.csv"'},
    )


# ---------- ROUTER & MIDDLEWARE ----------
app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_seed():
    from seed_data import seed_all
    await seed_all(db)
    logger.info(f"Catalog seeded. Admin allowlist: {ADMIN_EMAILS}")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
