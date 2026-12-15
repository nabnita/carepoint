import { AlertCircle, CheckCircle2, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const isSuccess = toast.type === "success";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 sm:right-4 sm:left-auto sm:justify-end">
      <div
        role="status"
        className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg animate-pop-in ${
          isSuccess ? "border-emerald-200" : "border-rose-200"
        }`}
      >
        {isSuccess ? (
          <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-emerald-600" />
        ) : (
          <AlertCircle size={19} className="mt-0.5 shrink-0 text-rose-600" />
        )}
        <p className="flex-1 text-sm text-slate-700">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="text-slate-400 transition hover:text-slate-600"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
