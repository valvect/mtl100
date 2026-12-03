import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import CookieBanner from './components/CookieBanner';
import Home from './pages/Home';
import Product from './pages/Product';
import Checkout from './pages/Checkout';
import Legal from './pages/Legal';

function ScrollTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); else document.querySelector(hash)?.scrollIntoView(); }, [pathname, hash]);
  return null;
}
export default function App() {
  return (
    <>
      <ScrollTop /><Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/legal/:doc" element={<Legal />} />
          <Route path="*" element={<div className="wrap page"><h1>Страница не найдена</h1></div>} />
        </Routes>
      </main>
      <Footer /><CartDrawer /><CookieBanner />
    </>
  );
}
