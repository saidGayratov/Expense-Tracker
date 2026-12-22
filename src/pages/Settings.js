import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  Upload,
  User,
} from "lucide-react";

export default function Settings({
  settings,
  transactions,
  budgets,
  goals,
  debts,
  isDark,
  onUpdateSettings,
  onResetDemo,
  onClearAll,
  onImportBackup,
  onNotify,
}) {
  const [userName, setUserName] = useState(settings.userName || "");
  const [usdRate, setUsdRate] = useState(String(settings.usdRate || 12800));
  const [currency, setCurrency] = useState(settings.currency || "USD");
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setUserName(settings.userName || "");
    setUsdRate(String(settings.usdRate || 12800));
    setCurrency(settings.currency || "USD");
  }, [settings]);

  const handleSaveProfile = (event) => {
    event.preventDefault();
    const numericRate = Number(usdRate);

    if (!Number.isFinite(numericRate) || numericRate <= 0) {
      onNotify("Dollar kursi 0 dan katta bo'lishi kerak", "error");
      return;
    }

    onUpdateSettings({
      ...settings,
      userName: userName.trim() || "Elon Musk",
      usdRate: Math.round(numericRate),
      currency,
    });
    onNotify("Sozlamalar saqlandi");
  };

  const handleExportJson = () => {
    const payload = {
      transactions,
      budgets,
      goals,
      debts,
      settings,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute("download", `my-pro-backup-${today}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify("JSON zaxira fayli yuklab olindi");
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (
          !parsed ||
          !Array.isArray(parsed.transactions) ||
          !parsed.budgets ||
          typeof parsed.budgets !== "object" ||
          Array.isArray(parsed.budgets) ||
          !Array.isArray(parsed.goals)
        ) {
          onNotify("Fayl formati noto'g'ri", "error");
          return;
        }
        onImportBackup(parsed);
      } catch {
        onNotify("JSON faylni o'qib bo'lmadi", "error");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  const cardClass = isDark
    ? "border-white/10 bg-slate-900/80"
    : "border-slate-200 bg-white shadow-sm";

  const inputClass = isDark
    ? "border-white/10 bg-slate-800 text-white focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
    : "border-slate-300 bg-slate-50 text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <form
          onSubmit={handleSaveProfile}
          className={`space-y-5 rounded-2xl border p-6 ${cardClass}`}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-md">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-extrabold">Profil va valyuta</h3>
              <p
                className={`text-xs ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Ko'rinish nomi va hisob-kitob kursi
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">
              Foydalanuvchi ismi
            </label>
            <input
              type="text"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">
                Asosiy valyuta
              </label>
              <select
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
              >
                <option value="USD">AQSH dollari ($)</option>
                <option value="UZS">O'zbek so'mi (so'm)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">
                1 USD kursi (so'm)
              </label>
              <input
                type="number"
                min="1"
                step="100"
                value={usdRate}
                onChange={(event) => setUsdRate(event.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold">
              Interfeys temasi
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: "dark" })}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold transition ${
                  isDark
                    ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Moon className="h-4 w-4" />
                <span>Dark Mode</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, theme: "light" })
                }
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold transition ${
                  !isDark
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-white/10 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Sun className="h-4 w-4" />
                <span>Light Mode</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-cyan-400"
          >
            <Save className="h-4 w-4" />
            <span>O'zgarishlarni saqlash</span>
          </button>
        </form>

        <div className={`space-y-5 rounded-2xl border p-6 ${cardClass}`}>
          <div>
            <h3 className="text-base font-extrabold">Ma'lumotlar zaxirasi</h3>
            <p
              className={`text-xs ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Tranzaksiyalar, limitlar, maqsadlar va qarzlar localStorage'da
              saqlanadi
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleExportJson}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                isDark
                  ? "border-white/10 bg-white/5 text-cyan-300 hover:bg-white/10"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
            >
              <Download className="h-4 w-4" />
              <span>JSON eksport</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                isDark
                  ? "border-white/10 bg-white/5 text-emerald-300 hover:bg-white/10"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              }`}
            >
              <Upload className="h-4 w-4" />
              <span>JSON tiklash</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <div
            className={`space-y-3 rounded-2xl border p-4 ${
              isDark
                ? "border-amber-500/20 bg-amber-500/5"
                : "border-amber-200 bg-amber-50"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <div>
                <p className="text-sm font-bold">Demo ma'lumotlarni tiklash</p>
                <p
                  className={`text-xs ${
                    isDark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  Boshlang'ich tranzaksiya, byudjet, maqsad va qarzlarni qayta
                  yuklaydi.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onResetDemo}
              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
            >
              Demo rejimga qaytarish
            </button>
          </div>

          <div
            className={`space-y-3 rounded-2xl border p-4 ${
              isDark
                ? "border-rose-500/25 bg-rose-500/5"
                : "border-rose-200 bg-rose-50"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <div>
                <p className="text-sm font-bold text-rose-500">
                  Barcha ma'lumotlarni tozalash
                </p>
                <p
                  className={`text-xs ${
                    isDark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  Hamma yozuvlar nolga tushiriladi.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Tozalash</span>
            </button>
          </div>
        </div>
      </div>

      {confirmClear && (
        <div
          onClick={() => setConfirmClear(false)}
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
            <h3 className="mt-4 text-lg font-extrabold">
              Hamma narsa o'chirilsinmi?
            </h3>
            <p
              className={`mt-1.5 text-sm ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Bu amalni orqaga qaytarib bo'lmaydi. Oldin JSON eksport qilib
              olish tavsiya etiladi.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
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
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/25 transition hover:from-rose-500 hover:to-red-500"
              >
                Ha, tozalansin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}