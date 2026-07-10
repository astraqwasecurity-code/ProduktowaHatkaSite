import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import "@/App.css";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { CityProvider } from "@/context/CityContext";
import { AuthProvider } from "@/context/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import CityPicker from "@/components/CityPicker";
import ProtectedRoute from "@/components/ProtectedRoute";
import Home from "@/pages/Home";
import Catalog from "@/pages/Catalog";
import Promotions from "@/pages/Promotions";
import Stores from "@/pages/Stores";
import Checkout from "@/pages/Checkout";
import AdminLogin from "@/pages/AdminLogin";
import AdminApp from "@/pages/AdminApp";
import AuthCallback from "@/pages/AuthCallback";

function AppRouter() {
  const location = useLocation();
  // Detect OAuth callback synchronously (before ProtectedRoute runs)
  if (location.hash?.includes("session_id=")) {
    return <AuthCallback />;
  }
  return (
    <Routes>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/callback" element={<AuthCallback />} />
      <Route path="/admin/*" element={<ProtectedRoute adminOnly><AdminApp /></ProtectedRoute>} />
      <Route path="*" element={<StorefrontLayout />} />
    </Routes>
  );
}

function StorefrontLayout() {
  return (
    <>
      <Header />
      <main className="min-h-[70vh]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/catalog/:categoryId" element={<Catalog />} />
          <Route path="/promotions" element={<Promotions />} />
          <Route path="/stores" element={<Stores />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/success" element={<Checkout />} />
          <Route path="/checkout/cancel" element={<Checkout />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <CityPicker />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <CityProvider>
            <CartProvider>
              <div className="App min-h-screen" style={{ backgroundColor: "var(--hatka-bg)", color: "var(--hatka-text)" }}>
                <BrowserRouter>
                  <AppRouter />
                  <Toaster
                    position="top-center"
                    richColors
                    toastOptions={{ style: { fontFamily: "Manrope, sans-serif", borderRadius: "12px" } }}
                  />
                </BrowserRouter>
              </div>
            </CartProvider>
          </CityProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
