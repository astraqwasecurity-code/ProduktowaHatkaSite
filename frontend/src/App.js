import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@/App.css";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { CityProvider } from "@/context/CityContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import CityPicker from "@/components/CityPicker";
import Home from "@/pages/Home";
import Catalog from "@/pages/Catalog";
import Promotions from "@/pages/Promotions";
import Stores from "@/pages/Stores";

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CityProvider>
          <CartProvider>
            <div className="App min-h-screen" style={{ backgroundColor: "var(--hatka-bg)", color: "var(--hatka-text)" }}>
              <BrowserRouter>
                <Header />
                <main className="min-h-[70vh]">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/catalog" element={<Catalog />} />
                    <Route path="/catalog/:categoryId" element={<Catalog />} />
                    <Route path="/promotions" element={<Promotions />} />
                    <Route path="/stores" element={<Stores />} />
                  </Routes>
                </main>
                <Footer />
                <CartDrawer />
                <CityPicker />
                <Toaster
                  position="top-center"
                  richColors
                  toastOptions={{
                    style: {
                      fontFamily: "Manrope, sans-serif",
                      borderRadius: "12px",
                    },
                  }}
                />
              </BrowserRouter>
            </div>
          </CartProvider>
        </CityProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
