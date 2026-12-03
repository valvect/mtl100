import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';
const Ctx = createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(Ctx);
const KEY = 'mtl100_cart';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

export function CartProvider({ children }) {
  const [lines, setLines] = useState(load);   // [{id, qty}] — корзина живёт в браузере, не в БД
  const [open, setOpen] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* storage недоступен */ } }, [lines]);
  const value = useMemo(() => {
    const items = lines.map((l) => ({ ...PRODUCTS.find((p) => p.id === l.id), qty: l.qty })).filter((i) => i.name);
    return {
      items, open, setOpen,
      count: items.reduce((s, i) => s + i.qty, 0),
      total: items.reduce((s, i) => s + i.qty * i.price, 0),
      add: (id, n = 1) => { setLines((p) => p.some((l) => l.id === id) ? p.map((l) => l.id === id ? { ...l, qty: Math.min(l.qty + n, 20) } : l) : [...p, { id, qty: n }]); setOpen(true); },
      setQty: (id, qty) => setLines((p) => qty < 1 ? p.filter((l) => l.id !== id) : p.map((l) => l.id === id ? { ...l, qty: Math.min(qty, 20) } : l)),
      clear: () => setLines([]),
    };
  }, [lines, open]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
