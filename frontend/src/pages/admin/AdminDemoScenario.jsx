import { useState } from "react";
import { Link } from "react-router-dom";
import { PlayCircle, ArrowRight, Check } from "lucide-react";

const STEPS = [
  {
    n: 1, title: "Змінити ціну товару",
    desc: "Показуємо, як швидко відредагувати ціну в один клік.",
    link: "/admin/products", cta: "Перейти до товарів",
  },
  {
    n: 2, title: "Поставити знижку",
    desc: "Створити акційну ціну зі старою + датою закінчення. Автоматичне зняття знижки після дедлайну.",
    link: "/admin/products", cta: "Обрати товар",
  },
  {
    n: 3, title: "Оформити тестове замовлення",
    desc: "Відкрийте сайт у новій вкладці, додайте товар у кошик, оформіть замовлення.",
    link: "/", cta: "Відкрити сайт", newTab: true,
  },
  {
    n: 4, title: "Подивитись замовлення в адмінці",
    desc: "Замовлення одразу з'явиться в списку. Змініть статус на «Прийнято».",
    link: "/admin/orders", cta: "Перейти до замовлень",
  },
];

export default function AdminDemoScenario() {
  const [done, setDone] = useState({});

  return (
    <div className="space-y-6 max-w-3xl" data-testid="admin-demo-page">
      <div>
        <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Для презентації</p>
        <h1 className="font-display font-black text-3xl flex items-center gap-2">
          <PlayCircle className="w-8 h-8 text-[#D9383A]" /> Демо-сценарій
        </h1>
        <p className="hatka-body mt-2">Пройдіть 4 кроки з клієнтом за 5 хвилин, щоб продемонструвати цінність магазину.</p>
      </div>

      <ol className="space-y-3">
        {STEPS.map((s) => (
          <li key={s.n} className={`hatka-surface rounded-2xl border-2 p-5 transition-colors ${done[s.n] ? "border-emerald-400" : "hatka-border"}`} data-testid={`demo-step-${s.n}`}>
            <div className="flex items-start gap-4">
              <button
                onClick={() => setDone({ ...done, [s.n]: !done[s.n] })}
                className={`w-8 h-8 shrink-0 rounded-full grid place-items-center font-bold text-sm ${done[s.n] ? "bg-emerald-500 text-white" : "bg-[#E9C46A] text-[#1E392A]"}`}
                data-testid={`demo-check-${s.n}`}
              >
                {done[s.n] ? <Check className="w-4 h-4" /> : s.n}
              </button>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-bold text-lg mb-1">{s.title}</h3>
                <p className="hatka-body text-sm mb-3">{s.desc}</p>
                {s.newTab ? (
                  <a href={s.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-[#D9383A] hover:underline">
                    {s.cta} <ArrowRight className="w-4 h-4" />
                  </a>
                ) : (
                  <Link to={s.link} className="inline-flex items-center gap-1 text-sm font-bold text-[#D9383A] hover:underline">
                    {s.cta} <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="hatka-surface rounded-2xl border-2 border-[#E9C46A] p-5">
        <p className="font-display font-bold text-lg mb-2">💡 Порада продавцю</p>
        <ul className="text-sm hatka-body space-y-1 list-disc list-inside">
          <li>Робіть це на живому екрані клієнта, а не у Zoom-презентації</li>
          <li>Дайте клієнту самому натиснути «Змінити ціну» — це продає найкраще</li>
          <li>Покажіть Telegram-сповіщення в реальному часі — «wow»-момент</li>
          <li>Після демо покажіть сторінку «Як користуватись магазином»</li>
        </ul>
      </div>
    </div>
  );
}
