import { useEffect, useMemo, useState } from "react";
import ConfirmDialog from "./ConfirmDialog.js";
import { downloadCSV, money, sortBy } from "../utils.js";
const EMPTY = { name: "", sku: "", categoryId: "", price: "", qty: "", min: "" };
const PAGE_SIZE = 8;

function validate(f, products, editingId) {
  const e = {};
  if (!f.name.trim()) e.name = "Enter a product name.";
  if (!f.sku.trim()) e.sku = "Enter a SKU or product ID.";
  else if (products.some((p) => p.sku.toLowerCase() === f.sku.trim().toLowerCase() && p.id !== editingId))
    e.sku = "That SKU is already used.";
  if (!f.categoryId) e.categoryId = "Choose a category.";
  if (f.price === "" || Number(f.price) < 0) e.price = "Enter a price of 0 or more.";
  if (f.qty === "" || !Number.isInteger(Number(f.qty)) || Number(f.qty) < 0) e.qty = "Enter a whole number, 0 or more.";
  if (f.min === "" || !Number.isInteger(Number(f.min)) || Number(f.min) < 0) e.min = "Enter a whole number, 0 or more.";
  return e;
}

function Field({ id, label, error, children }) {
  return (
    <div className={"field" + (error ? " bad" : "")}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <small>{error}</small>}
    </div>
  );
}

export default function ProductManager({ products, categories, initialCategory, onAdd, onUpdate, onDelete, notify }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState(initialCategory ? String(initialCategory) : "");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    setCatFilter(initialCategory ? String(initialCategory) : "");
    setPage(1);
  }, [initialCategory]);

  const catName = (id) => categories.find((c) => c.id === id)?.name ?? "-";
  const change = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => !catFilter || p.categoryId === Number(catFilter))
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      .sort(sortBy(sortKey, sortDir));
  }, [products, search, catFilter, sortKey, sortDir]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };
  const arrow = (key) => (sortKey === key ? (sortDir === "asc" ? " ▲" : " ▼") : "");

  const reset = () => { setForm(EMPTY); setErrors({}); setEditingId(null); };

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form, products, editingId);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const record = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      qty: Number(form.qty),
      min: Number(form.min),
    };
    if (editingId) { onUpdate(editingId, record); notify("Product updated.", true); }
    else { onAdd(record); notify("Product added.", true); }
    reset();
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setErrors({});
    setForm({ name: p.name, sku: p.sku, categoryId: String(p.categoryId), price: p.price, qty: p.qty, min: p.min });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = () => {
    onDelete(toDelete.id);
    notify(`"${toDelete.name}" deleted.`, true);
    setToDelete(null);
  };

  const exportCSV = () =>
    downloadCSV("products.csv", [
      ["Name", "SKU", "Category", "Price", "Quantity", "Minimum stock"],
      ...filtered.map((p) => [p.name, p.sku, catName(p.categoryId), p.price, p.qty, p.min]),
    ]);

  const status = (p) =>
    p.qty === 0 ? <span className="badge out">Out of stock</span>
    : p.qty < p.min ? <span className="badge low">Low</span>
    : <span className="badge">In stock</span>;

  return (
    <>
      <h2>Products</h2>

      <div className="card">
        <h3>{editingId ? "Edit product" : "Add product"}</h3>
        <form className="form" onSubmit={submit} noValidate>
          <Field id="p-name" label="Product name" error={errors.name}>
            <input id="p-name" value={form.name} onChange={change("name")} />
          </Field>
          <Field id="p-sku" label="SKU / product ID" error={errors.sku}>
            <input id="p-sku" value={form.sku} onChange={change("sku")} />
          </Field>
          <Field id="p-cat" label="Category" error={errors.categoryId}>
            <select id="p-cat" value={form.categoryId} onChange={change("categoryId")}>
              <option value="">Select</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field id="p-price" label="Price" error={errors.price}>
            <input id="p-price" type="number" min="0" step="0.01" value={form.price} onChange={change("price")} />
          </Field>
          <Field id="p-qty" label="Quantity" error={errors.qty}>
            <input id="p-qty" type="number" min="0" value={form.qty} onChange={change("qty")} />
          </Field>
          <Field id="p-min" label="Minimum stock" error={errors.min}>
            <input id="p-min" type="number" min="0" value={form.min} onChange={change("min")} />
          </Field>
          <div style={{ marginTop: 18 }}>
            <button className="btn">{editingId ? "Save product" : "Add product"}</button>{" "}
            {editingId && <button type="button" className="btn ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="field">
            <label htmlFor="p-search">Search name or SKU</label>
            <input id="p-search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <div className="field">
            <label htmlFor="p-filter">Category</label>
            <select id="p-filter" value={catFilter} onChange={(e) => { setCatFilter(e.target.value); setPage(1); }}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <span className="spacer" />
          <button className="btn ghost" onClick={exportCSV} disabled={filtered.length === 0}>Export CSV</button>
        </div>

        <table>
          <thead>
            <tr>
              <th className="sort" onClick={() => toggleSort("name")}>Name{arrow("name")}</th>
              <th className="sort" onClick={() => toggleSort("sku")}>SKU{arrow("sku")}</th>
              <th>Category</th>
              <th className="sort" onClick={() => toggleSort("price")}>Price{arrow("price")}</th>
              <th className="sort" onClick={() => toggleSort("qty")}>Qty{arrow("qty")}</th>
              <th>Min</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.sku}</td>
                <td>{catName(p.categoryId)}</td>
                <td>{money(p.price)}</td>
                <td className={p.qty < p.min ? "low" : ""}>{p.qty}</td>
                <td>{p.min}</td>
                <td>{status(p)}</td>
                <td>
                  <button className="btn ghost sm" onClick={() => startEdit(p)}>Edit</button>
                  <button className="btn danger sm" onClick={() => setToDelete(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="empty">No products match. Change the search or add a product.</p>}

        <div className="pager">
          <span>{filtered.length} product(s) · page {current} of {pages}</span>
          <button className="btn ghost sm" disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button>
          <button className="btn ghost sm" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete product?"
        message={toDelete ? `"${toDelete.name}" and its record will be removed. Past transactions stay in the history.` : ""}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );

}