import { useState } from 'react';
import { PRODUCTS } from '../data/products';
const STATIONS = PRODUCTS.filter((p) => p.wh);
const APPS = [['Холодильник', 150], ['Роутер и ноутбук', 90], ['Освещение LED', 50], ['Телевизор', 100], ['Насос котла', 120], ['Микроволновка', 1000], ['Чайник', 2000], ['Перфоратор', 1200]];

export default function Calculator() {
  const [sel, setSel] = useState(new Set(['Холодильник', 'Роутер и ноутбук']));
  const [mid, setMid] = useState('mtl100');
  const m = STATIONS.find((s) => s.id === mid);
  const watts = APPS.filter(([n]) => sel.has(n)).reduce((s, [, w]) => s + w, 0);
  const over = watts > m.nominal;
  const hours = watts ? (m.wh * 0.85) / watts : 0;           // 0,85 — запас на потери инвертора
  const fill = over || !watts ? 0 : Math.min(10, Math.ceil(hours / 2.4));
  const toggle = (n) => setSel((p) => { const c = new Set(p); c.has(n) ? c.delete(n) : c.add(n); return c; });
  return (
    <div className="calc" id="calc">
      <h2>Что нужно запитать?</h2>
      <div className="chips" role="group" aria-label="Приборы">
        {APPS.map(([n, w]) => <button key={n} aria-pressed={sel.has(n)} className={sel.has(n) ? 'chip on' : 'chip'} onClick={() => toggle(n)}>{n}<small>{w} Вт</small></button>)}
      </div>
      <label className="sel">Станция
        <select value={mid} onChange={(e) => setMid(e.target.value)}>{STATIONS.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.nominal} Вт</option>)}</select>
      </label>
      <div className="meter" aria-live="polite">
        <div className="segs">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < fill ? 'on' : ''} />)}</div>
        <p>{!watts ? 'Выберите приборы' : over ? `Нагрузка ${watts} Вт выше ${m.nominal} Вт — нужна станция мощнее.` : `Нагрузка ${watts} Вт — хватит примерно на ${hours >= 10 ? Math.round(hours) : hours.toFixed(1).replace('.', ',')} ч.`}</p>
      </div>
      <small className="hint">Оценка ориентировочная: реальное время зависит от режима работы приборов.</small>
    </div>
  );
}
