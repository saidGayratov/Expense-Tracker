import { useMemo, useState } from "react";
import {
  ArrowRight,
  Plus,
  Rocket,
  Target,
  Users,
  Zap,
} from "lucide-react";
import ExpenseCharts from "../components/ExpenseCharts";
import StatCards from "../components/StatCards";
import TransactionTable from "../components/TransactionTable";
import WalletCards from "../components/WalletCards";
import { QUICK_TEMPLATES } from "../data/demoData";
import {
  DATE_RANGE_OPTIONS,
  formatMoney,
  isDateInRange,
} from "../utils/format";

export default function Dashboard({
  transactions,
  goals,
  debts,
  settings,
  isDark,
  onNavigate,
  onSelectWallet,
  onUseTemplate,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const [dateRange, setDateRange] = useState("all");

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => isDateInRange(item.date, dateRange));
  }, [transactions, dateRange]);

  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    filteredTransactions.forEach((item) => {
      const amount = Number(item.amount) || 0;
      if (item.type === "income") {
        totalIncome += amount;
        incomeCount += 1;
      } else {
        totalExpense += amount;
        expenseCount += 1;
      }
    });

    const balance = totalIncome - totalExpense;
    const savingsRate =
      totalIncome > 0
        ? Math.max(
            0,
            Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
          )
        : 0;

    return {
      totalIncome,
      totalExpense,
      balance,
      savingsRate,
      incomeCount,
      expenseCount,
    };
  }, [filteredTransactions]);

  const debtSummary = useMemo(() => {
    return debts.reduce(
      (acc, item) => {
        if (item.settled) {
          return acc;
        }
        const val = Number(item.amount) || 0;
        if (item.type === "given") {
          acc.given += val;
        } else {
          acc.taken += val;
        }
        acc.count += 1;
        return acc;
      },
      { given: 0, taken: 0, count: 0 }
    );
  }, [debts]);

  const recentTransactions = useMemo(() => {
    return [...filteredTransactions]
      .sort((a, b) => {
        const byDate = String(b.date || "").localeCompare(String(a.date || ""));
        return byDate !== 0 ? byDate : Number(b.id) - Number(a.id);
      })
      .slice(0, 5);
  }, [filteredTransactions]);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-cyan-900 p-6 text-white shadow-xl shadow-indigo-950/30 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-indigo-500/25 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-cyan-200 ring-1 ring-inset ring-white/15">
              <Rocket className="h-3.5 w-3.5" />
              <span>Xush kelibsiz, {settings.userName}</span>
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {formatMoney(metrics.balance, settings)}
            </h2>
            <p className="text-xs text-indigo-100/80 sm:text-sm">
              Barcha kirim, chiqim, hamyonlar va qarzlar real vaqtda
              hisoblanmoqda.
            </p>
          </div>

          <button
            type="button"
            onClick={onAddTransaction}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
          >
            <Plus className="h-4 w-4" />
            <span>Amaliyot qo'shish</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {DATE_RANGE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setDateRange(option.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                dateRange === option.id
                  ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-md"
                  : isDark
                  ? "bg-white/5 text-slate-300 hover:bg-white/10"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>Tez:</span>
          </span>
          {QUICK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onUseTemplate(tpl)}
              className={`rounded-xl bg-gradient-to-r px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 ${tpl.color}`}
            >
              + {tpl.label}
            </button>
          ))}
        </div>
      </div>

      <StatCards
        balance={metrics.balance}
        totalIncome={metrics.totalIncome}
        totalExpense={metrics.totalExpense}
        savingsRate={metrics.savingsRate}
        incomeCount={metrics.incomeCount}
        expenseCount={metrics.expenseCount}
        settings={settings}
        isDark={isDark}
      />

      <WalletCards
        transactions={transactions}
        settings={settings}
        isDark={isDark}
        onSelectWallet={onSelectWallet}
      />

      <ExpenseCharts
        transactions={filteredTransactions}
        settings={settings}
        isDark={isDark}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div
          className={`overflow-hidden rounded-2xl border xl:col-span-2 ${
            isDark
              ? "border-white/10 bg-slate-900/80"
              : "border-slate-200 bg-white shadow-sm"
          }`}
        >
          <div
            className={`flex items-center justify-between border-b px-5 py-4 ${
              isDark ? "border-white/10" : "border-slate-100"
            }`}
          >
            <div>
              <h3 className="text-base font-bold">Oxirgi amaliyotlar</h3>
              <p
                className={`text-xs ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Tanlangan davrdagi eng so'nggi 5 ta yozuv
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("transactions")}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                isDark
                  ? "bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25"
                  : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
              }`}
            >
              <span>Barchasi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <TransactionTable
            transactions={recentTransactions}
            settings={settings}
            isDark={isDark}
            onEdit={onEditTransaction}
            onDelete={onDeleteTransaction}
          />
        </div>

        <div className="space-y-6">
          <div
            className={`rounded-2xl border p-5 ${
              isDark
                ? "border-white/10 bg-slate-900/80"
                : "border-slate-200 bg-white shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Faol maqsadlar</h3>
                <p
                  className={`text-xs ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Jamg'arma jarayoni
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("goals")}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition ${
                  isDark
                    ? "bg-violet-500/15 text-violet-300 hover:bg-violet-500/25"
                    : "bg-violet-50 text-violet-700 hover:bg-violet-100"
                }`}
              >
                <Target className="h-4 w-4" />
              </button>
            </div>

            {goals.length > 0 ? (
              <div className="mt-5 space-y-3.5">
                {goals.slice(0, 3).map((goal) => {
                  const target = Number(goal.target) || 1;
                  const saved = Number(goal.saved) || 0;
                  const percent = Math.min(100, Math.round((saved / target) * 100));

                  return (
                    <div
                      key={goal.id}
                      className={`space-y-2 rounded-xl p-3.5 ${
                        isDark ? "bg-white/5" : "bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="truncate font-bold">{goal.title}</span>
                        <span className="shrink-0 text-xs font-bold text-cyan-500">
                          {percent}%
                        </span>
                      </div>
                      <div
                        className={`h-2 w-full overflow-hidden rounded-full ${
                          isDark ? "bg-slate-800" : "bg-slate-200"
                        }`}
                      >
                        <div
                          className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${
                            goal.color || "from-indigo-500 to-cyan-500"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div
                        className={`flex items-center justify-between text-[11px] font-medium ${
                          isDark ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        <span>{formatMoney(saved, settings)}</span>
                        <span>{formatMoney(target, settings)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={`mt-6 rounded-2xl border border-dashed py-8 text-center text-xs ${
                  isDark
                    ? "border-white/10 text-slate-400"
                    : "border-slate-200 text-slate-500"
                }`}
              >
                Maqsad qo'shish uchun Maqsadlar bo'limiga o'ting
              </div>
            )}
          </div>

          <div
            className={`rounded-2xl border p-5 ${
              isDark
                ? "border-white/10 bg-slate-900/80"
                : "border-slate-200 bg-white shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Qarzlar qoldig'i</h3>
                <p
                  className={`text-xs ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {debtSummary.count} ta faol yozuv
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("debts")}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition ${
                  isDark
                    ? "bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25"
                    : "bg-cyan-50 text-cyan-700 hover:bg-cyan-100"
                }`}
              >
                <Users className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div
                className={`rounded-xl p-3 ${
                  isDark ? "bg-emerald-500/10" : "bg-emerald-50"
                }`}
              >
                <p className="text-[11px] font-semibold text-emerald-500">
                  Berilgan
                </p>
                <p className="mt-1 truncate text-sm font-extrabold text-emerald-500">
                  {formatMoney(debtSummary.given, settings)}
                </p>
              </div>

              <div
                className={`rounded-xl p-3 ${
                  isDark ? "bg-rose-500/10" : "bg-rose-50"
                }`}
              >
                <p className="text-[11px] font-semibold text-rose-500">
                  Olingan
                </p>
                <p className="mt-1 truncate text-sm font-extrabold text-rose-500">
                  {formatMoney(debtSummary.taken, settings)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}