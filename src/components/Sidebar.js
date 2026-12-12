const TABS = [
  ["dashboard", "Dashboard"],
  ["categories", "Categories"],
  ["products", "Products"],
  ["stock", "Stock in / out"],
  ["history", "Stock history"],
  ["low", "Low stock"],
];

export default function Sidebar({ active, onChange, lowCount }) {
  return (
    <nav className="sidebar" aria-label="Main">
      <h1>Inventory Manager</h1>
      <p>Admin view</p>
      {TABS.map(([key, label]) => (
        <button key={key} className={active === key ? "on" : ""} onClick={() => onChange(key)}>
          {label}
          {key === "low" && lowCount > 0 && <span className="pill">{lowCount}</span>}
        </button>
      ))}
    </nav>
  );
}
