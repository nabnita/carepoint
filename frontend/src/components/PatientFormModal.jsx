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
        className="mb-1 block text-sm font-medium text-slate-700"
      >
        {label} <span className="text-rose-500">*</span>
      </label>
      {children}
      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

function inputClass(hasError) {
  return `h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
    hasError
      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/25"
      : "border-slate-300 focus:border-teal-500 focus:ring-teal-500/25"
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="patient-form-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-t-2xl bg-white shadow-2xl animate-pop-in sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2
              id="patient-form-title"
              className="text-base font-semibold text-slate-900"
            >
              {isEdit ? "Edit patient" : "New patient admission"}
            </h2>
            <p className="text-xs text-slate-500">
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="max-h-[calc(92vh-9.5rem)] space-y-4 overflow-y-auto px-5 py-5 sm:max-h-[68vh]">
            {serverError && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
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

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-600 px-5 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500/40 disabled:opacity-70"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {isEdit ? "Save changes" : "Admit patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
