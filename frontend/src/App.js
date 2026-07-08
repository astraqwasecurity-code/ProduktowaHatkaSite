import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@/App.css";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import Home from "@/pages/Home";
import Catalog from "@/pages/Catalog";
import Promotions from "@/pages/Promotions";
import Stores from "@/pages/Stores";

function App() {
  return (
    <div className="App min-h-screen bg-[#FDFBF7] text-[#1E392A]">
      <CartProvider>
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
      </CartProvider>
    </div>
  );
}

export default App;
