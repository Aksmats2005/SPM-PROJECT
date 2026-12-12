import { useMemo, useState } from "react";
import { downloadCSV, fmtDate } from "../utils.js";

export default function StockHistory({ history, products }) {
  const [productId, setProductId] = useState("");
  const [type, setType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [newestFirst, setNewestFirst] = useState(true);

  const rows = useMemo(() => {
    const start = from ? new Date(from + "T00:00:00").getTime() : -Infinity;
    const end = to ? new Date(to + "T23:59:59").getTime() : Infinity;
    return history
      .filter((h) => !productId || h.productId === Number(productId))
      .filter((h) => !type || h.type === type)
      .filter((h) => {
        const t = new Date(h.date).getTime();
        return t >= start && t <= end;
      })
      .sort((a, b) => (newestFirst ? 1 : -1) * (new Date(b.date) - new Date(a.date)));
  }, [history, productId, type, from, to, newestFirst]);

  const totalIn = rows.filter((h) => h.type === "IN").reduce((s, h) => s + h.qty, 0);
  const totalOut = rows.filter((h) => h.type === "OUT").reduce((s, h) => s + h.qty, 0);

  const clear = () => { setProductId(""); setType(""); setFrom(""); setTo(""); };
  const hasFilter = productId || type || from || to;

  const exportCSV = () =>
    downloadCSV("stock-history.csv", [
      ["Product", "Type", "Quantity", "Note", "Date/time"],
      ...rows.map((h) => [h.product, h.type, h.qty, h.note, fmtDate(h.date)]),
    ]);

  return (
    <>
      <h2>Stock history</h2>

      <div className="card">
        <div className="toolbar">
          <div className="field">
            <label htmlFor="h-prod">Product</label>
            <select id="h-prod" value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">All products</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="h-type">Type</label>
            <select id="h-type" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">In and out</option>
              <option value="IN">Stock in</option>
              <option value="OUT">Stock out</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="h-from">From</label>
            <input id="h-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="h-to">To</label>
            <input id="h-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          {hasFilter && <button className="btn ghost" onClick={clear}>Clear filters</button>}
          <span className="spacer" />
          <button className="btn ghost" onClick={exportCSV} disabled={rows.length === 0}>Export CSV</button>
        </div>

        <p className="preview" style={{ margin: "0 0 10px" }}>
          {rows.length} transaction(s) · in <b className="in">{totalIn}</b> · out <b className="low">{totalOut}</b>
        </p>

        {rows.length === 0 ? (
          <p className="empty">No transactions match these filters.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Product</th><th>Type</th><th>Quantity</th><th>Note</th>
                <th className="sort" onClick={() => setNewestFirst(!newestFirst)}>Date / time {newestFirst ? "▼" : "▲"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((h) => (
                <tr key={h.id}>
                  <td>{h.product}</td>
                  <td className={h.type === "IN" ? "in" : "low"}>{h.type === "IN" ? "Stock in" : "Stock out"}</td>
                  <td>{h.qty}</td>
                  <td>{h.note || "-"}</td>
                  <td>{fmtDate(h.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
