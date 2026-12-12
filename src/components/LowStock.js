import { useMemo, useState } from "react";
import { downloadCSV, isLow } from "../utils.js";

export default function LowStock({ products, categories, onRestock, notify }) {
  const [restockId, setRestockId] = useState(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  const catName = (id) => categories.find((c) => c.id === id)?.name ?? "-";

  // Largest shortfall first. Suggested order brings stock up to twice the minimum.
  const rows = useMemo(
    () =>
      products
        .filter(isLow)
        .map((p) => ({ ...p, shortfall: p.min - p.qty, suggested: p.min * 2 - p.qty }))
        .sort((a, b) => b.shortfall - a.shortfall),
    [products]
  );

  const open = (p) => { setRestockId(p.id); setAmount(String(p.suggested)); setError(""); };
  const close = () => { setRestockId(null); setAmount(""); setError(""); };

  const submit = (p) => {
    const q = parseInt(amount, 10);
    if (!q || q <= 0) return setError("Enter a quantity greater than zero.");
    onRestock(p.id, q);
    notify(`Added ${q} × ${p.name} to stock.`, true);
    close();
  };

  const exportCSV = () =>
    downloadCSV("low-stock.csv", [
      ["Product", "SKU", "Category", "Quantity", "Minimum", "Shortfall", "Suggested order"],
      ...rows.map((p) => [p.name, p.sku, catName(p.categoryId), p.qty, p.min, p.shortfall, p.suggested]),
    ]);

  return (
    <>
      <h2>Low stock</h2>
      <div className="card">
        <div className="toolbar">
          <span className="preview" style={{ margin: 0 }}>
            {rows.length} product(s) below minimum. Suggested order restores stock to twice the minimum.
          </span>
          <span className="spacer" />
          <button className="btn ghost" onClick={exportCSV} disabled={rows.length === 0}>Export CSV</button>
        </div>

        {rows.length === 0 ? (
          <p className="empty">All products are at or above their minimum stock.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Product</th><th>SKU</th><th>Category</th><th>Qty</th><th>Min</th><th>Short by</th><th>Suggested order</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td>{catName(p.categoryId)}</td>
                  <td className="low">{p.qty}</td>
                  <td>{p.min}</td>
                  <td>{p.shortfall}</td>
                  <td>{p.suggested}</td>
                  <td>
                    {restockId === p.id ? (
                      <span>
                        <input
                          type="number" min="1" value={amount} aria-label={`Quantity to add for ${p.name}`}
                          onChange={(e) => setAmount(e.target.value)}
                          style={{ width: 70, padding: 5, marginRight: 4 }}
                        />
                        <button className="btn sm" onClick={() => submit(p)}>Add stock</button>
                        <button className="btn ghost sm" onClick={close}>Cancel</button>
                        {error && <small style={{ color: "var(--warn)", display: "block" }}>{error}</small>}
                      </span>
                    ) : (
                      <button className="btn ghost sm" onClick={() => open(p)}>Restock</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
