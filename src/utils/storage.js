import {
  DEFAULT_SETTINGS,
  DEMO_BUDGETS,
  DEMO_DEBTS,
  DEMO_GOALS,
  DEMO_TRANSACTIONS,
} from "../data/demoData";

export const STORAGE_KEYS = {
  transactions: "mypro_transactions",
  budgets: "mypro_budgets",
  goals: "mypro_goals",
  debts: "mypro_debts",
  settings: "mypro_settings",
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

export function loadTransactions() {
  const data = readStorage(STORAGE_KEYS.transactions, DEMO_TRANSACTIONS);
  return Array.isArray(data) ? data : DEMO_TRANSACTIONS;
}

export function saveTransactions(transactions) {
  writeStorage(STORAGE_KEYS.transactions, transactions);
}

export function loadBudgets() {
  const data = readStorage(STORAGE_KEYS.budgets, DEMO_BUDGETS);
  return data && typeof data === "object" && !Array.isArray(data)
    ? data
    : DEMO_BUDGETS;
}

export function saveBudgets(budgets) {
  writeStorage(STORAGE_KEYS.budgets, budgets);
}

export function loadGoals() {
  const data = readStorage(STORAGE_KEYS.goals, DEMO_GOALS);
  return Array.isArray(data) ? data : DEMO_GOALS;
}

export function saveGoals(goals) {
  writeStorage(STORAGE_KEYS.goals, goals);
}

export function loadDebts() {
  const data = readStorage(STORAGE_KEYS.debts, DEMO_DEBTS);
  return Array.isArray(data) ? data : DEMO_DEBTS;
}

export function saveDebts(debts) {
  writeStorage(STORAGE_KEYS.debts, debts);
}

export function loadSettings() {
  const data = readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...(data || {}) };
}

export function saveSettings(settings) {
  writeStorage(STORAGE_KEYS.settings, settings);
}

export function resetToDemoData() {
  saveTransactions(DEMO_TRANSACTIONS);
  saveBudgets(DEMO_BUDGETS);
  saveGoals(DEMO_GOALS);
  saveDebts(DEMO_DEBTS);
  saveSettings(DEFAULT_SETTINGS);
  return {
    transactions: DEMO_TRANSACTIONS,
    budgets: DEMO_BUDGETS,
    goals: DEMO_GOALS,
    debts: DEMO_DEBTS,
    settings: DEFAULT_SETTINGS,
  };
}

export function clearAllData() {
  saveTransactions([]);
  saveBudgets({});
  saveGoals([]);
  saveDebts([]);
  return {
    transactions: [],
    budgets: {},
    goals: [],
    debts: [],
  };
}