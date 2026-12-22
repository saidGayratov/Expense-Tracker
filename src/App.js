import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Toast from "./components/Toast";
import TransactionModal from "./components/TransactionModal";
import Budgets from "./pages/Budgets";
import Dashboard from "./pages/Dashboard";
import Debts from "./pages/Debts";
import Goals from "./pages/Goals";
import Settings from "./pages/Settings";
import Transactions from "./pages/Transactions";
import { formatMoney } from "./utils/format";
import {
  clearAllData,
  loadBudgets,
  loadDebts,
  loadGoals,
  loadSettings,
  loadTransactions,
  resetToDemoData,
  saveBudgets,
  saveDebts,
  saveGoals,
  saveSettings,
  saveTransactions,
} from "./utils/storage";

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transactions, setTransactions] = useState(() => loadTransactions());
  const [budgets, setBudgets] = useState(() => loadBudgets());
  const [goals, setGoals] = useState(() => loadGoals());
  const [debts, setDebts] = useState(() => loadDebts());
  const [settings, setSettings] = useState(() => loadSettings());
  const [globalSearch, setGlobalSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("Barchasi");
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [presetTx, setPresetTx] = useState(null);
  const [toast, setToast] = useState(null);
  const [undoData, setUndoData] = useState(null);

  const isDark = settings.theme === "dark";

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveBudgets(budgets);
  }, [budgets]);

  useEffect(() => {
    saveGoals(goals);
  }, [goals]);

  useEffect(() => {
    saveDebts(debts);
  }, [debts]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const duration = toast.actionLabel ? 5000 : 3000;
    const timer = setTimeout(() => {
      setToast(null);
      setUndoData(null);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message, type = "success", actionLabel = "") => {
    setToast({ message, type, actionLabel, id: Date.now() });
  };

  const totalBalance = useMemo(() => {
    return transactions.reduce((sum, item) => {
      const val = Number(item.amount) || 0;
      return item.type === "income" ? sum + val : sum - val;
    }, 0);
  }, [transactions]);

  const handleOpenAddTx = () => {
    setEditingTx(null);
    setPresetTx(null);
    setTxModalOpen(true);
  };

  const handleUseTemplate = (template) => {
    setEditingTx(null);
    setPresetTx(template);
    setTxModalOpen(true);
  };

  const handleOpenEditTx = (item) => {
    setPresetTx(null);
    setEditingTx(item);
    setTxModalOpen(true);
  };

  const handleSaveTransaction = (data) => {
    if (editingTx) {
      setTransactions((prev) =>
        prev.map((item) => (item.id === data.id ? data : item))
      );
      setUndoData(null);
      showToast("Amaliyot yangilandi");
    } else {
      setTransactions((prev) => [data, ...prev]);
      setUndoData(null);
      showToast("Yangi amaliyot qo'shildi");
    }
    setTxModalOpen(false);
    setEditingTx(null);
    setPresetTx(null);
  };

  const handleDeleteTransaction = (id) => {
    const target = transactions.find((item) => item.id === id);
    if (!target) {
      return;
    }
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    setUndoData({ kind: "transaction", item: target });
    showToast("Amaliyot o'chirildi", "info", "Qaytarish");
  };

  const handleSaveBudget = (categoryId, limitUsd) => {
    setBudgets((prev) => ({ ...prev, [categoryId]: limitUsd }));
    setUndoData(null);
    showToast(`${categoryId} limiti saqlandi`);
  };

  const handleSaveGoal = (goalData, isEdit) => {
    if (isEdit) {
      setGoals((prev) =>
        prev.map((item) => (item.id === goalData.id ? goalData : item))
      );
      showToast("Maqsad yangilandi");
    } else {
      setGoals((prev) => [goalData, ...prev]);
      showToast("Yangi maqsad qo'shildi");
    }
    setUndoData(null);
  };

  const handleDeleteGoal = (id) => {
    const target = goals.find((item) => item.id === id);
    if (!target) {
      return;
    }
    setGoals((prev) => prev.filter((item) => item.id !== id));
    setUndoData({ kind: "goal", item: target });
    showToast("Maqsad o'chirildi", "info", "Qaytarish");
  };

  const handleContributeGoal = (id, amountUsd) => {
    setGoals((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              saved:
                Math.round(((Number(item.saved) || 0) + amountUsd) * 100) / 100,
            }
          : item
      )
    );
    setUndoData(null);
    showToast(`Maqsadga +${formatMoney(amountUsd, settings)} qo'shildi`);
  };

  const handleSaveDebt = (debtData, isEdit) => {
    if (isEdit) {
      setDebts((prev) =>
        prev.map((item) => (item.id === debtData.id ? debtData : item))
      );
      showToast("Qarz yozuvi yangilandi");
    } else {
      setDebts((prev) => [debtData, ...prev]);
      showToast("Yangi qarz qo'shildi");
    }
    setUndoData(null);
  };

  const handleToggleDebtSettled = (id) => {
    const target = debts.find((item) => item.id === id);
    if (!target) {
      return;
    }
    const nextState = !target.settled;
    setDebts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, settled: nextState } : item
      )
    );
    setUndoData(null);
    showToast(
      nextState ? "Qarz qaytarildi deb belgilandi" : "Qarz qayta ochildi",
      "info"
    );
  };

  const handleDeleteDebt = (id) => {
    const target = debts.find((item) => item.id === id);
    if (!target) {
      return;
    }
    setDebts((prev) => prev.filter((item) => item.id !== id));
    setUndoData({ kind: "debt", item: target });
    showToast("Qarz o'chirildi", "info", "Qaytarish");
  };

  const handleUndo = () => {
    if (!undoData) {
      return;
    }

    const { kind, item } = undoData;
    if (kind === "transaction") {
      setTransactions((prev) =>
        prev.some((entry) => entry.id === item.id) ? prev : [item, ...prev]
      );
      showToast("Amaliyot qaytarildi");
    } else if (kind === "goal") {
      setGoals((prev) =>
        prev.some((entry) => entry.id === item.id) ? prev : [item, ...prev]
      );
      showToast("Maqsad qaytarildi");
    } else if (kind === "debt") {
      setDebts((prev) =>
        prev.some((entry) => entry.id === item.id) ? prev : [item, ...prev]
      );
      showToast("Qarz yozuvi qaytarildi");
    }

    setUndoData(null);
  };

  const handleToggleCurrency = () => {
    const nextCurrency = settings.currency === "USD" ? "UZS" : "USD";
    setSettings((prev) => ({ ...prev, currency: nextCurrency }));
    setUndoData(null);
    showToast(`Valyuta ${nextCurrency} ga o'zgardi`, "info");
  };

  const handleToggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  };

  const handleTogglePrivacy = () => {
    setSettings((prev) => ({
      ...prev,
      hideBalances: !prev.hideBalances,
    }));
  };

  const handleGlobalSearch = (value) => {
    setGlobalSearch(value);
    if (value.trim() && activePage !== "transactions") {
      setActivePage("transactions");
    }
  };

  const handleSelectWallet = (method) => {
    setMethodFilter(method);
    setActivePage("transactions");
  };

  const handleResetDemo = () => {
    const fresh = resetToDemoData();
    setTransactions(fresh.transactions);
    setBudgets(fresh.budgets);
    setGoals(fresh.goals);
    setDebts(fresh.debts);
    setSettings(fresh.settings);
    setMethodFilter("Barchasi");
    setUndoData(null);
    showToast("Demo ma'lumotlar tiklandi");
  };

  const handleClearAll = () => {
    const empty = clearAllData();
    setTransactions(empty.transactions);
    setBudgets(empty.budgets);
    setGoals(empty.goals);
    setDebts(empty.debts);
    setMethodFilter("Barchasi");
    setUndoData(null);
    showToast("Barcha ma'lumotlar tozalandi", "info");
  };

  const handleImportBackup = (backup) => {
    setTransactions(backup.transactions);
    setBudgets(backup.budgets);
    setGoals(backup.goals);
    if (Array.isArray(backup.debts)) {
      setDebts(backup.debts);
    }
    if (backup.settings) {
      setSettings((prev) => ({ ...prev, ...backup.settings }));
    }
    setUndoData(null);
    showToast("Zaxira muvaffaqiyatli tiklandi");
  };

  return (
    <div
      className={`flex min-h-screen transition-colors duration-200 ${
        isDark ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isDark={isDark}
        userName={settings.userName}
        balanceLabel={formatMoney(totalBalance, settings)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activePage={activePage}
          onOpenSidebar={() => setSidebarOpen(true)}
          searchQuery={globalSearch}
          onSearchChange={handleGlobalSearch}
          settings={settings}
          onToggleCurrency={handleToggleCurrency}
          onToggleTheme={handleToggleTheme}
          onTogglePrivacy={handleTogglePrivacy}
          onAddTransaction={handleOpenAddTx}
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            {activePage === "dashboard" && (
              <Dashboard
                transactions={transactions}
                goals={goals}
                debts={debts}
                settings={settings}
                isDark={isDark}
                onNavigate={setActivePage}
                onSelectWallet={handleSelectWallet}
                onUseTemplate={handleUseTemplate}
                onAddTransaction={handleOpenAddTx}
                onEditTransaction={handleOpenEditTx}
                onDeleteTransaction={(item) => handleDeleteTransaction(item.id)}
              />
            )}

            {activePage === "transactions" && (
              <Transactions
                transactions={transactions}
                settings={settings}
                isDark={isDark}
                globalSearch={globalSearch}
                onGlobalSearchChange={setGlobalSearch}
                methodFilter={methodFilter}
                onMethodFilterChange={setMethodFilter}
                onAddTransaction={handleOpenAddTx}
                onEditTransaction={handleOpenEditTx}
                onConfirmDelete={handleDeleteTransaction}
              />
            )}

            {activePage === "budgets" && (
              <Budgets
                transactions={transactions}
                budgets={budgets}
                settings={settings}
                isDark={isDark}
                onSaveBudget={handleSaveBudget}
              />
            )}

            {activePage === "goals" && (
              <Goals
                goals={goals}
                settings={settings}
                isDark={isDark}
                onSaveGoal={handleSaveGoal}
                onDeleteGoal={handleDeleteGoal}
                onContributeGoal={handleContributeGoal}
              />
            )}

            {activePage === "debts" && (
              <Debts
                debts={debts}
                settings={settings}
                isDark={isDark}
                onSaveDebt={handleSaveDebt}
                onToggleDebtSettled={handleToggleDebtSettled}
                onDeleteDebt={handleDeleteDebt}
              />
            )}

            {activePage === "settings" && (
              <Settings
                settings={settings}
                transactions={transactions}
                budgets={budgets}
                goals={goals}
                debts={debts}
                isDark={isDark}
                onUpdateSettings={setSettings}
                onResetDemo={handleResetDemo}
                onClearAll={handleClearAll}
                onImportBackup={handleImportBackup}
                onNotify={showToast}
              />
            )}
          </div>
        </main>
      </div>

      <TransactionModal
        isOpen={txModalOpen}
        editingItem={editingTx}
        initialPreset={presetTx}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
          setPresetTx(null);
        }}
        onSave={handleSaveTransaction}
        settings={settings}
        isDark={isDark}
      />

      <Toast
        toast={toast}
        onClose={() => {
          setToast(null);
          setUndoData(null);
        }}
        onAction={undoData ? handleUndo : undefined}
      />
    </div>
  );
}