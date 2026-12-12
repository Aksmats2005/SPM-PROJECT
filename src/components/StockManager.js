import { useState } from "react";
import { fmtDate } from "../utils.js";

const EMPTY = { productId: "", type: "IN", qty: "", note: "" };

export default function StockManager({ products, history, onRecord, notify }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const product = products.find((p) => p.id === Number(form.productId));
  const qty = parseInt(form.qty, 10);
  const preview =
    product && qty > 0 ? (form.type === "IN" ? product.qty + qty : product.qty - qty) : null;

  const change = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!product) errs.productId = "Choose a product.";
    if (!qty || qty <= 0) errs.qty = "Enter a quantity greater than zero.";
    else if (product && form.type === "OUT" && qty > product.qty)
      errs.qty = `Only ${product.qty} in stock. Stock cannot go negative.`;
    setErrors(errs);
    if (Object.keys(errs).length) return;

    onRecord({ productId: product.id, type: form.type, qty, note: form.note.trim() });
    notify(
      `${form.type === "IN" ? "Stock in" : "Stock out"} recorded: ${qty} × ${product.name}. New quantity ${preview}.`,
      true
    );
    setForm({ ...EMPTY, type: form.type });
  };

  return (
    <>
      <h2>Stock in / out</h2>

      <div className="card">
        <form className="form" onSubmit={submit} noValidate>
          <div className={"field" + (errors.productId ? " bad" : "")}>
            <label htmlFor="s-prod">Product</label>
            <select id="s-prod" value={form.productId} onChange={change("productId")}>
              <option value="">Select</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.qty} in stock)</option>)}
            </select>
            {errors.productId && <small>{errors.productId}</small>}
          </div>

          <div className="field">
            <label htmlFor="s-type">Type</label>
            <select id="s-type" value={form.type} onChange={change("type")}>
              <option value="IN">Stock in</option>
              <option value="OUT">Stock out</option>
            </select>
          </div>

          <div className={"field" + (errors.qty ? " bad" : "")}>
            <label htmlFor="s-qty">Quantity</label>
            <input id="s-qty" type="number" min="1" value={form.qty} onChange={change("qty")} />
            {errors.qty && <small>{errors.qty}</small>}
          </div>

          <div className="field">
            <label htmlFor="s-note">Note (optional)</label>
            <input id="s-note" value={form.note} onChange={change("note")} placeholder="Order number, supplier..." />
          </div>

          <button className="btn" style={{ marginTop: 18 }}>Record stock</button>
        </form>

        {product && (
          <p className="preview">
            {product.name}: {product.qty} now{preview !== null && <> → <b className={preview < product.min ? "low" : ""}>{preview}</b> after this entry</>}
            {preview !== null && preview < product.min && " (below minimum stock)"}
          </p>
        )}
      </div>

      <div className="card">
        <h3>Latest entries</h3>
        {history.length === 0 ? (
          <p className="empty">Nothing recorded yet.</p>
        ) : (
          <table>
            <thead><tr><th>Product</th><th>Type</th><th>Qty</th><th>Note</th><th>Date</th></tr></thead>
            <tbody>
              {history.slice(0, 5).map((h) => (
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
