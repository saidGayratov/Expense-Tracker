import { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";

const COLOR_OPTIONS = [
  "from-indigo-500 to-cyan-500",
  "from-violet-500 to-fuchsia-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-sky-500 to-blue-600",
];

export default function GoalModal({
  isOpen,
  editingGoal,
  settings,
  isDark,
  onClose,
  onSave,
}) {
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [deadline, setDeadline] = useState("");
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [error, setError] = useState("");

  const currency = settings.currency || "USD";
  const rate = Number(settings.usdRate) > 0 ? Number(settings.usdRate) : 12800;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (editingGoal) {
      setTitle(editingGoal.title || "");
      setTarget(
        currency === "UZS"
          ? String(Math.round((Number(editingGoal.target) || 0) * rate))
          : String(editingGoal.target ?? "")
      );
      setSaved(
        currency === "UZS"
          ? String(Math.round((Number(editingGoal.saved) || 0) * rate))
          : String(editingGoal.saved ?? "0")
      );
      setDeadline(editingGoal.deadline || "");
      setColor(editingGoal.color || COLOR_OPTIONS[0]);
    } else {
      setTitle("");
      setTarget("");
      setSaved("0");
      setDeadline("");
      setColor(COLOR_OPTIONS[0]);
    }
    setError("");
  }, [isOpen, editingGoal, currency, rate]);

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

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    const numericTarget = Number(target);
    const numericSaved = Number(saved || 0);

    if (!cleanTitle) {
      setError("Maqsad nomini kiriting");
      return;
    }

    if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
      setError("Maqsad summasi 0 dan katta bo'lishi kerak");
      return;
    }

    if (!Number.isFinite(numericSaved) || numericSaved < 0) {
      setError("Yig'ilgan summa manfiy bo'lmasligi kerak");
      return;
    }

    const targetUsd =
      currency === "UZS"
        ? Math.round((numericTarget / rate) * 100) / 100
        : Math.round(numericTarget * 100) / 100;
    const savedUsd =
      currency === "UZS"
        ? Math.round((numericSaved / rate) * 100) / 100
        : Math.round(numericSaved * 100) / 100;

    onSave({
      id: editingGoal ? editingGoal.id : Date.now(),
      title: cleanTitle,
      target: targetUsd,
      saved: savedUsd,
      deadline,
      color,
    });
  };

  const inputClass = isDark
    ? "border-white/10 bg-slate-800 text-white placeholder:text-slate-400 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
    : "border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20";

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
            {editingGoal ? "Maqsadni tahrirlash" : "Yangi maqsad yaratish"}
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
            <label className="block text-sm font-semibold">Maqsad nomi</label>
            <input
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError("");
              }}
              placeholder="Masalan: Tesla Cybertruck"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">
                Kerakli summa ({currency === "USD" ? "$" : "so'm"})
              </label>
              <input
                type="number"
                min="1"
                step={currency === "USD" ? "1" : "10000"}
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                placeholder={currency === "USD" ? "5000" : "50000000"}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">
                Yig'ilgan ({currency === "USD" ? "$" : "so'm"})
              </label>
              <input
                type="number"
                min="0"
                step={currency === "USD" ? "1" : "10000"}
                value={saved}
                onChange={(event) => setSaved(event.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">
              Muddat (ixtiyoriy)
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold">Karta rangi</label>
            <div className="flex flex-wrap gap-2.5">
              {COLOR_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setColor(option)}
                  aria-label="Rang tanlash"
                  className={`h-8 w-8 rounded-full bg-gradient-to-br ${option} transition ${
                    color === option
                      ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900"
                      : "opacity-70 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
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
              {editingGoal ? "Saqlash" : "Yaratish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}