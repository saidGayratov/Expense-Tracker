import { Eye, EyeOff, Menu, Moon, Plus, Search, Sun, X } from "lucide-react";

const PAGE_TITLES = {
  dashboard: {
    title: "Moliyaviy sharh",
    subtitle: "Balans, hamyonlar va asosiy ko'rsatkichlar",
  },
  transactions: {
    title: "Tranzaksiyalar",
    subtitle: "Barcha kirim va chiqimlarni boshqarish",
  },
  budgets: {
    title: "Byudjet limitlari",
    subtitle: "Oylik xarajat chegaralari va ogohlantirishlar",
  },
  goals: {
    title: "Jamg'arma maqsadlari",
    subtitle: "Katta rejalaringiz uchun mablag' yig'ish",
  },
  debts: {
    title: "Qarzlar daftari",
    subtitle: "Berilgan va olingan qarzlar nazorati",
  },
  settings: {
    title: "Sozlamalar",
    subtitle: "Valyuta, tema va ma'lumotlar zaxirasi",
  },
};

export default function Header({
  activePage,
  onOpenSidebar,
  searchQuery,
  onSearchChange,
  settings,
  onToggleCurrency,
  onToggleTheme,
  onTogglePrivacy,
  onAddTransaction,
}) {
  const isDark = settings.theme === "dark";
  const page = PAGE_TITLES[activePage] || PAGE_TITLES.dashboard;

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md ${
        isDark
          ? "border-white/10 bg-slate-950/80 text-white"
          : "border-slate-200 bg-white/85 text-slate-900"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Menyuni ochish"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition lg:hidden ${
              isDark
                ? "border-white/10 bg-slate-900 text-slate-200 hover:bg-white/10"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
              {page.title}
            </h1>
            <p
              className={`hidden text-xs sm:block ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {page.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Tezkor qidirish..."
              className={`w-48 rounded-xl border py-2 pl-9 pr-8 text-sm outline-none transition lg:w-60 ${
                isDark
                  ? "border-white/10 bg-slate-900 text-white placeholder:text-slate-400 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Qidiruvni tozalash"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onTogglePrivacy}
            aria-label={
              settings.hideBalances ? "Summalarni ko'rsatish" : "Summalarni yashirish"
            }
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
              settings.hideBalances
                ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-400"
                : isDark
                ? "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {settings.hideBalances ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleCurrency}
            className={`inline-flex h-10 items-center gap-1 rounded-xl border px-3 text-xs font-bold transition ${
              isDark
                ? "border-white/10 bg-slate-900 text-cyan-300 hover:border-cyan-400/40 hover:bg-slate-800"
                : "border-slate-200 bg-slate-50 text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50"
            }`}
          >
            <span>{settings.currency === "USD" ? "$ USD" : "so'm UZS"}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Yorug' rejim" : "Qorong'u rejim"}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
              isDark
                ? "border-white/10 bg-slate-900 text-amber-300 hover:bg-slate-800"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onAddTransaction}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:from-indigo-500 hover:to-cyan-400 sm:px-4"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Yangi amaliyot</span>
          </button>
        </div>
      </div>
    </header>
  );
}