import { Link } from "react-router-dom";
import { C } from "../config/company";

export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr-in">
        <div>
          <b className="logo-s">{C.brand}</b>
          <p>
            ИП {C.fio}
            <br />
            ИНН {C.inn} · ОГРНИП {C.ogrnip}
            <br />
            {C.address}
          </p>
        </div>
        <div>
          <p>
            {C.phone}
            <br />
            {C.email}
            <br />
            {C.hours}
          </p>
        </div>
        <ul>
          <li>
            <Link to="/legal/privacy">Политика конфиденциальности</Link>
          </li>
          <li>
            <Link to="/legal/consent">Согласие на обработку данных</Link>
          </li>
          <li>
            <Link to="/legal/terms">Пользовательское соглашение</Link>
          </li>
          <li>
            <Link to="/legal/offer">Публичная оферта</Link>
          </li>
          <li>
            <Link to="/legal/warranty">Гарантия и возврат</Link>
          </li>
        </ul>
      </div>
      <div className="wrap copy">
        © {new Date().getFullYear()} {C.brand}
      </div>
    </footer>
  );
}
