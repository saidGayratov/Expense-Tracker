const MONTH_NAMES = [
  "Yan",
  "Fev",
  "Mar",
  "Apr",
  "May",
  "Iyn",
  "Iyl",
  "Avg",
  "Sen",
  "Okt",
  "Noy",
  "Dek",
];

export const DATE_RANGE_OPTIONS = [
  { id: "all", label: "Barchasi" },
  { id: "today", label: "Bugun" },
  { id: "week", label: "7 kun" },
  { id: "month", label: "Shu oy" },
  { id: "lastMonth", label: "O'tgan oy" },
];

function toLocalIso(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatMoney(amountUsd, settings = {}) {
  const currency = settings.currency || "USD";
  if (settings.hideBalances) {
    return currency === "UZS" ? "•••••• so'm" : "$••••";
  }

  const value = Number(amountUsd) || 0;
  const rate = Number(settings.usdRate) > 0 ? Number(settings.usdRate) : 12800;

  if (currency === "UZS") {
    const converted = Math.round(value * rate);
    const formatted = Math.abs(converted)
      .toLocaleString("en-US")
      .replace(/,/g, " ");
    return `${converted < 0 ? "-" : ""}${formatted} so'm`;
  }

  const formatted = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: Math.abs(value) % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? "-" : ""}$${formatted}`;
}

export function formatDate(dateString) {
  if (!dateString) {
    return "";
  }

  const parts = String(dateString).split("-");
  if (parts.length !== 3) {
    return dateString;
  }

  const year = parts[0];
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);

  if (monthIndex < 0 || monthIndex > 11 || Number.isNaN(day)) {
    return dateString;
  }

  return `${day} ${MONTH_NAMES[monthIndex]} ${year}`;
}

export function getMonthLabel(monthKey) {
  const parts = String(monthKey).split("-");
  if (parts.length !== 2) {
    return monthKey;
  }

  const monthIndex = Number(parts[1]) - 1;
  if (monthIndex < 0 || monthIndex > 11) {
    return monthKey;
  }

  return `${MONTH_NAMES[monthIndex]} ${parts[0]}`;
}

export function getTodayIso() {
  return toLocalIso(new Date());
}

export function isDateInRange(dateString, range) {
  if (!range || range === "all") {
    return true;
  }

  if (!dateString) {
    return false;
  }

  const now = new Date();
  const today = toLocalIso(now);

  if (range === "today") {
    return dateString === today;
  }

  if (range === "week") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    const startIso = toLocalIso(start);
    return dateString >= startIso && dateString <= today;
  }

  if (range === "month") {
    return String(dateString).slice(0, 7) === today.slice(0, 7);
  }

  if (range === "lastMonth") {
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevKey = toLocalIso(prev).slice(0, 7);
    return String(dateString).slice(0, 7) === prevKey;
  }

  return true;
}