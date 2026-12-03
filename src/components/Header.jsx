import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { C } from '../config/company';

export default function Header() {
  const { count, setOpen } = useCart();
  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <Link to="/" className="logo" aria-label={`${C.brand} — на главную`}>
          <span className="cells" aria-hidden="true"><i /><i /><i /><i /></span>{C.brand}
        </Link>
        <nav className="nav" aria-label="Основное меню">
          <Link to="/#catalog">Каталог</Link>
          <Link to="/#calc">Подбор</Link>
          <Link to="/#warranty">Гарантия</Link>
          <Link to="/#contacts">Контакты</Link>
        </nav>
        <button className="cartbtn" onClick={() => setOpen(true)} aria-label={`Корзина, товаров: ${count}`}>
          Корзина{count > 0 && <b>{count}</b>}
        </button>
      </div>
    </header>
  );
}
