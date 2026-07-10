import { LogIn, ShieldCheck, ArrowLeft } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { BRAND } from "@/constants/brand";

export default function AdminLogin() {
  const [params] = useSearchParams();
  const err = params.get("error");

  const onLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/admin/callback";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen grid place-items-center px-4 hatka-text" data-testid="admin-login-page">
      <div className="w-full max-w-md hatka-surface rounded-2xl shadow-2xl border hatka-border p-8">
        <Link to="/" className="inline-flex items-center gap-1 text-xs hatka-muted hover:text-[#D9383A] uppercase tracking-widest mb-6" data-testid="admin-login-back">
          <ArrowLeft className="w-3 h-3" /> На сайт
        </Link>
        <div className="flex items-center gap-3 mb-6">
          <img src={BRAND.logo} alt="" className="w-14 h-14 object-contain" />
          <div>
            <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Панель адміністратора</p>
            <h1 className="font-display font-black text-2xl">Продуктова Хатка</h1>
          </div>
        </div>
        <p className="hatka-body mb-6 text-sm leading-relaxed">
          Увійдіть через Google-акаунт, дозволений власником магазину, щоб керувати товарами, цінами та замовленнями.
        </p>
        {err && (
          <p className="mb-4 text-sm text-[#D9383A] bg-[#D9383A]/10 rounded-lg p-3">
            Помилка авторизації. Спробуйте ще раз.
          </p>
        )}
        <button
          onClick={onLogin}
          className="w-full bg-[#2A4D3E] hover:bg-[#1E392A] dark:bg-[#4faa82] dark:text-[#0E1712] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
          data-testid="admin-login-google"
        >
          <LogIn className="w-4 h-4" />
          Увійти через Google
        </button>
        <div className="mt-6 flex items-center gap-2 text-xs hatka-muted">
          <ShieldCheck className="w-3.5 h-3.5" />
          Захищена сесія на 7 днів
        </div>
      </div>
    </div>
  );
}
