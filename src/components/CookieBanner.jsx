import { useState } from 'react';
import { Link } from 'react-router-dom';
const KEY = 'mtl100_cookie_ok';
export default function CookieBanner() {
  const [shown, setShown] = useState(() => { try { return !localStorage.getItem(KEY); } catch { return true; } });
  if (!shown) return null;
  const ok = (v) => { try { localStorage.setItem(KEY, v); } catch { /* ignore */ } setShown(false); /* если подключите аналитику — запускайте её только при v === 'all' */ };
  return (
    <div className="cookie" role="dialog" aria-label="Использование cookie">
      <p>Мы используем cookie и localStorage: они нужны, чтобы работала корзина. Подробности — в <Link to="/legal/privacy">политике конфиденциальности</Link>.</p>
      <div><button className="btn sm" onClick={() => ok('all')}>Принять</button><button className="btn sm ghost" onClick={() => ok('necessary')}>Только необходимые</button></div>
    </div>
  );
}
