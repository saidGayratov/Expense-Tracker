import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Pencil,
  Plus,
  Rocket,
  Target,
  Trash2,
} from "lucide-react";
import GoalModal from "../components/GoalModal";
import { formatDate, formatMoney } from "../utils/format";

export default function Goals({
  goals,
  settings,
  isDark,
  onSaveGoal,
  onDeleteGoal,
  onContributeGoal,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const totalTarget = goals.reduce(
    (sum, item) => sum + (Number(item.target) || 0),
    0
  );
  const totalSaved = goals.reduce(
    (sum, item) => sum + (Number(item.saved) || 0),
    0
  );
  const overallPercent =
    totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold">
            Jamg'arma maqsadlari ({goals.length})
          </h2>
          <p
            className={`text-xs ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Yig'ildi: {formatMoney(totalSaved, settings)} /{" "}
            {formatMoney(totalTarget, settings)} ({overallPercent}%)
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingGoal(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-cyan-400"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi maqsad</span>
        </button>
      </div>

      {goals.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => {
            const target = Number(goal.target) || 1;
            const saved = Number(goal.saved) || 0;
            const percent = Math.min(100, Math.round((saved / target) * 100));
            const remaining = Math.max(0, target - saved);
            const completed = saved >= target;

            return (
              <div
                key={goal.id}
                className={`overflow-hidden rounded-2xl border transition hover:-translate-y-0.5 ${
                  isDark
                    ? "border-white/10 bg-slate-900/80"
                    : "border-slate-200 bg-white shadow-sm hover:shadow-lg"
                }`}
              >
                <div
                  className={`h-2 w-full bg-gradient-to-r ${
                    goal.color || "from-indigo-500 to-cyan-500"
                  }`}
                />

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg ${
                          goal.color || "from-indigo-500 to-cyan-500"
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <Rocket className="h-5 w-5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-extrabold">
                          {goal.title}
                        </h3>
                        {goal.deadline && (
                          <p
                            className={`flex items-center gap-1 text-xs ${
                              isDark ? "text-slate-400" : "text-slate-500"
                            }`}
                          >
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(goal.deadline)}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGoal(goal);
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
                        onClick={() => setDeleteTarget(goal)}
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

                  <div className="mt-5 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xl font-extrabold">
                        {formatMoney(saved, settings)}
                      </span>
                      <span className="text-sm font-bold text-cyan-500">
                        {percent}%
                      </span>
                    </div>

                    <div
                      className={`h-2.5 w-full overflow-hidden rounded-full ${
                        isDark ? "bg-slate-800" : "bg-slate-100"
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
                      className={`flex items-center justify-between text-xs ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      <span>Maqsad: {formatMoney(target, settings)}</span>
                      <span>
                        {completed
                          ? "Bajarildi"
                          : `Qoldi: ${formatMoney(remaining, settings)}`}
                      </span>
                    </div>
                  </div>

                  {!completed && (
                    <div className="mt-5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onContributeGoal(goal.id, 100)}
                        className={`flex-1 rounded-xl border py-2 text-xs font-bold transition ${
                          isDark
                            ? "border-white/10 bg-white/5 text-cyan-300 hover:bg-cyan-500/15"
                            : "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                        }`}
                      >
                        +{formatMoney(100, settings)}
                      </button>
                      <button
                        type="button"
                        onClick={() => onContributeGoal(goal.id, 500)}
                        className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/20 transition hover:from-indigo-500 hover:to-cyan-400"
                      >
                        +{formatMoney(500, settings)}
                      </button>
                    </div>
                  )}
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
          <Target className="h-10 w-10 opacity-40" />
          <h3 className="mt-3 text-base font-bold">Maqsadlar mavjud emas</h3>
          <p className="mt-1 text-xs">
            Birinchi jamg'arma maqsadingizni qo'shing
          </p>
        </div>
      )}

      <GoalModal
        isOpen={isModalOpen}
        editingGoal={editingGoal}
        settings={settings}
        isDark={isDark}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGoal(null);
        }}
        onSave={(goalData) => {
          onSaveGoal(goalData, Boolean(editingGoal));
          setIsModalOpen(false);
          setEditingGoal(null);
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
            <h3 className="mt-4 text-lg font-extrabold">Maqsadni o'chirish</h3>
            <p
              className={`mt-1.5 text-sm ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <strong className={isDark ? "text-white" : "text-slate-900"}>
                {deleteTarget.title}
              </strong>{" "}
              maqsadini o'chirasizmi?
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
                  onDeleteGoal(deleteTarget.id);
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