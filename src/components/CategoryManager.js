import { useMemo, useState } from "react";
import ConfirmDialog from "./ConfirmDialog.js";

export default function CategoryManager({ categories, products, onAdd, onUpdate, onDelete, onViewProducts, notify }) {
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [dir, setDir] = useState("asc");
  const [toDelete, setToDelete] = useState(null);

  const countFor = (id) => products.filter((p) => p.categoryId === id).length;

  const visible = useMemo(() => {
    const list = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
    return list.sort((a, b) => (dir === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  }, [categories, search, dir]);

  const reset = () => { setName(""); setEditingId(null); setError(""); };

  const submit = (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return setError("Enter a category name.");
    if (clean.length > 50) return setError("Use 50 characters or fewer.");
    if (categories.some((c) => c.name.toLowerCase() === clean.toLowerCase() && c.id !== editingId))
      return setError("That category already exists.");

    if (editingId) { onUpdate(editingId, clean); notify("Category updated.", true); }
    else { onAdd(clean); notify("Category added.", true); }
    reset();
  };

  const startEdit = (c) => { setEditingId(c.id); setName(c.name); setError(""); };

  const askDelete = (c) => {
    const n = countFor(c.id);
    if (n > 0) return notify(`"${c.name}" still has ${n} product(s). Move or delete them first.`);
    setToDelete(c);
  };

  const confirmDelete = () => {
    onDelete(toDelete.id);
    notify(`Category "${toDelete.name}" deleted.`, true);
    setToDelete(null);
  };

  return (
    <>
      <h2>Categories</h2>

      <div className="card">
        <h3>{editingId ? "Edit category" : "Add category"}</h3>
        <form className="form" onSubmit={submit} noValidate>
          <div className={"field" + (error ? " bad" : "")}>
            <label htmlFor="cat-name">Category name</label>
            <input id="cat-name" value={name} onChange={(e) => setName(e.target.value)} />
            {error && <small>{error}</small>}
          </div>
          <button className="btn" style={{ marginTop: 18 }}>{editingId ? "Save category" : "Add category"}</button>
          {editingId && <button type="button" className="btn ghost" style={{ marginTop: 18 }} onClick={reset}>Cancel</button>}
        </form>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="field">
            <label htmlFor="cat-search">Search categories</label>
            <input id="cat-search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <span className="spacer" />
          <span className="preview">{visible.length} of {categories.length} shown</span>
        </div>

        <table>
          <thead>
            <tr>
              <th className="sort" onClick={() => setDir(dir === "asc" ? "desc" : "asc")}>
                Name {dir === "asc" ? "▲" : "▼"}
              </th>
              <th>Products</th>
              <th>Units</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{countFor(c.id)}</td>
                <td>{products.filter((p) => p.categoryId === c.id).reduce((s, p) => s + p.qty, 0)}</td>
                <td>
                  <button className="btn ghost sm" onClick={() => onViewProducts(c.id)}>View products</button>
                  <button className="btn ghost sm" onClick={() => startEdit(c)}>Edit</button>
                  <button className="btn danger sm" onClick={() => askDelete(c)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && <p className="empty">No categories match. Add one above.</p>}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete category?"
        message={toDelete ? `"${toDelete.name}" will be removed. This cannot be undone.` : ""}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
