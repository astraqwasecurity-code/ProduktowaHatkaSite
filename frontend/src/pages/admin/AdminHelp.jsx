import { BookOpen, Package, Tag, ClipboardList, Eye, Upload, RefreshCw, Bell, Percent } from "lucide-react";

const SECTIONS = [
  { icon: Package, title: "Як додати товар", steps: [
    "Відкрийте розділ «Товари» ліворуч",
    "Натисніть зелену кнопку «Додати товар»",
    "Заповніть назву, категорію, ціну, фото (посилання на картинку)",
    "Натисніть «Зберегти» — товар одразу з'явиться на сайті",
  ]},
  { icon: RefreshCw, title: "Як змінити ціну", steps: [
    "У розділі «Товари» знайдіть потрібний товар",
    "Натисніть на олівець (редагувати) справа",
    "Змініть поле «Ціна» → «Зберегти»",
  ]},
  { icon: Tag, title: "Як поставити знижку", steps: [
    "Редагуйте товар (олівець)",
    "У полі «Стара ціна» вкажіть ціну до знижки (напр. 100)",
    "У «Ціна» — акційну ціну (напр. 75)",
    "За бажання встановіть «Початок акції» та «Кінець акції»",
    "Коли акція закінчиться — стара ціна автоматично зникне з сайту",
  ]},
  { icon: Eye, title: "Як приховати товар", steps: [
    "У списку товарів знайдіть потрібний",
    "Натисніть зелену кнопку «Є» — вона стане червоною «Немає»",
    "Товар зникне з каталогу для клієнтів",
    "Щоб повернути — натисніть ще раз",
  ]},
  { icon: ClipboardList, title: "Як переглянути замовлення", steps: [
    "Розділ «Замовлення» ліворуч — усі заявки з сайту",
    "Клікніть на рядок, щоб побачити повні деталі",
    "Побачите телефон, адресу, склад замовлення, коментар",
  ]},
  { icon: ClipboardList, title: "Як змінити статус замовлення", steps: [
    "Розгорніть замовлення",
    "Натисніть кнопку потрібного статусу знизу: Прийнято → Збирається → Готовий → Доставлений",
    "Клієнт бачить актуальний стан у чаті/дзвінку",
  ]},
  { icon: Upload, title: "Як імпортувати товари з таблиці Excel", steps: [
    "Розділ «Імпорт CSV»",
    "Натисніть «Завантажити шаблон CSV»",
    "Відкрийте в Excel/Google Sheets, заповніть рядки",
    "Збережіть як CSV UTF-8",
    "Завантажте файл через кнопку → «Імпортувати»",
    "Товари з такою ж назвою оновляться, нові — створяться",
  ]},
  { icon: Bell, title: "Як увімкнути Telegram-сповіщення", steps: [
    "Розділ «Сповіщення»",
    "Прочитайте інструкцію по створенню Telegram-бота (внизу сторінки)",
    "Вставте отриманий токен і Chat ID",
    "Увімкніть галочку «Увімкнути сповіщення»",
    "Натисніть «Надіслати тест» — має прийти повідомлення",
  ]},
  { icon: Percent, title: "Як створити промокод", steps: [
    "Розділ «Промокоди» → «Додати»",
    "Введіть код (напр. HATKA10), тип (відсоток/сума), значення",
    "За бажанням — дати початку/кінця, мін. суму замовлення",
    "Зберегти. Клієнти вводитимуть код у формі оформлення",
  ]},
  { icon: RefreshCw, title: "Як замінити admin-пошту після передачі проєкту", steps: [
    "Файл /app/backend/.env — рядок ADMIN_EMAILS",
    "Замінити на пошту нового власника (через кому можна кілька)",
    "Перезапустити backend (sudo supervisorctl restart backend)",
    "Дивіться HANDOVER.md — там повна інструкція",
  ]},
];

export default function AdminHelp() {
  return (
    <div className="space-y-4 max-w-3xl" data-testid="admin-help-page">
      <div className="flex items-center gap-3">
        <BookOpen className="w-8 h-8 text-[#D9383A]" />
        <div>
          <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Інструкція</p>
          <h1 className="font-display font-black text-3xl">Як користуватись магазином</h1>
        </div>
      </div>

      <div className="space-y-3">
        {SECTIONS.map((s, idx) => (
          <details key={idx} className="hatka-surface rounded-2xl border hatka-border overflow-hidden group" data-testid={`help-section-${idx}`}>
            <summary className="cursor-pointer list-none px-5 py-4 flex items-center gap-3 hover:bg-[#F7F1E4] dark:hover:bg-[#22322A]">
              <s.icon className="w-5 h-5 text-[#2A4D3E] dark:text-[#4faa82]" />
              <span className="font-display font-bold flex-1">{s.title}</span>
              <span className="text-xs hatka-muted group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <ol className="px-5 pb-4 pl-16 list-decimal space-y-1.5 text-sm hatka-body">
              {s.steps.map((step, i) => <li key={i}>{step}</li>)}
            </ol>
          </details>
        ))}
      </div>
    </div>
  );
}
