export default function StatCard({ label, value, warn = false }) {
  return (
    <div className={"stat" + (warn ? " warn" : "")}>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}
