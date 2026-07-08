import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const hasBackendUrl = Boolean(BACKEND_URL && BACKEND_URL !== "undefined");

export const API = hasBackendUrl ? `${BACKEND_URL}/api` : "mock://local/api";

const categories = [
  { id: "bakery", name: "Хліб та випічка BakeryHouse", name_en: "Bakery & Pastry", slug: "bakery", icon: "Croissant", color: "#E9C46A", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop" },
  { id: "dairy", name: "Молочне", name_en: "Dairy", slug: "dairy", icon: "Milk", color: "#F1F5F9", image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&auto=format&fit=crop" },
  { id: "meat", name: "М'ясо та ковбаси", name_en: "Meat & Sausages", slug: "meat", icon: "Beef", color: "#D9383A", image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop" },
  { id: "produce", name: "Овочі та фрукти", name_en: "Fruits & Vegetables", slug: "produce", icon: "Apple", color: "#2A4D3E", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop" },
  { id: "grocery", name: "Бакалія", name_en: "Pantry", slug: "grocery", icon: "Wheat", color: "#8B5E34", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop" },
  { id: "drinks", name: "Напої", name_en: "Drinks", slug: "drinks", icon: "CupSoda", color: "#0EA5E9", image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&auto=format&fit=crop" },
  { id: "sweets", name: "Солодощі", name_en: "Sweets", slug: "sweets", icon: "Cake", color: "#EC4899", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop" },
  { id: "ready", name: "Готова їжа", name_en: "Ready Meals", slug: "ready", icon: "ChefHat", color: "#F97316", image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&auto=format&fit=crop" },
];

const products = [
  { id: "p001", name: "Хліб «Хатковий» на заквасці", name_en: "House sourdough bread", category_id: "bakery", price: 42.9, old_price: 54.9, weight: "500 г", description: "Ремісничий хліб на пшеничній заквасці, випічка BakeryHouse", description_en: "Artisan wheat sourdough from BakeryHouse", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop", tags: ["хіт"], in_stock: true, is_promo: true },
  { id: "p002", name: "Багет французький", name_en: "French baguette", category_id: "bakery", price: 28.5, weight: "250 г", description: "Хрустка скоринка, м'яка серединка", description_en: "Crisp crust and soft middle", image: "https://images.unsplash.com/photo-1568471173242-461f0a730452?w=600&auto=format&fit=crop", tags: [], in_stock: true, is_new: true },
  { id: "p003", name: "Круасан з маслом", name_en: "Butter croissant", category_id: "bakery", price: 34, weight: "80 г", description: "Свіжа випічка щоранку", description_en: "Fresh baked every morning", image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop", tags: [], in_stock: true },
  { id: "p010", name: "Молоко фермерське 2.5%", name_en: "Farm milk 2.5%", category_id: "dairy", price: 38.9, old_price: 44.9, weight: "1 л", description: "Пряме молоко від локального господарства", description_en: "Milk from a local farm", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop", tags: ["ферма"], in_stock: true, is_promo: true },
  { id: "p012", name: "Сир твердий «Гуцульський»", name_en: "Hutsul hard cheese", category_id: "dairy", price: 189, old_price: 220, weight: "300 г", description: "Витриманий 3 місяці, ніжна текстура", description_en: "Aged for 3 months with a delicate texture", image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=600&auto=format&fit=crop", tags: [], in_stock: true, is_promo: true },
  { id: "p020", name: "Ковбаса «Домашня»", name_en: "Homestyle sausage", category_id: "meat", price: 289, old_price: 349, weight: "500 г", description: "Копчена, за традиційним рецептом", description_en: "Smoked using a traditional recipe", image: "https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=600&auto=format&fit=crop", tags: ["хіт"], in_stock: true, is_promo: true },
  { id: "p021", name: "Курка охолоджена", name_en: "Chilled chicken", category_id: "meat", price: 149, weight: "1.5 кг", description: "Свіже м'ясо, без заморозки", description_en: "Fresh meat, not frozen", image: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=600&auto=format&fit=crop", tags: [], in_stock: true },
  { id: "p030", name: "Яблука «Голден»", name_en: "Golden apples", category_id: "produce", price: 32.9, old_price: 42.9, weight: "1 кг", description: "Солодкі, соковиті, з місцевого саду", description_en: "Sweet and juicy from a local orchard", image: "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600&auto=format&fit=crop", tags: ["ферма"], in_stock: true, is_promo: true },
  { id: "p031", name: "Огірки грунтові", name_en: "Garden cucumbers", category_id: "produce", price: 45, weight: "1 кг", description: "Хрусткі, ароматні", description_en: "Crunchy and aromatic", image: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=600&auto=format&fit=crop", tags: [], in_stock: true },
  { id: "p040", name: "Гречка ядриця «Хатка»", name_en: "Hatka buckwheat", category_id: "grocery", price: 58.9, old_price: 72.9, weight: "800 г", description: "Відбірна крупа першого сорту", description_en: "Selected first-grade buckwheat", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop", tags: [], in_stock: true, is_promo: true },
  { id: "p050", name: "Сік яблучний прямого віджиму", name_en: "Cold-pressed apple juice", category_id: "drinks", price: 68, weight: "1 л", description: "Без цукру, натуральний", description_en: "Natural, no added sugar", image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&auto=format&fit=crop", tags: [], in_stock: true },
  { id: "p060", name: "Торт «Медовик»", name_en: "Honey cake", category_id: "sweets", price: 289, weight: "800 г", description: "Класичний медовий торт від BakeryHouse", description_en: "Classic honey cake from BakeryHouse", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop", tags: ["хіт"], in_stock: true, is_new: true },
  { id: "p070", name: "Вареники з картоплею", name_en: "Potato varenyky", category_id: "ready", price: 128, weight: "500 г", description: "Ліплені вручну, готуються за 10 хв", description_en: "Handmade and ready in 10 minutes", image: "https://images.unsplash.com/photo-1625944230945-1b7dd3b949ab?w=600&auto=format&fit=crop", tags: ["хіт"], in_stock: true },
];

const promotions = [
  { id: "promo01", title: "Свіжа випічка BakeryHouse", subtitle: "Щоранку", description: "Знижки на хліб, багети та булочки власної випічки.", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop", badge: "-25%", color: "#D9383A", valid_until: "2026-12-31" },
  { id: "promo02", title: "Фермерський кошик", subtitle: "Локальні продукти", description: "Молоко, сир, яблука та овочі від місцевих господарств.", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop", badge: "-30%", color: "#2A4D3E", valid_until: "2026-12-31" },
  { id: "promo03", title: "Готова вечеря", subtitle: "Швидко додому", description: "Вареники, салати та гарячі страви для сімейної вечері.", image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=800&auto=format&fit=crop", badge: "NEW", color: "#8B5E34", valid_until: "2026-12-31" },
];

const stores = [
  { id: "s1", name: "Продуктова Хатка — Охтирська, 26", name_en: "Produktova Khatka — Okhtyrska, 26", address: "м. Суми, вул. Охтирська, 26", address_en: "Sumy, Okhtyrska St., 26", hours: "Пн-Нд: 8:00-18:00", phone: "+380958670435", lat: 50.9002, lng: 34.7752 },
  { id: "s2", name: "Продуктова Хатка — СКД, 22", name_en: "Produktova Khatka — SKD, 22", address: "м. Суми, вул. СКД, 22", address_en: "Sumy, SKD St., 22", hours: "Пн-Нд: 8:00-20:00", phone: "+380958670435", lat: 50.9175, lng: 34.8125 },
  { id: "s3", name: "Продуктова Хатка — Лисенка, 10", name_en: "Produktova Khatka — Lysenka, 10", address: "м. Суми, вул. Лисенка, 10", address_en: "Sumy, Lysenka St., 10", hours: "Пн-Нд: 8:00-20:00", phone: "+380958670435", lat: 50.911, lng: 34.802 },
  { id: "s4", name: "Продуктова Хатка — просп. Лушпи, 42/1", name_en: "Produktova Khatka — Lushpy Ave., 42/1", address: "м. Суми, просп. Лушпи, 42/1", address_en: "Sumy, Lushpy Ave., 42/1", hours: "Пн-Нд: 8:00-20:00", phone: "+380958670435", lat: 50.8882, lng: 34.7844 },
];

const orders = [];

const clone = (value) => JSON.parse(JSON.stringify(value));

const filterProducts = (params = {}) => {
  let result = [...products];
  if (params.category) {
    result = result.filter((product) => product.category_id === params.category);
  }
  if (params.promo === true || params.promo === "true") {
    result = result.filter((product) => product.is_promo);
  }
  if (params.search) {
    const query = params.search.toLowerCase();
    result = result.filter((product) =>
      [product.name, product.name_en, product.description, product.description_en]
        .filter(Boolean)
        .some((text) => text.toLowerCase().includes(query))
    );
  }
  if (params.limit) {
    result = result.slice(0, Number(params.limit));
  }
  return result;
};

const localApi = {
  async get(path, config = {}) {
    const endpoint = path.replace(/^\/+/, "");
    const params = config.params || {};

    if (endpoint === "categories") return { data: clone(categories) };
    if (endpoint === "products") return { data: clone(filterProducts(params)) };
    if (endpoint.startsWith("products/")) {
      const product = products.find((item) => item.id === endpoint.split("/")[1]);
      return { data: clone(product) };
    }
    if (endpoint === "promotions") return { data: clone(promotions) };
    if (endpoint === "stores") return { data: clone(stores) };
    if (endpoint === "orders") return { data: clone(orders) };

    return { data: null };
  },

  async post(path, payload) {
    const endpoint = path.replace(/^\/+/, "");
    if (endpoint === "orders") {
      const order = {
        ...payload,
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        status: "new",
        created_at: new Date().toISOString(),
      };
      orders.unshift(order);
      return { data: clone(order) };
    }

    return { data: null };
  },
};

export const api = hasBackendUrl
  ? axios.create({
      baseURL: API,
      headers: { "Content-Type": "application/json" },
    })
  : localApi;
