import { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";

export default function BudgetModal({
  isOpen,
  category,
  currentLimitUsd,
  settings,
  isDark,
  onClose,
  onSave,
}) {
  const [limit, setLimit] = useState("");
  const [error, setError] = useState("");

  const currency = settings.currency || "USD";
  const rate = Number(settings.usdRate) > 0 ? Number(settings.usdRate) : 12800;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const numeric = Number(currentLimitUsd) || 0;
    if (numeric > 0) {
      setLimit(
        currency === "UZS"
          ? String(Math.round(numeric * rate))
          : String(numeric)
      );
    } else {
      setLimit("");
    }
    setError("");
  }, [isOpen, currentLimitUsd, currency, rate]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKey = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !category) {
    return null;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const numericLimit = Number(limit);

    if (limit === "" || !Number.isFinite(numericLimit) || numericLimit < 0) {
      setError("Limit 0 dan kichik bo'lmagan son bo'lishi kerak");
      return;
    }

    const limitUsd =
      currency === "UZS"
        ? Math.round((numericLimit / rate) * 100) / 100
        : Math.round(numericLimit * 100) / 100;

    onSave(category.id, limitUsd);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className={`w-full max-w-md rounded-3xl border shadow-2xl ${
          isDark
            ? "border-white/10 bg-slate-900 text-white"
            : "border-slate-200 bg-white text-slate-900"
        }`}
      >
        <div
          className={`flex items-center justify-between border-b px-6 py-4 ${
            isDark ? "border-white/10" : "border-slate-100"
          }`}
        >
          <h3 className="text-lg font-extrabold">
            {category.label} — oylik limit
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className={`rounded-xl p-1.5 transition ${
              isDark
                ? "text-slate-400 hover:bg-white/10 hover:text-white"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm font-medium text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">
              Oylik chegara ({currency === "USD" ? "$" : "so'm"})
            </label>
            <input
              type="number"
              min="0"
              step={currency === "USD" ? "1" : "10000"}
              value={limit}
              onChange={(event) => {
                setLimit(event.target.value);
                if (error) setError("");
              }}
              placeholder={currency === "USD" ? "300" : "3000000"}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                isDark
                  ? "border-white/10 bg-slate-800 text-white focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  : "border-slate-300 bg-slate-50 text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              }`}
              required
            />
            <p
              className={`text-xs ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              0 kiritsangiz, bu kategoriya uchun limit o'chiriladi.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                isDark
                  ? "border-white/15 text-slate-300 hover:bg-white/10"
                  : "border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-cyan-400"
            >
              Saqlash
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}