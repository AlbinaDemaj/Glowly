import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Navbar, Footer, CartDrawer } from "./components/Common";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import Routine from "./pages/Routine";
import Quiz from "./pages/Quiz";
import Ingredients from "./pages/Ingredients";
import Checkout from "./pages/Checkout";
import Order from "./pages/Order";
import Account from "./pages/Account";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

const Admin = lazy(() => import("./pages/admin/Admin"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [cart, setCart] = useState(false);
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  useEffect(() => {
    setCart(false);
  }, [pathname]);
  useEffect(() => {
    const open = () => setCart(true);
    window.addEventListener("glowly:bag", open);
    return () => window.removeEventListener("glowly:bag", open);
  }, []);
  return (
    <>
      <ScrollToTop />
      {!isAdmin && <Navbar onCart={() => setCart(true)} />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/p/:id" element={<Product />} />
          <Route path="/routine" element={<Routine />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/ingredients" element={<Ingredients />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<Order />} />
          <Route path="/account" element={<Account />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin/*" element={<Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-navy text-milk">Loading…</div>}><Admin /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      <CartDrawer open={cart} onClose={() => setCart(false)} />
    </>
  );
}
