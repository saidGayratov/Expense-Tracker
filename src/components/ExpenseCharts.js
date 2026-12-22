import { useMemo, useState } from "react";
import { BarChart3, PieChart } from "lucide-react";
import { getCategoryMeta } from "../data/categories";
import { formatMoney, getMonthLabel } from "../utils/format";

const DONUT_RADIUS = 68;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export default function ExpenseCharts({ transactions, settings, isDark }) {
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [hoveredMonth, setHoveredMonth] = useState(null);

  const expenseBreakdown = useMemo(() => {
    const grouped = {};
    let total = 0;

    transactions.forEach((item) => {
      if (item.type !== "expense") {
        return;
      }
      const amount = Number(item.amount) || 0;
      grouped[item.category] = (grouped[item.category] || 0) + amount;
      total += amount;
    });

    const items = Object.entries(grouped)
      .map(([category, amount]) => {
        const meta = getCategoryMeta(category, "expense");
        const percentage = total > 0 ? Math.round((amount / total) * 100) : 0;
        return {
          category,
          amount,
          percentage,
          color: meta.color,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    let offset = 0;
    const segments = items.map((item) => {
      const length = total > 0 ? (item.amount / total) * DONUT_CIRCUMFERENCE : 0;
      const segment = {
        ...item,
        dashArray: `${length} ${DONUT_CIRCUMFERENCE}`,
        dashOffset: -offset,
      };
      offset += length;
      return segment;
    });

    return { total, segments };
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const grouped = {};

    transactions.forEach((item) => {
      const monthKey = String(item.date || "").slice(0, 7);
      if (!monthKey) {
        return;
      }
      if (!grouped[monthKey]) {
        grouped[monthKey] = { monthKey, income: 0, expense: 0 };
      }
      const amount = Number(item.amount) || 0;
      if (item.type === "income") {
        grouped[monthKey].income += amount;
      } else {
        grouped[monthKey].expense += amount;
      }
    });

    const rows = Object.values(grouped)
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
      .slice(-6);

    const maxValue = rows.reduce(
      (max, row) => Math.max(max, row.income, row.expense),
      0
    );

    return { rows, maxValue: maxValue || 1 };
  }, [transactions]);

  const activeSegment = expenseBreakdown.segments.find(
    (item) => item.category === hoveredCategory
  );

  const cardClass = isDark
    ? "border-white/10 bg-slate-900/80 shadow-lg shadow-slate-950/30"
    : "border-slate-200 bg-white shadow-sm";

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
      <div className={`rounded-2xl border p-5 xl:col-span-2 ${cardClass}`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">Xarajatlar taqsimoti</h3>
            <p
              className={`text-xs ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Kategoriyalar bo'yicha ulush
            </p>
          </div>
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              isDark
                ? "bg-indigo-500/15 text-indigo-300"
                : "bg-indigo-50 text-indigo-600"
            }`}
          >
            <PieChart className="h-4 w-4" />
          </span>
        </div>

        {expenseBreakdown.segments.length > 0 ? (
          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row xl:flex-col">
            <div className="relative h-48 w-48 shrink-0">
              <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
                <circle
                  cx="90"
                  cy="90"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke={isDark ? "#1e293b" : "#e2e8f0"}
                  strokeWidth="22"
                />
                {expenseBreakdown.segments.map((segment) => (
                  <circle
                    key={segment.category}
                    cx="90"
                    cy="90"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke={segment.color}
                    strokeWidth={hoveredCategory === segment.category ? 26 : 22}
                    strokeDasharray={segment.dashArray}
                    strokeDashoffset={segment.dashOffset}
                    strokeLinecap="butt"
                    className="cursor-pointer transition-all duration-200"
                    opacity={
                      hoveredCategory && hoveredCategory !== segment.category
                        ? 0.4
                        : 1
                    }
                    onMouseEnter={() => setHoveredCategory(segment.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  />
                ))}
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
                <span
                  className={`text-[11px] font-semibold uppercase tracking-wide ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {activeSegment ? activeSegment.category : "Jami"}
                </span>
                <span className="mt-0.5 max-w-full truncate text-sm font-extrabold">
                  {formatMoney(
                    activeSegment
                      ? activeSegment.amount
                      : expenseBreakdown.total,
                    settings
                  )}
                </span>
                {activeSegment && (
                  <span
                    className="mt-0.5 text-xs font-bold"
                    style={{ color: activeSegment.color }}
                  >
                    {activeSegment.percentage}%
                  </span>
                )}
              </div>
            </div>

            <div className="w-full space-y-2">
              {expenseBreakdown.segments.map((item) => (
                <button
                  key={item.category}
                  type="button"
                  onMouseEnter={() => setHoveredCategory(item.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
                    hoveredCategory === item.category
                      ? isDark
                        ? "bg-white/10"
                        : "bg-slate-100"
                      : ""
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-semibold">
                      {item.category}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 font-medium ${
                      isDark ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {item.percentage}%
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className={`mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed py-12 text-center ${
              isDark
                ? "border-white/10 text-slate-400"
                : "border-slate-200 text-slate-500"
            }`}
          >
            <PieChart className="h-8 w-8 opacity-40" />
            <p className="mt-2 text-sm font-medium">
              Hozircha xarajatlar yo'q
            </p>
          </div>
        )}
      </div>

      <div className={`rounded-2xl border p-5 xl:col-span-3 ${cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold">Kirim va Chiqim dinamikasi</h3>
            <p
              className={`text-xs ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              So'nggi oylar bo'yicha solishtirma
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span>Kirim</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              <span>Chiqim</span>
            </span>
          </div>
        </div>

        {monthlyData.rows.length > 0 ? (
          <div className="mt-6">
            <div className="flex h-60 items-end justify-around gap-3 px-2 pt-8">
              {monthlyData.rows.map((row) => {
                const incomeHeight = Math.max(
                  row.income > 0 ? 8 : 0,
                  Math.round((row.income / monthlyData.maxValue) * 100)
                );
                const expenseHeight = Math.max(
                  row.expense > 0 ? 8 : 0,
                  Math.round((row.expense / monthlyData.maxValue) * 100)
                );
                const isHovered = hoveredMonth === row.monthKey;

                return (
                  <div
                    key={row.monthKey}
                    onMouseEnter={() => setHoveredMonth(row.monthKey)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    {isHovered && (
                      <div
                        className={`absolute -top-2 z-10 w-max rounded-xl border px-3 py-2 text-[11px] font-semibold shadow-xl ${
                          isDark
                            ? "border-white/10 bg-slate-950 text-white"
                            : "border-slate-200 bg-white text-slate-900"
                        }`}
                      >
                        <p className="text-emerald-500">
                          + {formatMoney(row.income, settings)}
                        </p>
                        <p className="text-rose-500">
                          - {formatMoney(row.expense, settings)}
                        </p>
                      </div>
                    )}

                    <div className="flex h-44 w-full max-w-[76px] items-end justify-center gap-1.5">
                      <div
                        style={{ height: `${incomeHeight}%` }}
                        className={`w-1/2 rounded-t-lg bg-gradient-to-t from-emerald-600 to-cyan-400 transition-all duration-300 ${
                          isHovered ? "brightness-110" : "opacity-90"
                        }`}
                      />
                      <div
                        style={{ height: `${expenseHeight}%` }}
                        className={`w-1/2 rounded-t-lg bg-gradient-to-t from-rose-600 to-amber-400 transition-all duration-300 ${
                          isHovered ? "brightness-110" : "opacity-90"
                        }`}
                      />
                    </div>

                    <span
                      className={`mt-3 text-center text-xs font-semibold ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {getMonthLabel(row.monthKey)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className={`mt-4 grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-2 ${
                isDark ? "border-white/10" : "border-slate-100"
              }`}
            >
              {monthlyData.rows.slice(-2).map((row) => {
                const net = row.income - row.expense;
                return (
                  <div
                    key={row.monthKey}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs ${
                      isDark ? "bg-white/5" : "bg-slate-50"
                    }`}
                  >
                    <span className="font-bold">
                      {getMonthLabel(row.monthKey)} sof natija
                    </span>
                    <span
                      className={`font-extrabold ${
                        net >= 0 ? "text-emerald-500" : "text-rose-500"
                      }`}
                    >
                      {net >= 0 ? "+" : ""}
                      {formatMoney(net, settings)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div
            className={`mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed py-12 text-center ${
              isDark
                ? "border-white/10 text-slate-400"
                : "border-slate-200 text-slate-500"
            }`}
          >
            <BarChart3 className="h-8 w-8 opacity-40" />
            <p className="mt-2 text-sm font-medium">
              Grafik uchun tranzaksiya qo'shing
            </p>
          </div>
        )}
      </div>
    </div>
  );
}