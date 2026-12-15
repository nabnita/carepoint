import { AlertTriangle, Loader2 } from "lucide-react";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px] animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-[420px] rounded-[16px] border border-line bg-panel p-5 shadow-[0_24px_60px_-24px_rgba(29,37,48,0.4)] animate-pop-in sm:p-6"
      >
        <div className="flex gap-4">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border ${
              danger
                ? "border-rust/20 bg-rust/[0.06] text-rust"
                : "border-harbour/20 bg-harbour-tint text-harbour"
            }`}
          >
            <AlertTriangle size={19} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3
              id="confirm-title"
              className="font-display text-[24px] leading-tight tracking-[-0.01em] text-ink"
            >
              {title}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="h-11 rounded-[10px] border border-line bg-transparent px-4 text-[13px] font-medium text-ink transition-colors hover:bg-surface/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/30 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-[13px] font-semibold text-panel transition-all duration-200 hover:-translate-y-px active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-panel disabled:opacity-70 ${
              danger
                ? "bg-rust hover:bg-rust-dark focus-visible:ring-rust/35"
                : "bg-harbour hover:bg-harbour-dark focus-visible:ring-harbour/35"
            }`}
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
