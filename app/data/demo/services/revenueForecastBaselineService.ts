import "server-only";

import { loadRevenue } from "../loaders/revenueLoader";

export interface RevenueForecastFilters {
  regions?: string[];
  zones?: string[];
  transformers?: string[];
  meters?: string[];
  tariffs?: string[];
}

export interface RevenueForecastRecord {
  ForecastMonth: string;
  RevenueForecast: number;
  Method: string;
  HistoricalMonths: number;
}

function parseCurrency(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const cleaned = String(value ?? "")
    .replace(/[R\s]/g, "")
    .replace(",", ".");

  const parsed = Number(cleaned);

  return Number.isFinite(parsed) ? parsed : 0;
}

function matches(
  selected: string[] | undefined,
  value: string
): boolean {
  return (
    !selected ||
    selected.length === 0 ||
    selected.includes(value)
  );
}

export async function getRevenueForecastBaseline(
  forecastMonths = 12,
  filters: RevenueForecastFilters = {}
): Promise<RevenueForecastRecord[]> {
  const records = await loadRevenue();

  const filteredRecords = records.filter(
    (row) =>
      matches(filters.regions, String(row.Province ?? "")) &&
      matches(filters.zones, String(row.Town ?? "")) &&
      matches(
        filters.transformers,
        String(row.TransformerID ?? "")
      ) &&
      matches(filters.meters, String(row.MeterID ?? "")) &&
      matches(filters.tariffs, String(row.TariffCode ?? ""))
  );

  const monthlyTotals = new Map<string, number>();

  for (const row of filteredRecords) {
    const month = String(row.BillingMonth ?? "").trim();

    if (!/^\d{4}-\d{2}$/.test(month)) {
      continue;
    }

    const revenue = parseCurrency(row.RevenueAmount);

    monthlyTotals.set(
      month,
      (monthlyTotals.get(month) ?? 0) + revenue
    );
  }

  const history = [...monthlyTotals.entries()]
    .map(([month, revenue]) => ({
      month,
      revenue,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));

  if (history.length < 3) {
    return [];
  }

  const recentHistory = history.slice(-3);

  const averageMonthlyRevenue =
    recentHistory.reduce(
      (sum, row) => sum + row.revenue,
      0
    ) / recentHistory.length;

  const lastMonth = history[history.length - 1].month;

  const forecasts: RevenueForecastRecord[] = [];

  for (let i = 1; i <= forecastMonths; i++) {
    const date = new Date(
      `${lastMonth}-01T00:00:00Z`
    );

    date.setUTCMonth(
      date.getUTCMonth() + i
    );

    forecasts.push({
      ForecastMonth: date
        .toISOString()
        .slice(0, 7),

      RevenueForecast: averageMonthlyRevenue,

      Method: "3-Month Moving Average",

      HistoricalMonths: recentHistory.length,
    });
  }

  return forecasts;
}