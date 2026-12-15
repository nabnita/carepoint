export function formatDate(value) {
  if (!value) return "—";
  // Accept "YYYY-MM-DD" and render as "10 Jan 2026".
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return value;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
