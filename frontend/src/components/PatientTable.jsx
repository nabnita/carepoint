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
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:cursor-not-allowed disabled:opacity-50";

function RowActions({ patient, onEdit, onDelete, onDischarge, discharging }) {
  const admitted = patient.status === "ADMITTED";
  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        title="Edit patient"
        aria-label={`Edit ${patient.name}`}
        onClick={() => onEdit(patient)}
        className={iconBtn}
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
          className={`${iconBtn} hover:text-emerald-600`}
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
        className={`${iconBtn} hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600`}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200" />
          <div className="h-4 flex-1 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ hasActiveFilters, onAdd, onClearFilters }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        {hasActiveFilters ? <SearchX size={26} /> : <UserRound size={26} />}
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-800">
        {hasActiveFilters ? "No matching patients" : "No patients yet"}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {hasActiveFilters
          ? "Try adjusting your search or filters to find the patient you're looking for."
          : "Get started by admitting your first patient to CarePoint."}
      </p>
      {hasActiveFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 text-sm font-semibold text-teal-700 hover:text-teal-800"
        >
          Clear all filters
        </button>
      ) : (
        <button
          type="button"
          onClick={onAdd}
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <Plus size={16} />
          Add Patient
        </button>
      )}
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
        <AlertCircle size={26} />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-800">
        Could not load patients
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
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
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">{patient.name}</p>
          <p className="mt-0.5 text-xs text-slate-400">
            ID {String(patient.id).slice(0, 8)}
          </p>
        </div>
        <StatusBadge status={patient.status} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        {details.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[11px] uppercase tracking-wide text-slate-400">
              {label}
            </dt>
            <dd className="truncate text-slate-700">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 border-t border-slate-100 pt-3">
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
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">Patient records</h2>
          {!loading && !error && (
            <p className="text-xs text-slate-500">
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
            <table className="w-full min-w-[840px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-2.5 font-semibold">Patient</th>
                  <th className="px-3 py-2.5 font-semibold">Age</th>
                  <th className="px-3 py-2.5 font-semibold">Gender</th>
                  <th className="px-3 py-2.5 font-semibold">Ward</th>
                  <th className="px-3 py-2.5 font-semibold">Department</th>
                  <th className="px-3 py-2.5 font-semibold">Doctor</th>
                  <th className="px-3 py-2.5 font-semibold">Admitted</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((patient) => (
                  <tr key={patient.id} className="transition hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{patient.name}</div>
                      <div className="text-xs text-slate-400">
                        ID {String(patient.id).slice(0, 8)}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-700">{patient.age}</td>
                    <td className="px-3 py-3 text-slate-700">{patient.gender}</td>
                    <td className="px-3 py-3">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {patient.ward}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-slate-700">{patient.department}</td>
                    <td className="px-3 py-3 text-slate-700">{patient.doctor}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                      {formatDate(patient.admission_date)}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={patient.status} />
                    </td>
                    <td className="px-4 py-3">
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
