import { useMemo } from "react";
import StatCard from "./StatCard.js";
import { isLow, money, fmtDate } from "../utils.js";

export default function Dashboard({ products, categories, history, onNavigate }) {
  const stats = useMemo(() => {
    const totalUnits = products.reduce((s, p) => s + p.qty, 0);
    const value = products.reduce((s, p) => s + p.qty * p.price, 0);
    const stockIn = history.filter((h) => h.type === "IN").reduce((s, h) => s + h.qty, 0);
    const stockOut = history.filter((h) => h.type === "OUT").reduce((s, h) => s + h.qty, 0);
    const low = products.filter(isLow);
    const perCategory = categories.map((c) => ({
      name: c.name,
      units: products.filter((p) => p.categoryId === c.id).reduce((s, p) => s + p.qty, 0),
    }));
    return { totalUnits, value, stockIn, stockOut, low, perCategory };
  }, [products, categories, history]);

  const maxUnits = Math.max(1, ...stats.perCategory.map((c) => c.units));
  const maxMove = Math.max(1, stats.stockIn, stats.stockOut);
  const recent = history.slice(0, 5);

  return (
    <>
      <h2>Dashboard</h2>

      <div className="grid">
        <StatCard label="Total products" value={products.length} />
        <StatCard label="Total categories" value={categories.length} />
        <StatCard label="Total inventory (units)" value={stats.totalUnits} />
        <StatCard label="Inventory value" value={money(stats.value)} />
        <StatCard label="Low-stock products" value={stats.low.length} warn={stats.low.length > 0} />
      </div>

      <div className="two">
        <div className="card">
          <h3>Units by category</h3>
          {stats.perCategory.length === 0 ? (
            <p className="empty">No categories yet.</p>
          ) : (
            <div className="bars">
              {stats.perCategory.map((c) => (
                <div className="bar-row" key={c.name}>
                  <span>{c.name}</span>
                  <div className="bar-track"><div className="bar-fill" style={{ width: `${(c.units / maxUnits) * 100}%` }} /></div>
                  <b>{c.units}</b>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3>Stock in vs stock out</h3>
          <div className="bars">
            <div className="bar-row">
              <span>Stock in</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(stats.stockIn / maxMove) * 100}%` }} /></div>
              <b>{stats.stockIn}</b>
            </div>
            <div className="bar-row">
              <span>Stock out</span>
              <div className="bar-track"><div className="bar-fill out" style={{ width: `${(stats.stockOut / maxMove) * 100}%` }} /></div>
              <b>{stats.stockOut}</b>
            </div>
          </div>
          <p className="preview">Net movement: {stats.stockIn - stats.stockOut} units</p>
        </div>
      </div>

      <div className="two">
        <div className="card">
          <h3>Needs restocking</h3>
          {stats.low.length === 0 ? (
            <p className="empty">Every product is at or above its minimum.</p>
          ) : (
            <table>
              <thead><tr><th>Product</th><th>Qty</th><th>Min</th></tr></thead>
              <tbody>
                {stats.low.slice(0, 5).map((p) => (
                  <tr key={p.id}><td>{p.name}</td><td className="low">{p.qty}</td><td>{p.min}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          {stats.low.length > 0 && (
            <button className="btn ghost sm" style={{ marginTop: 10 }} onClick={() => onNavigate("low")}>See all low stock</button>
          )}
        </div>

        <div className="card">
          <h3>Recent transactions</h3>
          {recent.length === 0 ? (
            <p className="empty">No stock movement yet. Record one under Stock in / out.</p>
          ) : (
            <table>
              <thead><tr><th>Product</th><th>Type</th><th>Qty</th><th>Date</th></tr></thead>
              <tbody>
                {recent.map((h) => (
                  <tr key={h.id}>
                    <td>{h.product}</td>
                    <td className={h.type === "IN" ? "in" : "low"}>{h.type}</td>
                    <td>{h.qty}</td>
                    <td>{fmtDate(h.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
