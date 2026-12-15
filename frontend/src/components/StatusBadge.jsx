export default function StatusBadge({ status }) {
  const admitted = status === "ADMITTED";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border px-2 py-0.5 text-[11.5px] font-semibold ${
        admitted
          ? "border-harbour/20 bg-harbour-tint text-harbour"
          : "border-line bg-surface text-muted"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          admitted ? "bg-harbour" : "bg-muted/60"
        }`}
        aria-hidden="true"
      />
      {admitted ? "Admitted" : "Discharged"}
    </span>
  );
}
