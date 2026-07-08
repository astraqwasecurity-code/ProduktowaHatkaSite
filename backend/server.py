from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Продуктова Хатка API")
api_router = APIRouter(prefix="/api")


# ---------- MODELS ----------
class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    name_en: Optional[str] = None
    slug: str
    icon: str
    color: str
    image: Optional[str] = None


class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    category_id: str
    price: float
    old_price: Optional[float] = None
    weight: str
    description: str
    image: str
    tags: List[str] = []
    in_stock: bool = True
    is_promo: bool = False
    is_new: bool = False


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
    weight: str


class OrderCreate(BaseModel):
    customer_name: str
    phone: str
    delivery_type: str  # 'pickup' | 'delivery'
    store_id: Optional[str] = None
    address: Optional[str] = None
    preferred_time: str
    contact_method: str  # 'phone' | 'viber' | 'telegram'
    comment: Optional[str] = ""
    items: List[OrderItem]
    total: float


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    phone: str
    delivery_type: str
    store_id: Optional[str] = None
    address: Optional[str] = None
    preferred_time: str
    contact_method: str
    comment: Optional[str] = ""
    items: List[OrderItem]
    total: float
    status: str = "new"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ---------- ENDPOINTS ----------
@api_router.get("/")
async def root():
    return {"message": "Продуктова Хатка API"}


@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    docs = await db.categories.find({}, {"_id": 0}).to_list(100)
    return docs


@api_router.get("/products", response_model=List[Product])
async def get_products(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    promo: Optional[bool] = Query(None),
    limit: int = Query(200),
):
    q = {}
    if category:
        q["category_id"] = category
    if promo is True:
        q["is_promo"] = True
    if search:
        q["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
        ]
    docs = await db.products.find(q, {"_id": 0}).to_list(limit)
    return docs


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


@api_router.post("/orders", response_model=Order)
async def create_order(payload: OrderCreate):
    order = Order(**payload.model_dump())
    doc = order.model_dump()
    await db.orders.insert_one(doc)
    logger.info(f"New order created: {order.id} for {order.customer_name}")
    return order


@api_router.get("/orders", response_model=List[Order])
async def list_orders(limit: int = 50):
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return docs


# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup_seed():
    # Always reseed catalog data (categories, products, promotions, stores) to ensure schema alignment.
    # Orders are preserved.
    from seed_data import seed_all
    await seed_all(db)
    logger.info("Database seeded / refreshed with catalog data")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
