import {
  ArrowLeftRight,
  LayoutDashboard,
  PieChart,
  Rocket,
  Settings,
  Sparkles,
  Target,
  Users,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "transactions", label: "Tranzaksiyalar", icon: ArrowLeftRight },
  { id: "budgets", label: "Byudjetlar", icon: PieChart },
  { id: "goals", label: "Maqsadlar", icon: Target },
  { id: "debts", label: "Qarzlar", icon: Users },
  { id: "settings", label: "Sozlamalar", icon: Settings },
];

export default function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  isDark,
  userName,
  balanceLabel,
}) {
  const initial = (userName || "E").trim().charAt(0).toUpperCase();

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r transition-transform duration-300 lg:static lg:translate-x-0 ${
          isDark
            ? "border-white/10 bg-slate-900/95 text-slate-100"
            : "border-slate-200 bg-white text-slate-900"
        } ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div
          className={`flex h-16 items-center justify-between border-b px-5 ${
            isDark ? "border-white/10" : "border-slate-200"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onNavigate("dashboard");
              onClose();
            }}
            className="flex items-center gap-3 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/30">
              <Rocket className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight">
                my-pro
              </span>
              <span
                className={`block text-[11px] font-medium ${
                  isDark ? "text-cyan-300" : "text-indigo-600"
                }`}
              >
                Expense Tracker
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Menyuni yopish"
            className={`rounded-lg p-1.5 transition lg:hidden ${
              isDark
                ? "text-slate-400 hover:bg-white/10 hover:text-white"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 p-4">
          <p
            className={`px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Bo'limlar
          </p>

          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onNavigate(id);
                  onClose();
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25"
                    : isDark
                    ? "text-slate-300 hover:bg-white/10 hover:text-white"
                    : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 p-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-600 p-4 text-white shadow-lg shadow-indigo-500/20">
            <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/15 blur-xl" />
            <div className="relative flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-cyan-100">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Joriy balans</span>
            </div>
            <p className="relative mt-1.5 truncate text-lg font-extrabold">
              {balanceLabel}
            </p>
          </div>

          <div
            className={`flex items-center gap-3 rounded-2xl border p-3 ${
              isDark
                ? "border-white/10 bg-white/5"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-sm font-extrabold text-white">
              {initial}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold">{userName}</p>
              <p
                className={`truncate text-[11px] ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`}
              >
                Pro hisob
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}