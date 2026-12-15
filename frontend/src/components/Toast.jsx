import { AlertCircle, CheckCircle2, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const isSuccess = toast.type === "success";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 sm:right-6 sm:left-auto sm:justify-end">
      <div
        role="status"
        className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[12px] border border-ink/10 bg-ink px-4 py-3.5 text-panel shadow-[0_18px_40px_-16px_rgba(29,37,48,0.55)] animate-pop-in"
      >
        {isSuccess ? (
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0 text-[#bcd6e4]"
            aria-hidden="true"
          />
        ) : (
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-[#f0a492]"
            aria-hidden="true"
          />
        )}
        <p className="flex-1 text-[13px] leading-relaxed text-panel">
          {toast.message}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="-mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-panel/55 transition-colors hover:bg-panel/10 hover:text-panel focus:outline-none focus-visible:ring-2 focus-visible:ring-panel/40"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
