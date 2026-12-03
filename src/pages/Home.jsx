import { Link } from "react-router-dom";
import Calculator from "../components/Calculator";
import ProductCard from "../components/ProductCard";
import ContactForm from "../components/ContactForm";
import { CATEGORIES, PRODUCTS } from "../data/products";
import { C } from "../config/company";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div>
            <h1>Розетка там, где её нет</h1>
            <p className="sub">
              Портативные электростанции, солнечные панели и фонари.
              Характеристики указываем честно — без округлений в большую
              сторону.
            </p>
            <Link to="/#catalog" className="btn">
              Смотреть каталог
            </Link>
          </div>
          <Calculator />
        </div>
      </section>

      <section className="wrap sec" id="catalog">
        {CATEGORIES.map((c) => (
          <div key={c.id} className="cat">
            <div className="cat-h">
              <h2>{c.title}</h2>
              <p>{c.note}</p>
            </div>
            <div className="grid">
              {PRODUCTS.filter((p) => p.cat === c.id).map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="band" id="warranty">
        <div className="wrap two">
          <div>
            <h2>Гарантия и поддержка</h2>
            <p>
              Если устройство ведёт себя не так, как заявлено, напишите нам:
              проведём диагностику и в рамках гарантийных условий отремонтируем
              или заменим. Срок гарантии — {C.warrantyMonths} мес.
            </p>
            <Link to="/legal/warranty" className="btn ghost">
              Условия гарантии
            </Link>
          </div>
          <ul className="facts">
            <li>Доставка по России</li>
            <li>Помощь с подбором мощности</li>
            <li>Консультация после покупки</li>
          </ul>
        </div>
      </section>

      <section className="consult-band">
        <div className="wrap">
          <h2>Остались вопросы?</h2>
          <p>Расскажите о вашей задаче — подберём подходящее оборудование.</p>
          <ContactForm />
        </div>
      </section>

      <section className="wrap sec" id="contacts">
        <div className="contact">
          <h2>Дополнительная информация</h2>
          <p>
            Позвоните или напишите — подскажем, какая станция подойдёт под ваши
            приборы.
          </p>
          <div className="ct-links">
            <a href={`tel:${C.phoneRaw}`}>{C.phone}</a>
            <a href={`mailto:${C.email}`}>{C.email}</a>
          </div>
        </div>
      </section>
    </>
  );
}
