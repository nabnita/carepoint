function Metric({ label, value, loading, dotClass, className = "" }) {
  return (
    <div className={className}>
      <p className="flex min-h-[2.75em] items-start gap-1.5 text-[11.5px] font-medium leading-snug text-muted sm:min-h-0 sm:text-[12.5px]">
        <span
          className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`}
          aria-hidden="true"
        />
        <span>{label}</span>
      </p>
      {loading ? (
        <div className="mt-1.5 h-9 w-12 animate-pulse rounded-[6px] bg-surface sm:h-11 sm:w-16" />
      ) : (
        <p className="mt-1.5 font-display text-[34px] leading-none tracking-[-0.02em] text-ink tabular-nums sm:text-[46px]">
          {value}
        </p>
      )}
    </div>
  );
}

export default function StatsCards({ stats, loading }) {
  return (
    <section
      className="grid grid-cols-3 border-y border-line"
      aria-label="Patient summary"
    >
      <Metric
        label="Total patients"
        value={stats.total}
        loading={loading}
        dotClass="bg-ink/25"
        className="py-5 pr-3 sm:py-6 sm:pr-8"
      />
      <Metric
        label="Currently admitted"
        value={stats.admitted}
        loading={loading}
        dotClass="bg-harbour"
        className="border-l border-line px-3 py-5 sm:px-8 sm:py-6"
      />
      <Metric
        label="Discharged"
        value={stats.discharged}
        loading={loading}
        dotClass="bg-muted/50"
        className="border-l border-line pl-3 py-5 sm:pl-8 sm:py-6"
      />
    </section>
  );
}
