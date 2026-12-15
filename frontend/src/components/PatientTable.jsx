import {
  AlertCircle,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  SearchX,
  Trash2,
  UserRound,
} from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDate } from "../utils/format";

const iconBtn =
  "inline-flex h-11 w-11 items-center justify-center rounded-[9px] border border-line/80 bg-transparent text-muted transition-all duration-200 active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/30 disabled:cursor-not-allowed disabled:opacity-45 md:h-9 md:w-9";

function RowActions({ patient, onEdit, onDelete, onDischarge, discharging }) {
  const admitted = patient.status === "ADMITTED";
  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        title="Edit patient"
        aria-label={`Edit ${patient.name}`}
        onClick={() => onEdit(patient)}
        className={`${iconBtn} hover:border-ink/25 hover:bg-surface/60 hover:text-ink`}
      >
        <Pencil size={15} />
      </button>
      {admitted && (
        <button
          type="button"
          title="Mark as discharged"
          aria-label={`Discharge ${patient.name}`}
          onClick={() => onDischarge(patient)}
          disabled={discharging}
          className={`${iconBtn} hover:border-harbour/30 hover:bg-harbour-tint hover:text-harbour`}
        >
          {discharging ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <LogOut size={15} />
          )}
        </button>
      )}
      <button
        type="button"
        title="Delete patient"
        aria-label={`Delete ${patient.name}`}
        onClick={() => onDelete(patient)}
        className={`${iconBtn} hover:border-rust/25 hover:bg-rust/[0.05] hover:text-rust`}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="divide-y divide-line-soft" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3 w-32 animate-pulse rounded-[3px] bg-surface sm:w-40" />
            <div className="h-2.5 w-20 animate-pulse rounded-[3px] bg-surface/75" />
          </div>
          <div className="h-3 w-14 animate-pulse rounded-[3px] bg-surface" />
          <div className="hidden h-3 w-24 animate-pulse rounded-[3px] bg-surface sm:block" />
          <div className="hidden h-3 w-20 animate-pulse rounded-[3px] bg-surface md:block" />
          <div className="h-6 w-20 animate-pulse rounded-[6px] bg-surface" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ hasActiveFilters, onAdd, onClearFilters }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center sm:py-20">
      <div className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-line bg-surface/60 text-muted">
        {hasActiveFilters ? <SearchX size={22} /> : <UserRound size={22} />}
      </div>
      <h3 className="mt-4 font-display text-[26px] leading-tight tracking-[-0.01em] text-ink">
        {hasActiveFilters ? "No matching patients" : "No patients yet"}
      </h3>
      <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
        {hasActiveFilters
          ? "Try adjusting your search or filters to find the patient you're looking for."
          : "Get started by admitting your first patient to CarePoint."}
      </p>
      {hasActiveFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 inline-flex h-11 items-center justify-center rounded-[10px] border border-line bg-transparent px-4 text-[13px] font-medium text-ink transition-colors hover:bg-surface/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/30"
        >
          Clear all filters
        </button>
      ) : (
        <button
          type="button"
          onClick={onAdd}
          className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-harbour px-5 text-[13px] font-semibold text-panel transition-all duration-200 hover:-translate-y-px hover:bg-harbour-dark active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/35"
        >
          <Plus size={16} aria-hidden="true" />
          Add patient
        </button>
      )}
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center sm:py-20">
      <div className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-rust/20 bg-rust/[0.05] text-rust">
        <AlertCircle size={22} />
      </div>
      <h3 className="mt-4 font-display text-[26px] leading-tight tracking-[-0.01em] text-ink">
        Could not load patients
      </h3>
      <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex h-11 items-center justify-center rounded-[10px] border border-line bg-transparent px-4 text-[13px] font-medium text-ink transition-colors hover:bg-surface/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/30"
      >
        Try again
      </button>
    </div>
  );
}

function MobileCard({ patient, ...actions }) {
  const details = [
    ["Age", `${patient.age} yrs`],
    ["Gender", patient.gender],
    ["Ward", patient.ward],
    ["Department", patient.department],
    ["Doctor", patient.doctor],
    ["Admitted", formatDate(patient.admission_date)],
  ];
  return (
    <div className="rounded-[12px] border border-line bg-paper/45 p-4 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-medium text-ink">
            {patient.name}
          </p>
          <p className="mt-1 text-[11.5px] tabular-nums text-muted">
            ID {String(patient.id).slice(0, 8)}
          </p>
        </div>
        <StatusBadge status={patient.status} />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-[13.5px]">
        {details.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted">
              {label}
            </dt>
            <dd className="mt-0.5 truncate text-ink/85">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 border-t border-line-soft pt-3">
        <RowActions patient={patient} {...actions} />
      </div>
    </div>
  );
}

export default function PatientTable({
  patients,
  total,
  loading,
  error,
  onRetry,
  onEdit,
  onDelete,
  onDischarge,
  onAdd,
  hasActiveFilters,
  onClearFilters,
  dischargingId,
}) {
  const showEmpty = !loading && !error && patients.length === 0;

  return (
    <section className="overflow-hidden rounded-[16px] border border-line bg-panel">
      <div className="flex items-end justify-between gap-4 border-b border-line px-4 py-4 sm:px-6 sm:py-5">
        <div>
          <h2 className="font-display text-[25px] leading-none tracking-[-0.01em] text-ink">
            Patient records
          </h2>
          {!loading && !error && (
            <p className="mt-1.5 text-[12.5px] text-muted">
              {total} {total === 1 ? "patient" : "patients"}
              {hasActiveFilters ? " matching your filters" : " in total"}
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : showEmpty ? (
        <EmptyState
          hasActiveFilters={hasActiveFilters}
          onAdd={onAdd}
          onClearFilters={onClearFilters}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[860px] border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-line-soft text-[10.5px] uppercase tracking-[0.09em] text-muted">
                  <th className="py-3 pl-6 pr-3 font-semibold">Patient</th>
                  <th className="px-3 py-3 font-semibold">Age</th>
                  <th className="px-3 py-3 font-semibold">Gender</th>
                  <th className="px-3 py-3 font-semibold">Ward</th>
                  <th className="px-3 py-3 font-semibold">Department</th>
                  <th className="px-3 py-3 font-semibold">Doctor</th>
                  <th className="px-3 py-3 font-semibold">Admitted</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="py-3 pl-3 pr-6 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="border-b border-line-soft transition-colors last:border-b-0 hover:bg-surface/25"
                  >
                    <td className="py-4 pl-6 pr-3">
                      <div className="font-medium text-ink">
                        {patient.name}
                      </div>
                      <div className="mt-0.5 text-[11.5px] tabular-nums text-muted">
                        ID {String(patient.id).slice(0, 8)}
                      </div>
                    </td>
                    <td className="px-3 py-4 tabular-nums text-ink/80">
                      {patient.age}
                    </td>
                    <td className="px-3 py-4 text-ink/80">{patient.gender}</td>
                    <td className="px-3 py-4">
                      <span className="inline-flex items-center rounded-[6px] bg-surface/70 px-2 py-0.5 text-[12px] font-medium text-ink/80">
                        {patient.ward}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-ink/80">
                      {patient.department}
                    </td>
                    <td className="px-3 py-4 text-ink/80">{patient.doctor}</td>
                    <td className="whitespace-nowrap px-3 py-4 text-[13px] tabular-nums text-muted">
                      {formatDate(patient.admission_date)}
                    </td>
                    <td className="px-3 py-4">
                      <StatusBadge status={patient.status} />
                    </td>
                    <td className="py-4 pl-3 pr-6">
                      <RowActions
                        patient={patient}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onDischarge={onDischarge}
                        discharging={dischargingId === patient.id}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 p-3 md:hidden">
            {patients.map((patient) => (
              <MobileCard
                key={patient.id}
                patient={patient}
                onEdit={onEdit}
                onDelete={onDelete}
                onDischarge={onDischarge}
                discharging={dischargingId === patient.id}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
