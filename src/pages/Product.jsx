import { Link, useParams } from 'react-router-dom';
import { PRODUCTS, money } from '../data/products';
import { useCart } from '../context/CartContext';
import { Photo, Charge } from '../components/ProductCard';

export default function Product() {
  const { id } = useParams();
  const p = PRODUCTS.find((x) => x.id === id);
  const { add } = useCart();
  if (!p) return <div className="wrap page"><h1>Товар не найден</h1><Link to="/">В каталог</Link></div>;
  return (
    <div className="wrap page pdp">
      <Link to="/#catalog" className="back">← Каталог</Link>
      <div className="pdp-grid">
        <Photo p={p} />
        <div>
          <h1>{p.name}</h1><p className="sub">{p.desc}</p>
          {p.wh && <Charge wh={p.wh} />}
          <div className="buy"><strong>{money(p.price)}</strong><button className="btn" onClick={() => add(p.id)}>В корзину</button></div>
          <table className="specs"><tbody>{p.specs.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
        </div>
      </div>
    </div>
  );
}
