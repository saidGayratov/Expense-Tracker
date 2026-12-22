import { useMemo, useState } from "react";
import { Download, Plus, Search, Trash2, X } from "lucide-react";
import TransactionTable from "../components/TransactionTable";
import { ALL_CATEGORIES, PAYMENT_METHODS } from "../data/categories";
import { exportTransactionsCsv } from "../utils/exportCsv";
import {
  DATE_RANGE_OPTIONS,
  formatMoney,
  isDateInRange,
} from "../utils/format";

export default function Transactions({
  transactions,
  settings,
  isDark,
  globalSearch,
  onGlobalSearchChange,
  methodFilter,
  onMethodFilterChange,
  onAddTransaction,
  onEditTransaction,
  onConfirmDelete,
}) {
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("Barchasi");
  const [dateRange, setDateRange] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();

    return [...transactions]
      .filter((item) => {
        const matchesType = typeFilter === "all" || item.type === typeFilter;
        const matchesCategory =
          categoryFilter === "Barchasi" || item.category === categoryFilter;
        const matchesMethod =
          methodFilter === "Barchasi" ||
          (item.paymentMethod || "Karta") === methodFilter;
        const matchesDate = isDateInRange(item.date, dateRange);
        const matchesQuery =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          String(item.note || "").toLowerCase().includes(query);

        return (
          matchesType &&
          matchesCategory &&
          matchesMethod &&
          matchesDate &&
          matchesQuery
        );
      })
      .sort((a, b) => {
        const byDate = String(b.date || "").localeCompare(String(a.date || ""));
        return byDate !== 0 ? byDate : Number(b.id) - Number(a.id);
      });
  }, [
    transactions,
    globalSearch,
    typeFilter,
    categoryFilter,
    methodFilter,
    dateRange,
  ]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, item) => {
        const val = Number(item.amount) || 0;
        if (item.type === "income") {
          acc.income += val;
        } else {
          acc.expense += val;
        }
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [filtered]);

  const hasFilters =
    Boolean(globalSearch) ||
    typeFilter !== "all" ||
    categoryFilter !== "Barchasi" ||
    methodFilter !== "Barchasi" ||
    dateRange !== "all";

  const handleReset = () => {
    onGlobalSearchChange("");
    setTypeFilter("all");
    setCategoryFilter("Barchasi");
    onMethodFilterChange("Barchasi");
    setDateRange("all");
  };

  const controlClass = isDark
    ? "border-white/10 bg-slate-800 text-white placeholder:text-slate-400 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
    : "border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold">
            Barcha amaliyotlar ({filtered.length})
          </h2>
          <p
            className={`text-xs ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Kirim:{" "}
            <span className="font-bold text-emerald-500">
              +{formatMoney(summary.income, settings)}
            </span>{" "}
            | Chiqim:{" "}
            <span className="font-bold text-rose-500">
              -{formatMoney(summary.expense, settings)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => exportTransactionsCsv(filtered, settings)}
            disabled={filtered.length === 0}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:opacity-40 ${
              isDark
                ? "border-white/10 bg-slate-900 text-cyan-300 hover:bg-slate-800"
                : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            }`}
          >
            <Download className="h-4 w-4" />
            <span>CSV yuklab olish</span>
          </button>

          <button
            type="button"
            onClick={onAddTransaction}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-cyan-400"
          >
            <Plus className="h-4 w-4" />
            <span>Qo'shish</span>
          </button>
        </div>
      </div>

      <div
        className={`space-y-4 rounded-2xl border p-4 ${
          isDark
            ? "border-white/10 bg-slate-900/80"
            : "border-slate-200 bg-white shadow-sm"
        }`}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={(event) => onGlobalSearchChange(event.target.value)}
              placeholder="Nomi, kategoriya yoki izoh..."
              className={`w-full rounded-xl border py-2.5 pl-10 pr-9 text-sm outline-none transition ${controlClass}`}
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => onGlobalSearchChange("")}
                aria-label="Tozalash"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${controlClass}`}
          >
            <option value="Barchasi">Barcha kategoriyalar</option>
            {ALL_CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={methodFilter}
            onChange={(event) => onMethodFilterChange(event.target.value)}
            className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${controlClass}`}
          >
            <option value="Barchasi">Barcha to'lov usullari</option>
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "Barchasi" },
              { id: "income", label: "Kirimlar" },
              { id: "expense", label: "Chiqimlar" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTypeFilter(item.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  typeFilter === item.id
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-md"
                    : isDark
                    ? "bg-white/5 text-slate-300 hover:bg-white/10"
                    : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {DATE_RANGE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setDateRange(option.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  dateRange === option.id
                    ? isDark
                      ? "bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/40"
                      : "bg-indigo-100 text-indigo-700"
                    : isDark
                    ? "bg-white/5 text-slate-400 hover:text-white"
                    : "bg-slate-100 text-slate-500 hover:text-slate-800"
                }`}
              >
                {option.label}
              </button>
            ))}

            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="ml-1 text-xs font-bold text-cyan-500 transition hover:underline"
              >
                Tozalash
              </button>
            )}
          </div>
        </div>
      </div>

      <div
        className={`overflow-hidden rounded-2xl border ${
          isDark
            ? "border-white/10 bg-slate-900/80"
            : "border-slate-200 bg-white shadow-sm"
        }`}
      >
        <TransactionTable
          transactions={filtered}
          settings={settings}
          isDark={isDark}
          onEdit={onEditTransaction}
          onDelete={(item) => setDeleteTarget(item)}
        />
      </div>

      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className={`w-full max-w-sm rounded-3xl border p-6 shadow-2xl ${
              isDark
                ? "border-white/10 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-900"
            }`}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
              <Trash2 className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-extrabold">
              Amaliyotni o'chirish
            </h3>
            <p
              className={`mt-1.5 text-sm ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <strong className={isDark ? "text-white" : "text-slate-900"}>
                {deleteTarget.title}
              </strong>{" "}
              yozuvini butunlay o'chirasizmi?
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                  isDark
                    ? "border-white/15 text-slate-300 hover:bg-white/10"
                    : "border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirmDelete(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/25 transition hover:from-rose-500 hover:to-red-500"
              >
                O'chirish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}