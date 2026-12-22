import { useEffect, useState } from "react";
import { AlertCircle, ArrowDownLeft, ArrowUpRight, X } from "lucide-react";
import { getTodayIso } from "../utils/format";

export default function DebtModal({
  isOpen,
  editingDebt,
  settings,
  isDark,
  onClose,
  onSave,
}) {
  const [type, setType] = useState("given");
  const [person, setPerson] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const currency = settings.currency || "USD";
  const rate = Number(settings.usdRate) > 0 ? Number(settings.usdRate) : 12800;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (editingDebt) {
      setType(editingDebt.type || "given");
      setPerson(editingDebt.person || "");
      setAmount(
        currency === "UZS"
          ? String(Math.round((Number(editingDebt.amount) || 0) * rate))
          : String(editingDebt.amount ?? "")
      );
      setDueDate(editingDebt.dueDate || "");
      setNote(editingDebt.note || "");
    } else {
      setType("given");
      setPerson("");
      setAmount("");
      setDueDate("");
      setNote("");
    }
    setError("");
  }, [isOpen, editingDebt, currency, rate]);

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
    const cleanPerson = person.trim();
    const numericAmount = Number(amount);

    if (!cleanPerson) {
      setError("Ism yoki tashkilot nomini kiriting");
      return;
    }

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Summa 0 dan katta bo'lishi kerak");
      return;
    }

    const amountUsd =
      currency === "UZS"
        ? Math.round((numericAmount / rate) * 100) / 100
        : Math.round(numericAmount * 100) / 100;

    onSave({
      id: editingDebt ? editingDebt.id : Date.now(),
      type,
      person: cleanPerson,
      amount: amountUsd,
      date: editingDebt?.date || getTodayIso(),
      dueDate,
      note: note.trim(),
      settled: Boolean(editingDebt?.settled),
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
            {editingDebt ? "Qarzni tahrirlash" : "Yangi qarz yozuvi"}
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
          <div
            className={`grid grid-cols-2 gap-2 rounded-2xl p-1.5 ${
              isDark ? "bg-slate-800" : "bg-slate-100"
            }`}
          >
            <button
              type="button"
              onClick={() => setType("given")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                type === "given"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md"
                  : isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              <span>Berilgan qarz</span>
            </button>

            <button
              type="button"
              onClick={() => setType("taken")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                type === "taken"
                  ? "bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md"
                  : isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ArrowDownLeft className="h-4 w-4" />
              <span>Olingan qarz</span>
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm font-medium text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">
              {type === "given" ? "Kimga berildi" : "Kimdan olindi"}
            </label>
            <input
              type="text"
              value={person}
              onChange={(event) => {
                setPerson(event.target.value);
                if (error) setError("");
              }}
              placeholder="Masalan: Jasur"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">
                Summa ({currency === "USD" ? "$" : "so'm"})
              </label>
              <input
                type="number"
                min="0"
                step={currency === "USD" ? "0.01" : "1000"}
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  if (error) setError("");
                }}
                placeholder={currency === "USD" ? "200" : "500000"}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">
                Qaytarish muddati
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">
              Izoh (ixtiyoriy)
            </label>
            <textarea
              rows="2"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Nima uchun olingani yoki eslatma..."
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
            />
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
              {editingDebt ? "Saqlash" : "Qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}