import { Banknote, Coins, CreditCard } from "lucide-react";
import { PAYMENT_METHODS } from "../data/categories";
import { formatMoney } from "../utils/format";

const WALLET_STYLES = {
  Karta: {
    icon: CreditCard,
    gradient: "from-indigo-500 to-cyan-500",
    shadow: "shadow-indigo-500/25",
    label: "Bank kartalari",
  },
  Naqd: {
    icon: Banknote,
    gradient: "from-emerald-500 to-teal-500",
    shadow: "shadow-emerald-500/25",
    label: "Naqd pul",
  },
  Kripto: {
    icon: Coins,
    gradient: "from-violet-500 to-fuchsia-500",
    shadow: "shadow-violet-500/25",
    label: "Kripto hamyon",
  },
};

export default function WalletCards({
  transactions,
  settings,
  isDark,
  onSelectWallet,
}) {
  const wallets = PAYMENT_METHODS.map((method) => {
    let income = 0;
    let expense = 0;
    let count = 0;

    transactions.forEach((item) => {
      const itemMethod = item.paymentMethod || "Karta";
      if (itemMethod !== method) {
        return;
      }
      const val = Number(item.amount) || 0;
      if (item.type === "income") {
        income += val;
      } else {
        expense += val;
      }
      count += 1;
    });

    return {
      method,
      income,
      expense,
      balance: income - expense,
      count,
    };
  });

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {wallets.map((wallet) => {
        const style = WALLET_STYLES[wallet.method] || WALLET_STYLES.Karta;
        const Icon = style.icon;
        const isNegative = wallet.balance < 0;

        return (
          <button
            key={wallet.method}
            type="button"
            onClick={() => onSelectWallet(wallet.method)}
            className={`group rounded-2xl border p-5 text-left transition duration-200 hover:-translate-y-0.5 ${
              isDark
                ? "border-white/10 bg-slate-900/80 hover:border-cyan-400/40"
                : "border-slate-200 bg-white shadow-sm hover:border-indigo-300 hover:shadow-md"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold uppercase tracking-wide ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {style.label}
                </p>
                <p
                  className={`mt-2 truncate text-xl font-extrabold ${
                    isNegative ? "text-rose-500" : ""
                  }`}
                >
                  {formatMoney(wallet.balance, settings)}
                </p>
              </div>
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${style.gradient} ${style.shadow}`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>

            <div
              className={`mt-4 flex items-center justify-between border-t pt-3 text-[11px] font-semibold ${
                isDark
                  ? "border-white/10 text-slate-400"
                  : "border-slate-100 text-slate-500"
              }`}
            >
              <span>{wallet.count} ta amaliyot</span>
              <div className="flex items-center gap-3">
                <span className="text-emerald-500">
                  +{formatMoney(wallet.income, settings)}
                </span>
                <span className="text-rose-500">
                  -{formatMoney(wallet.expense, settings)}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}