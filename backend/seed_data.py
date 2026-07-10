"""Seed data for Продуктова Хатка demo site."""

CATEGORIES = [
    {"id": "bakery", "name": "Хліб та випічка BakeryHouse", "name_en": "Bakery & Pastry", "slug": "bakery", "icon": "Croissant", "color": "#E9C46A", "image": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop"},
    {"id": "dairy", "name": "Молочне", "name_en": "Dairy", "slug": "dairy", "icon": "Milk", "color": "#F1F5F9", "image": "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&auto=format&fit=crop"},
    {"id": "meat", "name": "М'ясо та ковбаси", "name_en": "Meat & Sausages", "slug": "meat", "icon": "Beef", "color": "#D9383A", "image": "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop"},
    {"id": "produce", "name": "Овочі та фрукти", "name_en": "Fruits & Vegetables", "slug": "produce", "icon": "Apple", "color": "#2A4D3E", "image": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop"},
    {"id": "grocery", "name": "Бакалія", "name_en": "Pantry", "slug": "grocery", "icon": "Wheat", "color": "#8B5E34", "image": "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop"},
    {"id": "drinks", "name": "Напої", "name_en": "Drinks", "slug": "drinks", "icon": "CupSoda", "color": "#0EA5E9", "image": "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&auto=format&fit=crop"},
    {"id": "sweets", "name": "Солодощі", "name_en": "Sweets", "slug": "sweets", "icon": "Cake", "color": "#EC4899", "image": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop"},
    {"id": "ready", "name": "Готова їжа", "name_en": "Ready Meals", "slug": "ready", "icon": "ChefHat", "color": "#F97316", "image": "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&auto=format&fit=crop"},
    {"id": "frozen", "name": "Заморозка", "name_en": "Frozen", "slug": "frozen", "icon": "Snowflake", "color": "#38BDF8", "image": "https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=600&auto=format&fit=crop"},
    {"id": "household", "name": "Побутова хімія", "name_en": "Household", "slug": "household", "icon": "SprayCan", "color": "#7C3AED", "image": "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=600&auto=format&fit=crop"},
]

# Real high-quality Pexels/Unsplash images (verified working URLs)
PRODUCTS = [
    # BAKERY
    {"id": "p001", "name": "Хліб «Хатковий» на заквасці", "category_id": "bakery", "price": 42.90, "old_price": 54.90, "weight": "500 г", "description": "Ремісничий хліб на пшеничній заквасці, випічка BakeryHouse", "image": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop", "tags": ["хіт"], "is_promo": True},
    {"id": "p002", "name": "Багет французький", "category_id": "bakery", "price": 28.50, "old_price": None, "weight": "250 г", "description": "Хрустка скоринка, м'яка серединка", "image": "https://images.unsplash.com/photo-1568471173242-461f0a730452?w=600&auto=format&fit=crop", "tags": [], "is_new": True},
    {"id": "p003", "name": "Круасан з маслом", "category_id": "bakery", "price": 34.00, "old_price": None, "weight": "80 г", "description": "Свіжа випічка щоранку", "image": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p004", "name": "Булочка з маком", "category_id": "bakery", "price": 18.90, "old_price": 22.90, "weight": "90 г", "description": "З маковою начинкою, домашня рецептура", "image": "https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},
    {"id": "p005", "name": "Пиріжок з вишнею", "category_id": "bakery", "price": 24.00, "old_price": None, "weight": "110 г", "description": "Дріжджове тісто з соковитою вишнею", "image": "https://images.unsplash.com/photo-1587248720327-8eb72564be1e?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p006", "name": "Чіабата на оливковій олії", "category_id": "bakery", "price": 46.00, "old_price": None, "weight": "300 г", "description": "Італійська класика з великими порами", "image": "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600&auto=format&fit=crop", "tags": []},

    # DAIRY
    {"id": "p010", "name": "Молоко фермерське 2.5%", "category_id": "dairy", "price": 38.90, "old_price": 44.90, "weight": "1 л", "description": "Пряме молоко від локального господарства", "image": "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop", "tags": ["ферма"], "is_promo": True},
    {"id": "p011", "name": "Сметана домашня 20%", "category_id": "dairy", "price": 52.00, "old_price": None, "weight": "350 г", "description": "Густа, з насиченим смаком", "image": "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p012", "name": "Сир твердий «Гуцульський»", "category_id": "dairy", "price": 189.00, "old_price": 220.00, "weight": "300 г", "description": "Витриманий 3 місяці, ніжна текстура", "image": "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},
    {"id": "p013", "name": "Йогурт натуральний", "category_id": "dairy", "price": 34.50, "old_price": None, "weight": "400 г", "description": "Без цукру та добавок", "image": "https://images.unsplash.com/photo-1571212515416-fca88c6ee66d?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p014", "name": "Масло селянське 73%", "category_id": "dairy", "price": 78.00, "old_price": None, "weight": "200 г", "description": "З фермерських вершків", "image": "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&auto=format&fit=crop", "tags": []},

    # MEAT
    {"id": "p020", "name": "Ковбаса «Домашня»", "category_id": "meat", "price": 289.00, "old_price": 349.00, "weight": "500 г", "description": "Копчена, за традиційним рецептом", "image": "https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=600&auto=format&fit=crop", "tags": ["хіт"], "is_promo": True},
    {"id": "p021", "name": "Курка охолоджена", "category_id": "meat", "price": 149.00, "old_price": None, "weight": "1.5 кг", "description": "Свіже м'ясо, без заморозки", "image": "https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p022", "name": "Свинячий фарш", "category_id": "meat", "price": 178.00, "old_price": None, "weight": "500 г", "description": "Свіжого приготування", "image": "https://images.unsplash.com/photo-1602470521006-b8f74a99c73a?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p023", "name": "Сало солоне з часником", "category_id": "meat", "price": 145.00, "old_price": 175.00, "weight": "300 г", "description": "Класика української кухні", "image": "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},

    # PRODUCE
    {"id": "p030", "name": "Яблука «Голден»", "category_id": "produce", "price": 32.90, "old_price": 42.90, "weight": "1 кг", "description": "Солодкі, соковиті, з місцевого саду", "image": "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600&auto=format&fit=crop", "tags": ["ферма"], "is_promo": True},
    {"id": "p031", "name": "Огірки грунтові", "category_id": "produce", "price": 45.00, "old_price": None, "weight": "1 кг", "description": "Хрусткі, ароматні", "image": "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p032", "name": "Помідори рожеві", "category_id": "produce", "price": 68.00, "old_price": None, "weight": "1 кг", "description": "М'ясисті, соковиті, для салатів", "image": "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p033", "name": "Картопля молода", "category_id": "produce", "price": 24.90, "old_price": None, "weight": "1 кг", "description": "Тонка шкірка, ідеально для варіння", "image": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p034", "name": "Банани", "category_id": "produce", "price": 42.90, "old_price": 52.90, "weight": "1 кг", "description": "Стиглі, солодкі", "image": "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},
    {"id": "p035", "name": "Зелень набір (кріп+петрушка)", "category_id": "produce", "price": 22.00, "old_price": None, "weight": "100 г", "description": "Свіжа, з локальної теплиці", "image": "https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=600&auto=format&fit=crop", "tags": []},

    # GROCERY
    {"id": "p040", "name": "Гречка ядриця «Хатка»", "category_id": "grocery", "price": 58.90, "old_price": 72.90, "weight": "800 г", "description": "Відбірна крупа першого сорту", "image": "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},
    {"id": "p041", "name": "Олія соняшникова", "category_id": "grocery", "price": 89.90, "old_price": None, "weight": "1 л", "description": "Рафінована, першого віджиму", "image": "https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p042", "name": "Макарони «Спагеті»", "category_id": "grocery", "price": 34.50, "old_price": None, "weight": "500 г", "description": "З твердих сортів пшениці", "image": "https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p043", "name": "Мед квітковий", "category_id": "grocery", "price": 178.00, "old_price": 210.00, "weight": "500 г", "description": "З пасіки Сумщини", "image": "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop", "tags": ["ферма"], "is_promo": True},

    # DRINKS
    {"id": "p050", "name": "Сік яблучний прямого віджиму", "category_id": "drinks", "price": 68.00, "old_price": None, "weight": "1 л", "description": "Без цукру, натуральний", "image": "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p051", "name": "Вода мінеральна", "category_id": "drinks", "price": 24.90, "old_price": None, "weight": "1.5 л", "description": "Природна, негазована", "image": "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p052", "name": "Кава мелена «Ранкова»", "category_id": "drinks", "price": 189.00, "old_price": 245.00, "weight": "250 г", "description": "Середнє обсмаження, арабіка 100%", "image": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},

    # SWEETS
    {"id": "p060", "name": "Торт «Медовик»", "category_id": "sweets", "price": 289.00, "old_price": None, "weight": "800 г", "description": "Класичний медовий торт від BakeryHouse", "image": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop", "tags": ["хіт"], "is_new": True},
    {"id": "p061", "name": "Печиво вівсяне", "category_id": "sweets", "price": 48.00, "old_price": None, "weight": "250 г", "description": "З родзинками та горіхами", "image": "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p062", "name": "Шоколад молочний", "category_id": "sweets", "price": 78.90, "old_price": 98.00, "weight": "100 г", "description": "Бельгійський, 34% какао", "image": "https://images.unsplash.com/photo-1548907040-4baa42d10919?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},

    # READY
    {"id": "p070", "name": "Вареники з картоплею", "category_id": "ready", "price": 128.00, "old_price": None, "weight": "500 г", "description": "Ліплені вручну, готуються за 10 хв", "image": "https://images.unsplash.com/photo-1625944230945-1b7dd3b949ab?w=600&auto=format&fit=crop", "tags": ["хіт"]},
    {"id": "p071", "name": "Салат «Олів'є»", "category_id": "ready", "price": 89.00, "old_price": 109.00, "weight": "300 г", "description": "Свіжо приготовлений щодня", "image": "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},
    {"id": "p072", "name": "Борщ український", "category_id": "ready", "price": 96.00, "old_price": None, "weight": "500 мл", "description": "З квасолею та часником, готовий до розігріву", "image": "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&auto=format&fit=crop", "tags": []},

    # FROZEN
    {"id": "p080", "name": "Пельмені «Домашні»", "category_id": "frozen", "price": 148.00, "old_price": 178.00, "weight": "800 г", "description": "З свининою та яловичиною", "image": "https://images.unsplash.com/photo-1625944525903-1e6cfc2b6f26?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},
    {"id": "p081", "name": "Морозиво пломбір", "category_id": "frozen", "price": 68.00, "old_price": None, "weight": "500 г", "description": "Класичне, вершкове", "image": "https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=600&auto=format&fit=crop", "tags": []},

    # HOUSEHOLD
    {"id": "p090", "name": "Гель для миття посуду", "category_id": "household", "price": 78.00, "old_price": None, "weight": "500 мл", "description": "Концентрована формула, лимон", "image": "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=600&auto=format&fit=crop", "tags": []},
    {"id": "p091", "name": "Порошок пральний", "category_id": "household", "price": 189.00, "old_price": 235.00, "weight": "2 кг", "description": "Для всіх видів тканин", "image": "https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=600&auto=format&fit=crop", "tags": [], "is_promo": True},
]

PROMOTIONS = [
    {
        "id": "promo01",
        "title": "Свіжа випічка BakeryHouse",
        "subtitle": "Щоранку з печі",
        "description": "Знижки до 25% на весь хліб та випічку до 12:00",
        "image": "https://images.pexels.com/photos/8633662/pexels-photo-8633662.jpeg?w=800",
        "badge": "-25%",
        "color": "#E9C46A",
        "valid_until": "2026-03-01",
    },
    {
        "id": "promo02",
        "title": "Овочі з локальних ферм",
        "subtitle": "Врожай тижня",
        "description": "Тільки з полів Сумщини — знижки до 30%",
        "image": "https://images.pexels.com/photos/12765459/pexels-photo-12765459.jpeg?w=800",
        "badge": "-30%",
        "color": "#2A4D3E",
        "valid_until": "2026-02-28",
    },
    {
        "id": "promo03",
        "title": "Готова їжа зі знижкою",
        "subtitle": "Смачно та швидко",
        "description": "Вареники, борщ, салати — мінус 20% з 18:00",
        "image": "https://images.unsplash.com/photo-1547592180-85f173990554?w=800",
        "badge": "-20%",
        "color": "#D9383A",
        "valid_until": "2026-03-15",
    },
    {
        "id": "promo04",
        "title": "Молочна лавка",
        "subtitle": "Ферма поруч",
        "description": "Молоко, сир та сметана від наших постачальників",
        "image": "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=800",
        "badge": "NEW",
        "color": "#8B5E34",
        "valid_until": "2026-04-01",
    },
]

STORES = [
    {
        "id": "s1",
        "name": "Продуктова Хатка — Охтирська, 26",
        "name_en": "Produktova Khatka — Okhtyrska, 26",
        "address": "м. Суми, вул. Охтирська, 26",
        "address_en": "Sumy, Okhtyrska St., 26",
        "hours": "Пн-Нд: 8:00-18:00",
        "phone": "+380958670435",
        "lat": 50.9002,
        "lng": 34.7752,
    },
    {
        "id": "s2",
        "name": "Продуктова Хатка — СКД, 22",
        "name_en": "Produktova Khatka — SKD, 22",
        "address": "м. Суми, вул. СКД, 22",
        "address_en": "Sumy, SKD St., 22",
        "hours": "Пн-Нд: 8:00-20:00",
        "phone": "+380958670435",
        "lat": 50.9175,
        "lng": 34.8125,
    },
    {
        "id": "s3",
        "name": "Продуктова Хатка — Лисенка, 10",
        "name_en": "Produktova Khatka — Lysenka, 10",
        "address": "м. Суми, вул. Лисенка, 10",
        "address_en": "Sumy, Lysenka St., 10",
        "hours": "Пн-Нд: 8:00-20:00",
        "phone": "+380958670435",
        "lat": 50.9110,
        "lng": 34.8020,
    },
    {
        "id": "s4",
        "name": "Продуктова Хатка — Г. Кондратьєва, 165",
        "name_en": "Produktova Khatka — H. Kondratieva, 165",
        "address": "м. Суми, вул. Г. Кондратьєва, 165",
        "address_en": "Sumy, H. Kondratieva St., 165",
        "hours": "Пн-Нд: 8:00-20:00",
        "phone": "+380958670435",
        "lat": 50.9210,
        "lng": 34.7800,
    },
    {
        "id": "s5",
        "name": "Продуктова Хатка — Привокзальна, 31",
        "name_en": "Produktova Khatka — Pryvokzalna, 31",
        "address": "м. Суми, вул. Привокзальна, 31",
        "address_en": "Sumy, Pryvokzalna St., 31",
        "hours": "Пн-Нд: 8:00-20:00",
        "phone": "+380958670435",
        "lat": 50.8912,
        "lng": 34.7995,
    },
    {
        "id": "s6",
        "name": "Продуктова Хатка — Карбишева, 19",
        "name_en": "Produktova Khatka — Karbysheva, 19",
        "address": "м. Суми, вул. Карбишева, 19",
        "address_en": "Sumy, Karbysheva St., 19",
        "hours": "Пн-Нд: 8:00-20:00",
        "phone": "+380958670435",
        "lat": 50.9168,
        "lng": 34.8102,
    },
    {
        "id": "s7",
        "name": "Продуктова Хатка — просп. Лушпи, 42/1 (SUMY PLAZA)",
        "name_en": "Produktova Khatka — Lushpy Ave., 42/1 (SUMY PLAZA)",
        "address": "м. Суми, просп. Лушпи, 42/1, ТЦ «SUMY PLAZA», 1-й пов.",
        "address_en": "Sumy, Lushpy Ave., 42/1, SUMY PLAZA mall, floor 1",
        "hours": "Пн-Нд: 8:00-20:00",
        "phone": "+380958670435",
        "lat": 50.8882,
        "lng": 34.7844,
    },
    {
        "id": "s8",
        "name": "Продуктова Хатка — Охтирська, 21-А (Зарічний)",
        "name_en": "Produktova Khatka — Okhtyrska, 21-A (Zarichnyi)",
        "address": "м. Суми, вул. Охтирська, 21-А, Зарічний район",
        "address_en": "Sumy, Okhtyrska St., 21-A, Zarichnyi district",
        "hours": "Пн-Нд: 8:00-18:00",
        "phone": "+380958670435",
        "lat": 50.8985,
        "lng": 34.7770,
    },
]


async def seed_all(db):
    from datetime import datetime, timezone
    now_iso = datetime.now(timezone.utc).isoformat()

    await db.categories.delete_many({})
    await db.categories.insert_many(CATEGORIES)
    await db.products.delete_many({})
    for p in PRODUCTS:
        p.setdefault("tags", [])
        p.setdefault("available", True)
        p.setdefault("is_promo", False)
        p.setdefault("is_new", False)
        p.setdefault("is_hit", "хіт" in p.get("tags", []))
        p.setdefault("brand", "Хатка" if "хіт" in p.get("tags", []) else None)
        p.setdefault("popularity", 100 if p.get("is_hit") else 50)
        p.setdefault("promo_start", None)
        p.setdefault("promo_end", None)
        p.setdefault("created_at", now_iso)
    await db.products.insert_many(PRODUCTS)
    await db.promotions.delete_many({})
    await db.promotions.insert_many(PROMOTIONS)
    await db.stores.delete_many({})
    await db.stores.insert_many(STORES)
