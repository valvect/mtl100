import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { submitOrderForm } from "../services/formService";
import { money } from "../data/products";
import { C } from "../config/company";

const PHONE = /^\+?[\d\s()-]{10,18}$/;

// Полифилл для crypto.randomUUID (для старых браузеров)
function generateUUID() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function Checkout() {
  const { items, total, clear } = useCart();
  const [f, setF] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    comment: "",
    website: "",
  });
  const [ok1, setOk1] = useState(false); // согласие на обработку ПДн (по умолчанию НЕ отмечено)
  const [ok2, setOk2] = useState(false); // оферта / пользовательское соглашение
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (done)
    return (
      <div className="wrap page narrow">
        <h1>Заявка принята</h1>
        <p className="sub">
          Мы свяжемся с вами в ближайшее время по телефону {f.phone}, чтобы
          подтвердить заказ и уточнить доставку.
        </p>
        <Link to="/" className="btn">
          На главную
        </Link>
      </div>
    );
  if (!items.length)
    return (
      <div className="wrap page narrow">
        <h1>Корзина пуста</h1>
        <Link to="/#catalog" className="btn">
          В каталог
        </Link>
      </div>
    );

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (f.website) {
      setDone(true);
      return;
    } // honeypot: бот
    if (f.name.trim().length < 2) return setErr("Укажите имя.");
    if (!PHONE.test(f.phone))
      return setErr("Проверьте телефон: нужно минимум 10 цифр.");
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email))
      return setErr("Проверьте email.");
    if (f.address.trim().length < 5) return setErr("Укажите адрес доставки.");
    if (!ok1 || !ok2)
      return setErr(
        "Отметьте согласие на обработку данных и принятие условий.",
      );

    setBusy(true);
    try {
      const result = await submitOrderForm({
        id: generateUUID(),
        name: f.name.trim(),
        phone: f.phone.trim(),
        email: f.email.trim() || null,
        address: f.address.trim(),
        comment: f.comment.trim() || null,
        total,
        site: C.brand,
        consent: true,
        consent_at: new Date().toISOString(),
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          qty: i.qty,
          price: i.price,
        })),
      });

      if (result.success) {
        clear();
        setDone(true);
      } else {
        setErr(
          result.error ||
            "Не удалось отправить заявку. Попробуйте ещё раз или позвоните: " +
              C.phone,
        );
      }
    } catch (error) {
      console.error("Checkout error:", error);
      setErr(
        "Не удалось отправить заявку. Попробуйте ещё раз или позвоните: " +
          C.phone,
      );
    } finally {
      setBusy(false);
    }
  }
  const L = (k, label, type = "text", ac, required = true) => (
    <label className="fld">
      {label}
      {required && " *"}
      <input
        type={type}
        value={f[k]}
        onChange={set(k)}
        autoComplete={ac}
        required={required}
      />
    </label>
  );
  return (
    <div className="wrap page co">
      <form onSubmit={submit} noValidate>
        <h1>Оформление заказа</h1>
        {L("name", "Имя", "text", "name", true)}
        {L("phone", "Телефон", "tel", "tel", true)}
        {L("email", "Email", "email", "email", false)}
        {L("address", "Адрес доставки", "text", "street-address", true)}
        <label className="fld">
          Комментарий
          <textarea rows="3" value={f.comment} onChange={set("comment")} />
        </label>
        <input
          className="hp"
          tabIndex="-1"
          autoComplete="off"
          aria-hidden="true"
          value={f.website}
          onChange={set("website")}
        />
        <label className="chk">
          <input
            type="checkbox"
            checked={ok1}
            onChange={(e) => setOk1(e.target.checked)}
          />
          <span>
            Я даю{" "}
            <Link to="/legal/consent" target="_blank">
              согласие на обработку персональных данных
            </Link>{" "}
            и ознакомлен(а) с{" "}
            <Link to="/legal/privacy" target="_blank">
              политикой конфиденциальности
            </Link>
          </span>
        </label>
        <label className="chk">
          <input
            type="checkbox"
            checked={ok2}
            onChange={(e) => setOk2(e.target.checked)}
          />
          <span>
            Я принимаю{" "}
            <Link to="/legal/offer" target="_blank">
              публичную оферту
            </Link>{" "}
            и{" "}
            <Link to="/legal/terms" target="_blank">
              пользовательское соглашение
            </Link>
          </span>
        </label>
        {err && (
          <p className="err" role="alert">
            {err}
          </p>
        )}
        <button className="btn" disabled={busy}>
          {busy ? "Отправляем…" : "Отправить заявку"}
        </button>
      </form>
      <aside className="sumbox">
        <h2>Ваш заказ</h2>
        <ul>
          {items.map((i) => (
            <li key={i.id}>
              <span>
                {i.name} × {i.qty}
              </span>
              <b>{money(i.price * i.qty)}</b>
            </li>
          ))}
        </ul>
        <div className="sum">
          <span>Итого</span>
          <strong>{money(total)}</strong>
        </div>
        <small>
          Оплата и доставка согласуются по телефону после подтверждения заказа.
        </small>
      </aside>
    </div>
  );
}
