import { useCallback, useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import Header from "./components/Header";
import StatsCards from "./components/StatsCards";
import FilterBar from "./components/FilterBar";
import PatientTable from "./components/PatientTable";
import PatientFormModal from "./components/PatientFormModal";
import ConfirmDialog from "./components/ConfirmDialog";
import Toast from "./components/Toast";
import { usePatients } from "./hooks/usePatients";
import {
  createPatient,
  deletePatient,
  dischargePatient,
  getMetadata,
  getStats,
  updatePatient,
} from "./services/api";

const EMPTY_METADATA = {
  genders: [],
  wards: [],
  departments: [],
  doctors: [],
  statuses: ["ADMITTED", "DISCHARGED"],
};

const EMPTY_STATS = { total: 0, admitted: 0, discharged: 0 };
const EMPTY_FILTERS = { search: "", ward: "", department: "", doctor: "" };

export default function App() {
  const [metadata, setMetadata] = useState(EMPTY_METADATA);
  const [metadataError, setMetadataError] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const [refreshKey, setRefreshKey] = useState(0);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [statsLoading, setStatsLoading] = useState(true);

  const [modal, setModal] = useState({ open: false, mode: "create", patient: null });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const [dischargeTarget, setDischargeTarget] = useState(null);
  const [dischargeSubmitting, setDischargeSubmitting] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const { items: patients, total, loading, error, refetch } = usePatients(
    filters,
    refreshKey,
  );

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  }, []);

  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  // Load selectable options once.
  useEffect(() => {
    let active = true;
    getMetadata()
      .then((data) => active && setMetadata({ ...EMPTY_METADATA, ...data }))
      .catch((err) => active && setMetadataError(err.message));
    return () => {
      active = false;
    };
  }, []);

  // Keep dashboard summary cards in sync.
  useEffect(() => {
    let active = true;
    setStatsLoading(true);
    getStats()
      .then((data) => active && setStats(data))
      .catch(() => {})
      .finally(() => active && setStatsLoading(false));
    return () => {
      active = false;
    };
  }, [refreshKey]);

  // Debounce the search box into the active filter set.
  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === trimmed ? prev : { ...prev, search: trimmed },
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const hasActiveFilters = Boolean(
    filters.search || filters.ward || filters.department || filters.doctor,
  );

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleResetFilters() {
    setSearchInput("");
    setFilters(EMPTY_FILTERS);
  }

  function openAddModal() {
    setFormServerError(null);
    setModal({ open: true, mode: "create", patient: null });
  }

  function openEditModal(patient) {
    setFormServerError(null);
    setModal({ open: true, mode: "edit", patient });
  }

  function closeModal() {
    if (formSubmitting) return;
    setModal((prev) => ({ ...prev, open: false }));
  }

  async function handleFormSubmit(payload) {
    setFormSubmitting(true);
    setFormServerError(null);
    try {
      if (modal.mode === "edit") {
        await updatePatient(modal.patient.id, payload);
        showToast("success", `${payload.name}'s record was updated.`);
      } else {
        await createPatient(payload);
        showToast("success", `${payload.name} was admitted successfully.`);
      }
      setModal((prev) => ({ ...prev, open: false }));
      reload();
    } catch (err) {
      setFormServerError(err.message);
    } finally {
      setFormSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    try {
      await deletePatient(deleteTarget.id);
      showToast("success", `${deleteTarget.name} was deleted.`);
      setDeleteTarget(null);
      reload();
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setDeleteSubmitting(false);
    }
  }

  async function handleDischargeConfirm() {
    if (!dischargeTarget) return;
    setDischargeSubmitting(true);
    try {
      await dischargePatient(dischargeTarget.id);
      showToast("success", `${dischargeTarget.name} has been discharged.`);
      setDischargeTarget(null);
      reload();
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setDischargeSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Header />

      <main className="mx-auto max-w-[1240px] px-4 pb-10 pt-7 animate-rise sm:px-6 sm:pt-10 lg:px-8">
        <section className="mb-7 flex flex-col gap-5 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-[36px] leading-[1.05] tracking-[-0.015em] text-ink sm:text-[44px]">
              Patient <em className="italic text-harbour">dashboard</em>
            </h2>
            <p className="mt-2 max-w-md text-[14px] leading-relaxed text-muted">
              Admit patients, track status and manage ward records.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] bg-harbour px-5 text-[13px] font-semibold text-panel transition-all duration-200 hover:-translate-y-px hover:bg-harbour-dark active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/35 focus-visible:ring-offset-2 focus-visible:ring-offset-paper sm:w-auto"
          >
            <Plus size={17} strokeWidth={2.2} aria-hidden="true" />
            Add patient
          </button>
        </section>

        <div className="space-y-5 sm:space-y-6">
          <StatsCards stats={stats} loading={statsLoading} />

          <FilterBar
            searchInput={searchInput}
            onSearchChange={setSearchInput}
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
            metadata={metadata}
            hasActiveFilters={hasActiveFilters}
          />

          {metadataError && (
            <div className="rounded-[12px] border border-rust/20 bg-rust/[0.05] px-4 py-3 text-[13px] text-rust">
              Some dropdown options could not be loaded. Please refresh the page.
            </div>
          )}

          <PatientTable
            patients={patients}
            total={total}
            loading={loading}
            error={error}
            onRetry={refetch}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
            onDischarge={setDischargeTarget}
            onAdd={openAddModal}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleResetFilters}
            dischargingId={dischargeSubmitting ? dischargeTarget?.id : null}
          />
        </div>
      </main>

      <footer className="mx-auto flex max-w-[1240px] flex-col gap-1 border-t border-line px-4 py-6 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <span>CarePoint · Patient admission management</span>
        <span>Admission desk</span>
      </footer>

      <PatientFormModal
        open={modal.open}
        mode={modal.mode}
        patient={modal.patient}
        metadata={metadata}
        submitting={formSubmitting}
        serverError={formServerError}
        onClose={closeModal}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete patient record?"
        message={
          deleteTarget
            ? `This will permanently remove ${deleteTarget.name}'s record from CarePoint. This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete patient"
        danger
        loading={deleteSubmitting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => !deleteSubmitting && setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(dischargeTarget)}
        title="Mark patient as discharged?"
        message={
          dischargeTarget
            ? `${dischargeTarget.name} will be marked as discharged. The record will remain in the system with its history.`
            : ""
        }
        confirmLabel="Confirm discharge"
        loading={dischargeSubmitting}
        onConfirm={handleDischargeConfirm}
        onCancel={() => !dischargeSubmitting && setDischargeTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
