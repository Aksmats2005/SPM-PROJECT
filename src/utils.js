let counter = 1000;
export const uid = () => ++counter;

export const isLow = (p) => p.qty < p.min;

export const fmtDate = (iso) => new Date(iso).toLocaleString();

export const money = (v) =>
  Number(v || 0).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

/* Download an array of rows (first row = headers) as a CSV file */
export function downloadCSV(filename, rows) {
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* Simple comparator factory used by the sortable tables */
export const sortBy = (key, dir) => (a, b) => {
  const x = a[key], y = b[key];
  const r = typeof x === "number" ? x - y : String(x).localeCompare(String(y));
  return dir === "asc" ? r : -r;
};
