import { useEffect } from "react";

/* Message bar that dismisses itself after a few seconds */
export default function Notice({ notice, onClose }) {
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(onClose, 4500);
    return () => clearTimeout(t);
  }, [notice, onClose]);

  if (!notice) return null;
  return (
    <div className={"notice" + (notice.ok ? " ok" : "")} role="status">
      <span>{notice.text}</span>
      <button onClick={onClose} aria-label="Dismiss message">×</button>
    </div>
  );
}
