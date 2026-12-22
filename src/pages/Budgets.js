import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Pencil, ShieldAlert } from "lucide-react";
import BudgetModal from "../components/BudgetModal";
import CategoryIcon from "../components/CategoryIcon";
import { EXPENSE_CATEGORIES } from "../data/categories";
import { formatMoney, getMonthLabel } from "../utils/format";

export default function Budgets({
  transactions,
  budgets,
  settings,
  isDark,
  onSaveBudget,
}) {
  const monthOptions = useMemo(() => {
    const months = new Set(
      transactions
        .map((item) => String(item.date || "").slice(0, 7))
        .filter(Boolean)
    );
    const current = new Date().toISOString().slice(0, 7);
    months.add(current);
    return [...months].sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const [selectedMonth, setSelectedMonth] = useState(() => monthOptions[0]);
  const [editingCategory, setEditingCategory] = useState(null);

  const spendingByCategory = useMemo(() => {
    const totals = {};
    transactions.forEach((item) => {
      if (item.type !== "expense") {
        return;
      }
      if (String(item.date || "").slice(0, 7) !== selectedMonth) {
        return;
      }
      totals[item.category] =
        (totals[item.category] || 0) + (Number(item.amount) || 0);
    });
    return totals;
  }, [transactions, selectedMonth]);

  const totals = useMemo(() => {
    return EXPENSE_CATEGORIES.reduce(
      (acc, cat) => {
        const limit = Number(budgets[cat.id]) || 0;
        const spent = spendingByCategory[cat.id] || 0;
        acc.limit += limit;
        acc.spent += spent;
        if (limit > 0 && spent >= limit) {
          acc.exceeded += 1;
        }
        return acc;
      },
      { limit: 0, spent: 0, exceeded: 0 }
    );
  }, [budgets, spendingByCategory]);

  const overallPercent =
    totals.limit > 0 ? Math.min(100, Math.round((totals.spent / totals.limit) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold">Oylik limitlar</h2>
          <p
            className={`text-xs ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Har bir xarajat kategoriyasi uchun chegara belgilang
          </p>
        </div>

        <select
          value={selectedMonth}
          onChange={(event) => setSelectedMonth(event.target.value)}
          className={`rounded-xl border px-4 py-2.5 text-sm font-semibold outline-none transition ${
            isDark
              ? "border-white/10 bg-slate-900 text-white focus:border-cyan-400"
              : "border-slate-300 bg-white text-slate-900 focus:border-indigo-500"
          }`}
        >
          {monthOptions.map((month) => (
            <option key={month} value={month}>
              {getMonthLabel(month)}
            </option>
          ))}
        </select>
      </div>

      <div
        className={`rounded-2xl border p-5 ${
          isDark
            ? "border-white/10 bg-slate-900/80"
            : "border-slate-200 bg-white shadow-sm"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p
              className={`text-xs font-semibold uppercase tracking-wide ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {getMonthLabel(selectedMonth)} — umumiy byudjet
            </p>
            <p className="mt-1 text-2xl font-extrabold">
              {formatMoney(totals.spent, settings)}{" "}
              <span
                className={`text-sm font-medium ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                / {formatMoney(totals.limit, settings)}
              </span>
            </p>
          </div>

          {totals.exceeded > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-500">
              <ShieldAlert className="h-4 w-4" />
              <span>{totals.exceeded} ta limit oshib ketdi</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-500">
              <CheckCircle2 className="h-4 w-4" />
              <span>Barchasi nazorat ostida</span>
            </span>
          )}
        </div>

        <div
          className={`mt-4 h-3 w-full overflow-hidden rounded-full ${
            isDark ? "bg-slate-800" : "bg-slate-100"
          }`}
        >
          <div
            className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${
              overallPercent >= 100
                ? "from-rose-500 to-red-500"
                : overallPercent >= 70
                ? "from-amber-500 to-orange-500"
                : "from-emerald-500 to-cyan-500"
            }`}
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {EXPENSE_CATEGORIES.map((category) => {
          const limit = Number(budgets[category.id]) || 0;
          const spent = spendingByCategory[category.id] || 0;
          const rawPercent = limit > 0 ? Math.round((spent / limit) * 100) : 0;
          const barWidth = Math.min(100, rawPercent);
          const isOver = limit > 0 && spent > limit;
          const isWarn = limit > 0 && rawPercent >= 70 && !isOver;

          const barColor = isOver
            ? "from-rose-500 to-red-500"
            : isWarn
            ? "from-amber-500 to-orange-500"
            : "from-emerald-500 to-cyan-500";

          const statusClass = isOver
            ? "text-rose-500"
            : isWarn
            ? "text-amber-500"
            : "text-emerald-500";

          return (
            <div
              key={category.id}
              className={`rounded-2xl border p-5 transition hover:-translate-y-0.5 ${
                isDark
                  ? "border-white/10 bg-slate-900/80 hover:border-white/20"
                  : "border-slate-200 bg-white shadow-sm hover:shadow-md"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    style={{
                      backgroundColor: `${category.color}20`,
                      color: category.color,
                    }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  >
                    <CategoryIcon name={category.icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-bold">{category.label}</h3>
                    <p
                      className={`text-xs ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Limit:{" "}
                      {limit > 0 ? formatMoney(limit, settings) : "Belgilanmagan"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingCategory(category)}
                  aria-label="Limitni tahrirlash"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                    isDark
                      ? "border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                      : "border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                  }`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{formatMoney(spent, settings)}</span>
                  <span className={limit > 0 ? statusClass : "text-slate-400"}>
                    {limit > 0 ? `${rawPercent}%` : "—"}
                  </span>
                </div>

                <div
                  className={`h-2.5 w-full overflow-hidden rounded-full ${
                    isDark ? "bg-slate-800" : "bg-slate-100"
                  }`}
                >
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${
                      limit > 0 ? barColor : "from-slate-500 to-slate-400"
                    }`}
                    style={{ width: `${limit > 0 ? barWidth : 0}%` }}
                  />
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px]">
                  {isOver ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-500">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>
                        +{formatMoney(spent - limit, settings)} oshib ketdi
                      </span>
                    </span>
                  ) : limit > 0 ? (
                    <span
                      className={isDark ? "text-slate-400" : "text-slate-500"}
                    >
                      Qolgan: {formatMoney(Math.max(0, limit - spent), settings)}
                    </span>
                  ) : (
                    <span
                      className={isDark ? "text-slate-400" : "text-slate-500"}
                    >
                      Chegara qo'yish uchun qalamchani bosing
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <BudgetModal
        isOpen={Boolean(editingCategory)}
        category={editingCategory}
        currentLimitUsd={editingCategory ? budgets[editingCategory.id] : 0}
        settings={settings}
        isDark={isDark}
        onClose={() => setEditingCategory(null)}
        onSave={(categoryId, limitUsd) => {
          onSaveBudget(categoryId, limitUsd);
          setEditingCategory(null);
        }}
      />
    </div>
  );
}