function escapeCsvValue(value) {
  const text = String(value ?? "");
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function exportTransactionsCsv(transactions, settings = {}) {
  const currency = settings.currency || "USD";
  const rate = Number(settings.usdRate) > 0 ? Number(settings.usdRate) : 12800;

  const headers = [
    "ID",
    "Sana",
    "Nomi",
    "Turi",
    "Kategoriya",
    "To'lov usuli",
    `Summa (${currency})`,
    "Qayerga ishlatildi / Izoh",
  ];

  const rows = transactions.map((item) => {
    const rawAmount = Number(item.amount) || 0;
    const finalAmount =
      currency === "UZS" ? Math.round(rawAmount * rate) : rawAmount;
    const typeLabel = item.type === "income" ? "Kirim" : "Chiqim";

    return [
      item.id,
      item.date,
      item.title,
      typeLabel,
      item.category,
      item.paymentMethod || "",
      finalAmount,
      item.note || "",
    ]
      .map(escapeCsvValue)
      .join(",");
  });

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.setAttribute("download", `my-pro-hisobot-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}