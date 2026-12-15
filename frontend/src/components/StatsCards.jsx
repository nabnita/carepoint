import { BedDouble, CheckCircle2, Users } from "lucide-react";

function Card({ label, value, icon: Icon, tint, loading }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tint}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-slate-500">
          {label}
        </p>
        {loading ? (
          <div className="mt-1.5 h-7 w-12 animate-pulse rounded bg-slate-200" />
        ) : (
          <p className="text-2xl font-bold leading-tight text-slate-900">{value}</p>
        )}
      </div>
    </div>
  );
}

export default function StatsCards({ stats, loading }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
      <Card
        label="Total patients"
        value={stats.total}
        icon={Users}
        tint="bg-slate-100 text-slate-600"
        loading={loading}
      />
      <Card
        label="Currently admitted"
        value={stats.admitted}
        icon={BedDouble}
        tint="bg-emerald-50 text-emerald-600"
        loading={loading}
      />
      <Card
        label="Discharged"
        value={stats.discharged}
        icon={CheckCircle2}
        tint="bg-sky-50 text-sky-600"
        loading={loading}
      />
    </div>
  );
}
