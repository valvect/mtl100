import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { money } from "../data/products";

export const Photo = ({ p }) => {
  const imagePath = new URL(`../assets/${p.id}.jpg`, import.meta.url).href;
  return (
    <div className="photo">
      <span>{p.name}</span>
      <img
        src={imagePath}
        alt={p.name}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    </div>
  );
};

// Шкала «заряда»: ёмкость модели относительно самой ёмкой (3840 Вт·ч)
export const Charge = ({ wh }) => (
  <div className="charge" title={`${wh} Вт·ч`}>
    {Array.from({ length: 8 }, (_, i) => (
      <i key={i} className={i < Math.ceil((wh / 3840) * 8) ? "on" : ""} />
    ))}
  </div>
);

export default function ProductCard({ p }) {
  const { add } = useCart();
  return (
    <article className="card">
      <Link to={`/product/${p.id}`} className="card-top">
        <Photo p={p} />
      </Link>
      <div className="card-body">
        <h3>
          <Link to={`/product/${p.id}`}>{p.name}</Link>
        </h3>
        <p className="lead">{p.lead}</p>
        {p.wh && <Charge wh={p.wh} />}
        <div className="card-foot">
          <strong>{money(p.price)}</strong>
          <button className="btn sm" onClick={() => add(p.id)}>
            В корзину
          </button>
        </div>
      </div>
    </article>
  );
}
