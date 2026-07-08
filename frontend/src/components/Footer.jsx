import { Link } from "react-router-dom";
import { Phone, Clock, Instagram, Facebook, MessageCircle } from "lucide-react";
import { BRAND } from "@/constants/brand";

export default function Footer() {
  return (
    <footer className="bg-[#1E392A] text-[#FDFBF7] mt-20" data-testid="site-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img src={BRAND.logo} alt="" className="h-16 w-16 object-contain" />
              <div>
                <p className="font-display font-black text-[#E9C46A] text-xl leading-tight">
                  Продуктова
                </p>
                <p className="font-display font-black text-[#E9C46A] text-xl leading-tight">Хатка</p>
              </div>
            </div>
            <p className="text-[#FDFBF7]/70 max-w-md leading-relaxed">
              Локальний магазин у Сумах. Свіжа випічка BakeryHouse, овочі з фермерських
              господарств, готова їжа домашнього приготування.
            </p>
          </div>

          <div>
            <h4 className="font-display font-bold text-[#E9C46A] mb-3 uppercase tracking-widest text-xs">
              Навігація
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-[#E9C46A]">Головна</Link></li>
              <li><Link to="/catalog" className="hover:text-[#E9C46A]">Каталог</Link></li>
              <li><Link to="/promotions" className="hover:text-[#E9C46A]">Акції</Link></li>
              <li><Link to="/stores" className="hover:text-[#E9C46A]">Магазини</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-[#E9C46A] mb-3 uppercase tracking-widest text-xs">
              Контакти
            </h4>
            <a
              href={`tel:${BRAND.hotline}`}
              className="flex items-center gap-2 mb-2 hover:text-[#E9C46A]"
              data-testid="footer-hotline"
            >
              <Phone className="w-4 h-4" />
              {BRAND.hotlineDisplay}
            </a>
            <p className="flex items-center gap-2 text-sm text-[#FDFBF7]/70 mb-4">
              <Clock className="w-4 h-4" />
              Щоденно {BRAND.hotlineHours}
            </p>
            <div className="flex gap-2">
              <a
                href={BRAND.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-[#FDFBF7]/10 hover:bg-[#E9C46A] hover:text-[#1E392A] grid place-items-center"
                aria-label="Instagram"
                data-testid="footer-instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={BRAND.socials.facebook}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-[#FDFBF7]/10 hover:bg-[#E9C46A] hover:text-[#1E392A] grid place-items-center"
                aria-label="Facebook"
                data-testid="footer-facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={BRAND.socials.threads}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-[#FDFBF7]/10 hover:bg-[#E9C46A] hover:text-[#1E392A] grid place-items-center"
                aria-label="Threads"
                data-testid="footer-threads"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#FDFBF7]/10 flex flex-col sm:flex-row justify-between gap-3 text-xs text-[#FDFBF7]/50">
          <p>© 2026 Продуктова Хатка. Демонстраційний сайт.</p>
          <p>Ціни та наявність товарів — умовні.</p>
        </div>
      </div>
    </footer>
  );
}
