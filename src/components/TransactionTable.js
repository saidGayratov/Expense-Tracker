import { PackageOpen, Pencil, Trash2 } from "lucide-react";
import { getCategoryMeta } from "../data/categories";
import { formatDate, formatMoney } from "../utils/format";
import CategoryIcon from "./CategoryIcon";

export default function TransactionTable({
  transactions,
  settings,
  isDark,
  onEdit,
  onDelete,
  showActions = true,
  emptyTitle = "Tranzaksiyalar topilmadi",
  emptySubtitle = "Yangi kirim yoki chiqim qo'shib ko'ring",
}) {
  if (transactions.length === 0) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-14 text-center ${
          isDark
            ? "border-white/10 bg-slate-900/50 text-slate-400"
            : "border-slate-200 bg-white text-slate-500"
        }`}
      >
        <PackageOpen className="h-10 w-10 opacity-40" />
        <p className="mt-3 text-base font-bold">{emptyTitle}</p>
        <p className="mt-1 text-xs">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead
          className={`text-xs font-semibold uppercase tracking-wide ${
            isDark
              ? "bg-slate-800/60 text-slate-400"
              : "bg-slate-50 text-slate-500"
          }`}
        >
          <tr>
            <th className="px-5 py-3.5">Amaliyot / Qayerga ishlatildi</th>
            <th className="px-5 py-3.5">Kategoriya</th>
            <th className="px-5 py-3.5">To'lov</th>
            <th className="px-5 py-3.5">Sana</th>
            <th className="px-5 py-3.5 text-right">Summa</th>
            {showActions && <th className="px-5 py-3.5 text-right">Amallar</th>}
          </tr>
        </thead>
        <tbody
          className={`divide-y ${
            isDark ? "divide-white/5" : "divide-slate-100"
          }`}
        >
          {transactions.map((item) => {
            const meta = getCategoryMeta(item.category, item.type);
            const isIncome = item.type === "income";

            return (
              <tr
                key={item.id}
                className={`transition ${
                  isDark ? "hover:bg-white/5" : "hover:bg-indigo-50/40"
                }`}
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span
                      style={{
                        backgroundColor: `${meta.color}20`,
                        color: meta.color,
                      }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    >
                      <CategoryIcon name={meta.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 max-w-xs">
                      <p className="truncate font-bold">{item.title}</p>
                      {item.note && (
                        <p
                          className={`mt-0.5 line-clamp-2 text-xs ${
                            isDark ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          {item.note}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-5 py-3.5">
                  <span
                    style={{
                      backgroundColor: `${meta.color}1F`,
                      color: meta.color,
                    }}
                    className="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
                  >
                    {item.category}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-3.5">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                      isDark
                        ? "bg-white/5 text-slate-300"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {item.paymentMethod || "Karta"}
                  </span>
                </td>

                <td
                  className={`whitespace-nowrap px-5 py-3.5 text-xs font-medium ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {formatDate(item.date)}
                </td>

                <td
                  className={`whitespace-nowrap px-5 py-3.5 text-right font-extrabold ${
                    isIncome ? "text-emerald-500" : "text-rose-500"
                  }`}
                >
                  {isIncome ? "+" : "-"}
                  {formatMoney(item.amount, settings)}
                </td>

                {showActions && (
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        aria-label="Tahrirlash"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                          isDark
                            ? "border-white/10 text-slate-300 hover:border-indigo-400/50 hover:bg-indigo-500/15 hover:text-indigo-300"
                            : "border-slate-200 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                        }`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        aria-label="O'chirish"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                          isDark
                            ? "border-white/10 text-slate-300 hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-300"
                            : "border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}