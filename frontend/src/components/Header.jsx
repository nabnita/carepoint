import { HeartPulse } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm shadow-teal-600/30">
          <HeartPulse size={22} strokeWidth={2.2} />
        </div>
        <div className="leading-tight">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            CarePoint
          </h1>
          <p className="text-xs text-slate-500">Patient Admission Management</p>
        </div>
        <div className="ml-auto hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          System online
        </div>
      </div>
    </header>
  );
}
