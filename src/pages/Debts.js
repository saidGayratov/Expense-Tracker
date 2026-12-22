import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Users,
} from "lucide-react";
import DebtModal from "../components/DebtModal";
import { formatDate, formatMoney, getTodayIso } from "../utils/format";

export default function Debts({
  debts,
  settings,
  isDark,
  onSaveDebt,
  onToggleDebtSettled,
  onDeleteDebt,
}) {
  const [statusFilter, setStatusFilter] = useState("active");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const today = getTodayIso();

  const summary = useMemo(() => {
    return debts.reduce(
      (acc, item) => {
        if (item.settled) {
          acc.settledCount += 1;
          return acc;
        }
        const val = Number(item.amount) || 0;
        if (item.type === "given") {
          acc.given += val;
        } else {
          acc.taken += val;
        }
        if (item.dueDate && item.dueDate < today) {
          acc.overdue += 1;
        }
        return acc;
      },
      { given: 0, taken: 0, overdue: 0, settledCount: 0 }
    );
  }, [debts, today]);

  const filtered = useMemo(() => {
    return [...debts]
      .filter((item) => {
        if (statusFilter === "active") return !item.settled;
        if (statusFilter === "settled") return Boolean(item.settled);
        return true;
      })
      .sort((a, b) => {
        if (Boolean(a.settled) !== Boolean(b.settled)) {
          return a.settled ? 1 : -1;
        }
        return String(a.dueDate || "9999-99-99").localeCompare(
          String(b.dueDate || "9999-99-99")
        );
      });
  }, [debts, statusFilter]);

  const netDebt = summary.given - summary.taken;

  const cardClass = isDark
    ? "border-white/10 bg-slate-900/80"
    : "border-slate-200 bg-white shadow-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold">
            Qarzlar daftari ({debts.length})
          </h2>
          <p
            className={`text-xs ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Berilgan va olingan qarzlarni hamda qaytarish muddatini kuzating
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingDebt(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-cyan-400"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi qarz</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={`rounded-2xl border p-5 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wide ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Menga qaytarishadi
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-emerald-500">
            {formatMoney(summary.given, settings)}
          </p>
        </div>

        <div className={`rounded-2xl border p-5 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wide ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Men qaytaraman
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-rose-500">
            {formatMoney(summary.taken, settings)}
          </p>
        </div>

        <div className={`rounded-2xl border p-5 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wide ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Sof qarz holati
            </span>
            {summary.overdue > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-500">
                <AlertTriangle className="h-3 w-3" />
                {summary.overdue} kechikkan
              </span>
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                <Users className="h-4 w-4" />
              </span>
            )}
          </div>
          <p
            className={`mt-2.5 text-2xl font-extrabold ${
              netDebt >= 0 ? "text-cyan-500" : "text-amber-500"
            }`}
          >
            {netDebt >= 0 ? "+" : ""}
            {formatMoney(netDebt, settings)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "active", label: "Faol qarzlar" },
          { id: "settled", label: `Qaytarilgan (${summary.settledCount})` },
          { id: "all", label: "Barchasi" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setStatusFilter(item.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              statusFilter === item.id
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

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((debt) => {
            const isGiven = debt.type === "given";
            const isOverdue =
              !debt.settled && Boolean(debt.dueDate) && debt.dueDate < today;

            return (
              <div
                key={debt.id}
                className={`rounded-2xl border p-5 transition ${cardClass} ${
                  debt.settled ? "opacity-75" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-extrabold text-white ${
                        debt.settled
                          ? "bg-slate-500"
                          : isGiven
                          ? "bg-gradient-to-br from-emerald-500 to-teal-500"
                          : "bg-gradient-to-br from-rose-500 to-pink-500"
                      }`}
                    >
                      {debt.person.trim().charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-extrabold">
                        {debt.person}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          debt.settled
                            ? "bg-slate-500/15 text-slate-400"
                            : isGiven
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-rose-500/15 text-rose-500"
                        }`}
                      >
                        {debt.settled
                          ? "Qaytarilgan"
                          : isGiven
                          ? "Berilgan qarz"
                          : "Olingan qarz"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDebt(debt);
                        setIsModalOpen(true);
                      }}
                      aria-label="Tahrirlash"
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                        isDark
                          ? "border-white/10 text-slate-300 hover:bg-white/10"
                          : "border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                      }`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(debt)}
                      aria-label="O'chirish"
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                        isDark
                          ? "border-white/10 text-slate-300 hover:bg-rose-500/15 hover:text-rose-400"
                          : "border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p
                  className={`mt-4 text-2xl font-extrabold ${
                    debt.settled
                      ? "line-through opacity-60"
                      : isGiven
                      ? "text-emerald-500"
                      : "text-rose-500"
                  }`}
                >
                  {formatMoney(debt.amount, settings)}
                </p>

                {debt.note && (
                  <p
                    className={`mt-1.5 text-xs ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {debt.note}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {debt.dueDate ? (
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isOverdue
                          ? "text-rose-500"
                          : isDark
                          ? "text-slate-400"
                          : "text-slate-500"
                      }`}
                    >
                      {isOverdue ? (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      ) : (
                        <Calendar className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isOverdue ? "Kechikkan: " : "Muddat: "}
                        {formatDate(debt.dueDate)}
                      </span>
                    </span>
                  ) : (
                    <span
                      className={isDark ? "text-slate-500" : "text-slate-400"}
                    >
                      Muddat belgilanmagan
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleDebtSettled(debt.id)}
                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      debt.settled
                        ? isDark
                          ? "bg-white/10 text-slate-200 hover:bg-white/15"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        : "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-sm hover:from-indigo-500 hover:to-cyan-400"
                    }`}
                  >
                    {debt.settled ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Qayta ochish</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Qaytarildi</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className={`flex flex-col items-center justify-center rounded-3xl border border-dashed px-6 py-16 text-center ${
            isDark
              ? "border-white/10 bg-slate-900/50 text-slate-400"
              : "border-slate-200 bg-white text-slate-500"
          }`}
        >
          <Users className="h-10 w-10 opacity-40" />
          <h3 className="mt-3 text-base font-bold">Qarz yozuvlari yo'q</h3>
          <p className="mt-1 text-xs">
            Yangi qarz qo'shish uchun yuqoridagi tugmani bosing
          </p>
        </div>
      )}

      <DebtModal
        isOpen={isModalOpen}
        editingDebt={editingDebt}
        settings={settings}
        isDark={isDark}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDebt(null);
        }}
        onSave={(data) => {
          onSaveDebt(data, Boolean(editingDebt));
          setIsModalOpen(false);
          setEditingDebt(null);
        }}
      />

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
            <h3 className="mt-4 text-lg font-extrabold">Qarzni o'chirish</h3>
            <p
              className={`mt-1.5 text-sm ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <strong className={isDark ? "text-white" : "text-slate-900"}>
                {deleteTarget.person}
              </strong>{" "}
              bilan bog'liq yozuvni o'chirasizmi?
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
                  onDeleteDebt(deleteTarget.id);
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