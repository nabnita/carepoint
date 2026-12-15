import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { todayISO, validatePatient } from "../utils/validation";

const emptyForm = {
  name: "",
  age: "",
  gender: "",
  ward: "",
  department: "",
  doctor: "",
  admission_date: "",
  status: "ADMITTED",
};

function Field({ label, htmlFor, error, className = "", children }) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-[12.5px] font-medium text-ink/80"
      >
        {label} <span className="text-rust">*</span>
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-[11.5px] font-medium text-rust">{error}</p>
      )}
    </div>
  );
}

function inputClass(hasError) {
  return `h-11 w-full rounded-[10px] border bg-panel px-3 text-[14px] text-ink transition-colors placeholder:text-muted/75 focus:outline-none focus:ring-2 ${
    hasError
      ? "border-rust/60 focus:border-rust focus:ring-rust/15"
      : "border-line focus:border-harbour focus:ring-harbour/15"
  }`;
}

export default function PatientFormModal({
  open,
  mode,
  patient,
  metadata,
  submitting,
  serverError,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAttempted(false);
    setErrors({});
    if (mode === "edit" && patient) {
      setForm({
        name: patient.name,
        age: patient.age,
        gender: patient.gender,
        ward: patient.ward,
        department: patient.department,
        doctor: patient.doctor,
        admission_date: patient.admission_date,
        status: patient.status,
      });
    } else {
      setForm({ ...emptyForm, admission_date: todayISO() });
    }
  }, [open, mode, patient]);

  useEffect(() => {
    if (!open) return undefined;
    function handleKey(e) {
      if (e.key === "Escape" && !submitting) onClose();
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, submitting, onClose]);

  if (!open) return null;

  function setField(field, value) {
    const next = { ...form, [field]: value };
    setForm(next);
    if (attempted) setErrors(validatePatient(next));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setAttempted(true);
    const nextErrors = validatePatient(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      name: form.name.trim(),
      age: Number(form.age),
      gender: form.gender,
      ward: form.ward,
      department: form.department,
      doctor: form.doctor,
      admission_date: form.admission_date,
      status: form.status,
    });
  }

  const isEdit = mode === "edit";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] animate-fade-in sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="patient-form-title"
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[20px] border border-line bg-panel shadow-[0_28px_80px_-24px_rgba(29,37,48,0.45)] animate-pop-in sm:rounded-[18px]"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <h2
              id="patient-form-title"
              className="font-display text-[26px] leading-none tracking-[-0.01em] text-ink"
            >
              {isEdit ? "Edit patient" : "New patient admission"}
            </h2>
            <p className="mt-1.5 text-[12.5px] text-muted">
              {isEdit
                ? "Update the patient record and save your changes."
                : "Fill in the details below to admit a new patient."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface/60 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/30 disabled:opacity-50 sm:h-10 sm:w-10"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {serverError && (
              <div className="flex items-start gap-2 rounded-[10px] border border-rust/20 bg-rust/[0.05] px-3 py-2.5 text-[12.5px] text-rust">
                <AlertTriangle
                  size={16}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{serverError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Full name"
                htmlFor="name"
                error={errors.name}
                className="sm:col-span-2"
              >
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className={inputClass(errors.name)}
                  autoComplete="off"
                />
              </Field>

              <Field label="Age" htmlFor="age" error={errors.age}>
                <input
                  id="age"
                  type="number"
                  min="0"
                  max="120"
                  value={form.age}
                  onChange={(e) => setField("age", e.target.value)}
                  placeholder="0–120"
                  className={inputClass(errors.age)}
                />
              </Field>

              <Field label="Gender" htmlFor="gender" error={errors.gender}>
                <select
                  id="gender"
                  value={form.gender}
                  onChange={(e) => setField("gender", e.target.value)}
                  className={inputClass(errors.gender)}
                >
                  <option value="">Select gender</option>
                  {metadata.genders.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Ward" htmlFor="ward" error={errors.ward}>
                <select
                  id="ward"
                  value={form.ward}
                  onChange={(e) => setField("ward", e.target.value)}
                  className={inputClass(errors.ward)}
                >
                  <option value="">Select ward</option>
                  {metadata.wards.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Department"
                htmlFor="department"
                error={errors.department}
              >
                <select
                  id="department"
                  value={form.department}
                  onChange={(e) => setField("department", e.target.value)}
                  className={inputClass(errors.department)}
                >
                  <option value="">Select department</option>
                  {metadata.departments.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Doctor" htmlFor="doctor" error={errors.doctor}>
                <select
                  id="doctor"
                  value={form.doctor}
                  onChange={(e) => setField("doctor", e.target.value)}
                  className={inputClass(errors.doctor)}
                >
                  <option value="">Select doctor</option>
                  {metadata.doctors.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Admission date"
                htmlFor="admission_date"
                error={errors.admission_date}
              >
                <input
                  id="admission_date"
                  type="date"
                  max={todayISO()}
                  value={form.admission_date}
                  onChange={(e) => setField("admission_date", e.target.value)}
                  className={inputClass(errors.admission_date)}
                />
              </Field>

              <Field label="Status" htmlFor="status" className="sm:col-span-2">
                <select
                  id="status"
                  value={form.status}
                  onChange={(e) => setField("status", e.target.value)}
                  className={inputClass(false)}
                >
                  {metadata.statuses.map((option) => (
                    <option key={option} value={option}>
                      {option === "ADMITTED" ? "Admitted" : "Discharged"}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 border-t border-line bg-paper/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-11 rounded-[10px] border border-line bg-transparent px-4 text-[13px] font-medium text-ink transition-colors hover:bg-surface/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/30 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-harbour px-5 text-[13px] font-semibold text-panel transition-all duration-200 hover:-translate-y-px hover:bg-harbour-dark active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/35 focus-visible:ring-offset-2 focus-visible:ring-offset-panel disabled:opacity-70"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              {isEdit ? "Save changes" : "Admit patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
