export default function StatusBadge({ status }) {
  const admitted = status === "ADMITTED";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        admitted
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
          : "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          admitted ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {admitted ? "Admitted" : "Discharged"}
    </span>
  );
}
