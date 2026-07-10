import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Send, Save, CheckCircle2, XCircle } from "lucide-react";
import { api } from "@/lib/api";

export default function AdminNotifications() {
  const [cfg, setCfg] = useState({ telegram_bot_token: "", telegram_chat_id: "", owner_email: "", enabled: false });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    api.get("/admin/notifications", { withCredentials: true }).then((r) => setCfg({ ...cfg, ...r.data })).catch(() => {}); // eslint-disable-line
  }, []); // eslint-disable-line

  const save = async () => {
    setSaving(true);
    try {
      await api.put("/admin/notifications", cfg, { withCredentials: true });
      toast.success("Налаштування збережено");
    } catch { toast.error("Помилка"); } finally { setSaving(false); }
  };

  const testNotify = async () => {
    setTesting(true);
    try {
      await api.post("/admin/notifications/test", {}, { withCredentials: true });
      toast.success("Тестове повідомлення відправлено");
    } catch { toast.error("Помилка відправки. Перевірте токен та chat ID"); } finally { setTesting(false); }
  };

  const isConnected = cfg.enabled && cfg.telegram_bot_token && cfg.telegram_chat_id;

  return (
    <div className="space-y-6 max-w-2xl" data-testid="admin-notifications-page">
      <div>
        <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Інтеграції</p>
        <h1 className="font-display font-black text-3xl">Сповіщення</h1>
      </div>

      <div className={`p-4 rounded-xl border-2 ${isConnected ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-900/20" : "border-red-300 bg-red-50 dark:bg-red-900/20"}`}>
        <div className="flex items-center gap-2 font-bold" data-testid="notif-status">
          {isConnected ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <XCircle className="w-5 h-5 text-red-600" />}
          {isConnected ? "Підключено" : "Не підключено"}
        </div>
      </div>

      <div className="hatka-surface rounded-2xl border hatka-border p-5 space-y-4">
        <Field label="Telegram Bot Token" value={cfg.telegram_bot_token || ""} onChange={(v) => setCfg({ ...cfg, telegram_bot_token: v })} placeholder="123456:ABC-..." testId="notif-token" />
        <Field label="Telegram Chat ID" value={cfg.telegram_chat_id || ""} onChange={(v) => setCfg({ ...cfg, telegram_chat_id: v })} placeholder="-100123456789" testId="notif-chatid" />
        <Field label="Email власника" value={cfg.owner_email || ""} onChange={(v) => setCfg({ ...cfg, owner_email: v })} placeholder="owner@shop.com" testId="notif-email" type="email" />
        <label className="flex items-center gap-2 text-sm font-semibold hatka-text">
          <input type="checkbox" checked={cfg.enabled} onChange={(e) => setCfg({ ...cfg, enabled: e.target.checked })} className="w-4 h-4" data-testid="notif-enabled" />
          Увімкнути сповіщення
        </label>
        <div className="flex gap-2">
          <button onClick={save} disabled={saving} className="bg-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] text-white px-4 py-2.5 rounded-xl font-bold inline-flex items-center gap-2" data-testid="notif-save">
            <Save className="w-4 h-4" /> {saving ? "Збереження..." : "Зберегти"}
          </button>
          <button onClick={testNotify} disabled={testing || !isConnected} className="bg-[#E9C46A] text-[#1E392A] px-4 py-2.5 rounded-xl font-bold inline-flex items-center gap-2 disabled:opacity-50" data-testid="notif-test">
            <Send className="w-4 h-4" /> Надіслати тест
          </button>
        </div>
      </div>

      <div className="hatka-surface rounded-2xl border hatka-border p-5 text-sm hatka-body space-y-2">
        <p className="font-display font-bold text-base hatka-text">Як створити Telegram-бота (2 хв):</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Знайдіть у Telegram <b>@BotFather</b></li>
          <li>Напишіть <code className="text-xs bg-[#F7F1E4] dark:bg-[#22322A] px-1 rounded">/newbot</code>, виберіть назву</li>
          <li>Отримайте токен, вставте вище</li>
          <li>Напишіть боту будь-що (start), потім відкрийте <code className="text-xs bg-[#F7F1E4] dark:bg-[#22322A] px-1 rounded">https://api.telegram.org/bot&lt;TOKEN&gt;/getUpdates</code></li>
          <li>Знайдіть <code className="text-xs bg-[#F7F1E4] dark:bg-[#22322A] px-1 rounded">"chat":{`{`}"id":123456{`}`}</code> — це ваш Chat ID</li>
          <li>Вставте ID, увімкніть галочку, натисніть «Надіслати тест»</li>
        </ol>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, testId, type = "text" }) {
  return (
    <label className="block text-sm">
      <span className="block text-xs uppercase tracking-widest hatka-muted font-bold mb-1">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} data-testid={testId} className="w-full px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30" />
    </label>
  );
}
