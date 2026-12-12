import { useCallback, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar.js";
import Notice from "./components/Notice.js";
import Dashboard from "./components/Dashboard.js";
import CategoryManager from "./components/CategoryManager.js";
import ProductManager from "./components/ProductManager.js";
import StockManager from "./components/StockManager.js";
import StockHistory from "./components/StockHistory.js";
import LowStock from "./components/LowStock.js";
import { isLow } from "./utils.js";
import api from "./api.js";

/* Turn a Django/DRF error response into a readable message */
const errText = (err) => {
  const d = err.response?.data;
  if (!d) return "Cannot reach the server. Is Django running on port 8000?";
  if (typeof d.detail === "string") return d.detail;
  if (typeof d === "object")
    return Object.entries(d).map(([k, v]) => `${k}: ${[].concat(v).join(" ")}`).join(" ");
  return "Something went wrong.";
};

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [notice, setNotice] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [loading, setLoading] = useState(true);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);

  const notify = useCallback((text, ok = false) => setNotice({ text, ok }), []);
  const closeNotice = useCallback(() => setNotice(null), []);
  const fail = useCallback((err) => notify(errText(err)), [notify]);

  // Load everything from Django once on start
  useEffect(() => {
    Promise.all([api.get("/categories/"), api.get("/products/"), api.get("/history/")])
      .then(([c, p, h]) => {
        setCategories(c.data);
        setProducts(p.data);
        setHistory(h.data);
      })
      .catch(fail)
      .finally(() => setLoading(false));
  }, [fail]);

  const go = (t) => { setTab(t); setNotice(null); if (t !== "products") setCategoryFilter(null); };

  // ---- categories ----
  const addCategory = (name) =>
    api.post("/categories/", { name }).then((r) => setCategories((c) => [...c, r.data])).catch(fail);
  const updateCategory = (id, name) =>
    api.patch(`/categories/${id}/`, { name })
      .then((r) => setCategories((c) => c.map((x) => (x.id === id ? r.data : x)))).catch(fail);
  const deleteCategory = (id) =>
    api.delete(`/categories/${id}/`).then(() => setCategories((c) => c.filter((x) => x.id !== id))).catch(fail);
  const viewCategoryProducts = (id) => { setCategoryFilter(id); setTab("products"); setNotice(null); };

  // ---- products ----
  const addProduct = (rec) =>
    api.post("/products/", rec).then((r) => setProducts((p) => [...p, r.data])).catch(fail);
  const updateProduct = (id, rec) =>
    api.patch(`/products/${id}/`, rec)
      .then((r) => setProducts((p) => p.map((x) => (x.id === id ? r.data : x)))).catch(fail);
  const deleteProduct = (id) =>
    api.delete(`/products/${id}/`).then(() => setProducts((p) => p.filter((x) => x.id !== id))).catch(fail);

  // ---- stock ----
  const recordStock = ({ productId, type, qty, note = "" }) =>
    api.post("/stock/", { productId, type, qty, note })
      .then((r) => {
        setProducts((p) => p.map((x) => (x.id === productId ? r.data.product : x)));
        setHistory((h) => [r.data.entry, ...h]);
      })
      .catch(fail);
  const restock = (productId, qty) =>
    recordStock({ productId, type: "IN", qty, note: "Restock from low-stock list" });

  const screens = {
    dashboard: <Dashboard products={products} categories={categories} history={history} onNavigate={go} />,
    categories: (
      <CategoryManager
        categories={categories} products={products}
        onAdd={addCategory} onUpdate={updateCategory} onDelete={deleteCategory}
        onViewProducts={viewCategoryProducts} notify={notify}
      />
    ),
    products: (
      <ProductManager
        products={products} categories={categories} initialCategory={categoryFilter}
        onAdd={addProduct} onUpdate={updateProduct} onDelete={deleteProduct} notify={notify}
      />
    ),
    stock: <StockManager products={products} history={history} onRecord={recordStock} notify={notify} />,
    history: <StockHistory history={history} products={products} />,
    low: <LowStock products={products} categories={categories} onRestock={restock} notify={notify} />,
  };

  return (
    <div className="layout">
      <Sidebar active={tab} onChange={go} lowCount={products.filter(isLow).length} />
      <main className="content">
        <Notice notice={notice} onClose={closeNotice} />
        {loading ? <p className="empty">Loading…</p> : screens[tab]}
      </main>
    </div>
  );
}
