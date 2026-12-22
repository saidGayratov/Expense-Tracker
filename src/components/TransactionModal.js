import { useEffect, useState } from "react";
import { AlertCircle, ArrowDownLeft, ArrowUpRight, X } from "lucide-react";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from "../data/categories";
import { getTodayIso } from "../utils/format";

export default function TransactionModal({
  isOpen,
  editingItem,
  initialPreset,
  onClose,
  onSave,
  settings,
  isDark,
}) {
  const [type, setType] = useState("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].id);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [date, setDate] = useState(getTodayIso());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const currency = settings.currency || "USD";
  const rate = Number(settings.usdRate) > 0 ? Number(settings.usdRate) : 12800;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (editingItem) {
      const nextType = editingItem.type || "expense";
      const list =
        nextType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      setType(nextType);
      setTitle(editingItem.title || "");
      const converted =
        currency === "UZS"
          ? String(Math.round((Number(editingItem.amount) || 0) * rate))
          : String(editingItem.amount ?? "");
      setAmount(converted);
      setCategory(
        list.some((item) => item.id === editingItem.category)
          ? editingItem.category
          : list[0].id
      );
      setPaymentMethod(editingItem.paymentMethod || PAYMENT_METHODS[0]);
      setDate(editingItem.date || getTodayIso());
      setNote(editingItem.note || "");
    } else if (initialPreset) {
      const nextType = initialPreset.type || "expense";
      const list =
        nextType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      setType(nextType);
      setTitle(initialPreset.title || "");
      setAmount("");
      setCategory(
        list.some((item) => item.id === initialPreset.category)
          ? initialPreset.category
          : list[0].id
      );
      setPaymentMethod(initialPreset.paymentMethod || PAYMENT_METHODS[0]);
      setDate(getTodayIso());
      setNote(initialPreset.note || "");
    } else {
      setType("expense");
      setTitle("");
      setAmount("");
      setCategory(EXPENSE_CATEGORIES[0].id);
      setPaymentMethod(PAYMENT_METHODS[0]);
      setDate(getTodayIso());
      setNote("");
    }
    setError("");
  }, [isOpen, editingItem, initialPreset, currency, rate]);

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

  const categoryList =
    type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const list =
      nextType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!list.some((item) => item.id === category)) {
      setCategory(list[0].id);
    }
    if (error) {
      setError("");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const cleanTitle = title.trim();
    const cleanNote = note.trim();
    const numericAmount = Number(amount);

    if (!cleanTitle) {
      setError("Amaliyot nomini kiriting");
      return;
    }

    if (type === "expense" && !cleanNote) {
      setError("Qayerga ishlatilganini kiriting");
      return;
    }

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Summa 0 dan katta bo'lishi kerak");
      return;
    }

    if (!date) {
      setError("Sanani tanlang");
      return;
    }

    const amountUsd =
      currency === "UZS"
        ? Math.round((numericAmount / rate) * 100) / 100
        : Math.round(numericAmount * 100) / 100;

    onSave({
      id: editingItem ? editingItem.id : Date.now(),
      title: cleanTitle,
      amount: amountUsd,
      type,
      category,
      paymentMethod,
      date,
      note: cleanNote,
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
        className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border shadow-2xl ${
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
            {editingItem ? "Amaliyotni tahrirlash" : "Yangi amaliyot qo'shish"}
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
              onClick={() => handleTypeChange("expense")}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                type === "expense"
                  ? "bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md"
                  : isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              <span>Chiqim</span>
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange("income")}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                type === "income"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md"
                  : isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ArrowDownLeft className="h-4 w-4" />
              <span>Kirim</span>
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm font-medium text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">Nomi</label>
            <input
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError("");
              }}
              placeholder={
                type === "expense"
                  ? "Masalan: Yandex Taxi, kiyim xaridi..."
                  : "Masalan: Oylik maosh, frilans to'lov..."
              }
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
                placeholder={currency === "USD" ? "100" : "500000"}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">Sana</label>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">Kategoriya</label>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
              >
                {categoryList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">
                To'lov usuli
              </label>
              <select
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">
              {type === "expense"
                ? "Qayerga ishlatildi"
                : "Qayerdan keldi / Izoh (ixtiyoriy)"}
            </label>
            <textarea
              rows="2"
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                if (error) setError("");
              }}
              placeholder={
                type === "expense"
                  ? "Masalan: O'qishdan uyga qaytish uchun, bozordan sabzavot..."
                  : "Masalan: Loyiha to'lovi, bonus..."
              }
              required={type === "expense"}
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
              {editingItem ? "Saqlash" : "Qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}