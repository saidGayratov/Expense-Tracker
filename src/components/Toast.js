import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export default function Toast({ toast, onClose, onAction }) {
  if (!toast) {
    return null;
  }

  const isError = toast.type === "error";
  const isInfo = toast.type === "info";

  const iconStyle = isError
    ? "bg-rose-500/20 text-rose-400"
    : isInfo
    ? "bg-cyan-500/20 text-cyan-400"
    : "bg-emerald-500/20 text-emerald-400";

  return (
    <div className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl shadow-slate-950/50">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${iconStyle}`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4" />
        ) : isInfo ? (
          <Info className="h-4 w-4" />
        ) : (
          <CheckCircle2 className="h-4 w-4" />
        )}
      </span>
      <span className="flex-1 leading-snug">{toast.message}</span>
      {toast.actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500 hover:text-slate-950"
        >
          {toast.actionLabel}
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label="Yopish"
        className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}