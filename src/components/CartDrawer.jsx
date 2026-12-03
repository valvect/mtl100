import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { money } from '../data/products';

export default function CartDrawer() {
  const { items, open, setOpen, total, setQty } = useCart();
  useEffect(() => { const k = (e) => e.key === 'Escape' && setOpen(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [setOpen]);
  return (
    <>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? 'show' : ''}`} aria-hidden={!open} aria-label="Корзина">
        <div className="drawer-h"><h2>Корзина</h2><button className="x" onClick={() => setOpen(false)} aria-label="Закрыть">✕</button></div>
        {items.length === 0 ? <p className="empty">Пока пусто. Выберите товар в каталоге — он появится здесь.</p> : (
          <ul className="lines">
            {items.map((i) => (
              <li key={i.id}>
                <div><b>{i.name}</b><span>{money(i.price)}</span></div>
                <div className="qty">
                  <button onClick={() => setQty(i.id, i.qty - 1)} aria-label="Меньше">−</button><em>{i.qty}</em>
                  <button onClick={() => setQty(i.id, i.qty + 1)} aria-label="Больше">+</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && (
          <div className="drawer-f">
            <div className="sum"><span>Итого</span><strong>{money(total)}</strong></div>
            <Link to="/checkout" className="btn" onClick={() => setOpen(false)}>Оформить заказ</Link>
          </div>
        )}
      </aside>
    </>
  );
}
