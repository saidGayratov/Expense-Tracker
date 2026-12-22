import {
  ArrowDownLeft,
  ArrowUpRight,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { formatMoney } from "../utils/format";

export default function StatCards({
  balance,
  totalIncome,
  totalExpense,
  savingsRate,
  incomeCount,
  expenseCount,
  settings,
  isDark,
}) {
  const cards = [
    {
      title: "Joriy balans",
      value: formatMoney(balance, settings),
      subtitle: balance >= 0 ? "Ijobiy holat" : "Manfiy balans",
      icon: Wallet,
      iconBg: "from-indigo-500 to-cyan-500 shadow-indigo-500/30",
      accent: isDark ? "border-indigo-500/30" : "border-indigo-200",
      badgeIcon: balance >= 0 ? TrendingUp : TrendingDown,
      badgeClass:
        balance >= 0
          ? "bg-emerald-500/15 text-emerald-500"
          : "bg-rose-500/15 text-rose-500",
    },
    {
      title: "Umumiy kirim",
      value: formatMoney(totalIncome, settings),
      subtitle: `${incomeCount} ta tushum`,
      icon: ArrowDownLeft,
      iconBg: "from-emerald-500 to-teal-500 shadow-emerald-500/30",
      accent: isDark ? "border-emerald-500/30" : "border-emerald-200",
      badgeIcon: TrendingUp,
      badgeClass: "bg-emerald-500/15 text-emerald-500",
    },
    {
      title: "Umumiy chiqim",
      value: formatMoney(totalExpense, settings),
      subtitle: `${expenseCount} ta xarajat`,
      icon: ArrowUpRight,
      iconBg: "from-rose-500 to-pink-500 shadow-rose-500/30",
      accent: isDark ? "border-rose-500/30" : "border-rose-200",
      badgeIcon: TrendingDown,
      badgeClass: "bg-rose-500/15 text-rose-500",
    },
    {
      title: "Jamg'arma foizi",
      value: `${savingsRate}%`,
      subtitle: "Kirimdan qolgan qism",
      icon: PiggyBank,
      iconBg: "from-violet-500 to-fuchsia-500 shadow-violet-500/30",
      accent: isDark ? "border-violet-500/30" : "border-violet-200",
      badgeIcon: savingsRate >= 20 ? TrendingUp : TrendingDown,
      badgeClass:
        savingsRate >= 20
          ? "bg-violet-500/15 text-violet-500"
          : "bg-amber-500/15 text-amber-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(
        ({
          title,
          value,
          subtitle,
          icon: Icon,
          iconBg,
          accent,
          badgeIcon: BadgeIcon,
          badgeClass,
        }) => (
          <div
            key={title}
            className={`group rounded-2xl border p-5 transition duration-300 hover:-translate-y-0.5 ${accent} ${
              isDark
                ? "bg-slate-900/80 shadow-lg shadow-slate-950/30 hover:bg-slate-900"
                : "bg-white shadow-sm hover:shadow-lg hover:shadow-slate-200/70"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold uppercase tracking-wide ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {title}
                </p>
                <p className="mt-2.5 truncate text-2xl font-extrabold tracking-tight">
                  {value}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${badgeClass}`}
              >
                <BadgeIcon className="h-3 w-3" />
                <span>{subtitle}</span>
              </span>
            </div>
          </div>
        )
      )}
    </div>
  );
}