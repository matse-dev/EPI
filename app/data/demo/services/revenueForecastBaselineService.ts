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

export interface AnnualRevenueForecastRecord {
  ForecastYear: number;
  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;

  Province: string;
  Town: string;

  RevenueForecast: number;

  Method: string;
  HistoricalMonths: number;
  DataCoverage: string;
}

interface MonthlyRevenueRecord {
  Month: string;
  Province: string;
  Town: string;
  Revenue: number;
}

interface RevenueLocation {
  Province: string;
  Town: string;
}

function parseCurrency(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const text = String(value ?? "")
    .replace(/R/gi, "")
    .replace(/\s/g, "")
    .trim();

  if (!text) {
    return 0;
  }

  // South African currency:
  // R 1 337,7 -> 1337.7
  // R 1,337.70 -> 1337.70

  let cleaned = text;

  if (
    cleaned.includes(",") &&
    cleaned.includes(".")
  ) {
    if (
      cleaned.lastIndexOf(",") >
      cleaned.lastIndexOf(".")
    ) {
      cleaned = cleaned
        .replace(/\./g, "")
        .replace(",", ".");
    } else {
      cleaned = cleaned.replace(/,/g, "");
    }
  } else if (cleaned.includes(",")) {
    cleaned = cleaned.replace(",", ".");
  }

  const parsed = Number(cleaned);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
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

function normalise(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function round(
  value: number,
  decimals = 2
): number {
  return Number(value.toFixed(decimals));
}

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseDate(value: string): Date {
  const date = new Date(
    `${value}T00:00:00Z`
  );

  if (
    Number.isNaN(date.getTime()) ||
    dateOnly(date) !== value
  ) {
    throw new Error(
      `Invalid forecast date: ${value}`
    );
  }

  return date;
}

function addYears(
  value: string,
  years: number
): string {
  const date = parseDate(value);

  const year =
    date.getUTCFullYear() + years;

  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  const lastDay = new Date(
    Date.UTC(year, month + 1, 0)
  ).getUTCDate();

  return dateOnly(
    new Date(
      Date.UTC(
        year,
        month,
        Math.min(day, lastDay)
      )
    )
  );
}

function addDays(
  value: string,
  days: number
): string {
  const date = parseDate(value);

  date.setUTCDate(
    date.getUTCDate() + days
  );

  return dateOnly(date);
}

function daysBetween(
  start: string,
  end: string
): number {
  const startDate = parseDate(start);
  const endDate = parseDate(end);

  return Math.round(
    (
      endDate.getTime() -
      startDate.getTime()
    ) / 86400000
  );
}

// =====================================================
// EXISTING MONTHLY REVENUE BASELINE
// =====================================================

export async function getRevenueForecastBaseline(
  forecastMonths = 12,
  filters: RevenueForecastFilters = {}
): Promise<RevenueForecastRecord[]> {
  const records = await loadRevenue();

  const filteredRecords = records.filter(
    (row) =>
      matches(
        filters.regions,
        String(row.Province ?? "")
      ) &&
      matches(
        filters.zones,
        String(row.Town ?? "")
      ) &&
      matches(
        filters.transformers,
        String(row.TransformerID ?? "")
      ) &&
      matches(
        filters.meters,
        String(row.MeterID ?? "")
      ) &&
      matches(
        filters.tariffs,
        String(row.TariffCode ?? "")
      )
  );

  const monthlyTotals = new Map<
    string,
    number
  >();

  for (const row of filteredRecords) {
    const month = String(
      row.BillingMonth ?? ""
    ).trim();

    if (!/^\d{4}-\d{2}$/.test(month)) {
      continue;
    }

    const revenue = parseCurrency(
      row.RevenueAmount
    );

    monthlyTotals.set(
      month,
      (monthlyTotals.get(month) ?? 0) +
        revenue
    );
  }

  const history = [
    ...monthlyTotals.entries(),
  ]
    .map(([month, revenue]) => ({
      month,
      revenue,
    }))
    .sort(
      (a, b) =>
        a.month.localeCompare(b.month)
    );

  if (history.length < 3) {
    return [];
  }

  const recentHistory =
    history.slice(-3);

  const averageMonthlyRevenue =
    recentHistory.reduce(
      (sum, row) =>
        sum + row.revenue,
      0
    ) / recentHistory.length;

  const lastMonth =
    history[history.length - 1].month;

  const forecasts: RevenueForecastRecord[] = [];

  for (
    let i = 1;
    i <= forecastMonths;
    i++
  ) {
    const date = new Date(
      `${lastMonth}-01T00:00:00Z`
    );

    date.setUTCMonth(
      date.getUTCMonth() + i
    );

    forecasts.push({
      ForecastMonth:
        date.toISOString().slice(0, 7),

      RevenueForecast:
        averageMonthlyRevenue,

      Method:
        "3-Month Moving Average",

      HistoricalMonths:
        recentHistory.length,
    });
  }

  return forecasts;
}

// =====================================================
// ANNUAL REVENUE FORECAST BY LOCATION
// =====================================================

export async function getAnnualRevenueForecast(
  forecastStartDate: string,
  forecastYears: number
): Promise<AnnualRevenueForecastRecord[]> {
  if (
    !Number.isInteger(forecastYears) ||
    forecastYears < 1 ||
    forecastYears > 5
  ) {
    throw new Error(
      "Forecast years must be between 1 and 5."
    );
  }

  parseDate(forecastStartDate);

  const revenueRecords =
    await loadRevenue();

  const monthlyMap = new Map<
    string,
    MonthlyRevenueRecord
  >();

  for (const row of revenueRecords) {
    const month = String(
      row.BillingMonth ?? ""
    ).trim();

    const province = String(
      row.Province ?? ""
    ).trim();

    const town = String(
      row.Town ?? ""
    ).trim();

    if (
      !/^\d{4}-\d{2}$/.test(month) ||
      !province ||
      !town
    ) {
      continue;
    }

    const revenue = parseCurrency(
      row.RevenueAmount
    );

    const key = JSON.stringify([
      month,
      normalise(province),
      normalise(town),
    ]);

    const existing =
      monthlyMap.get(key);

    if (existing) {
      existing.Revenue += revenue;
    } else {
      monthlyMap.set(key, {
        Month: month,
        Province: province,
        Town: town,
        Revenue: revenue,
      });
    }
  }

  const locationMap = new Map<
    string,
    {
      Location: RevenueLocation;
      History: MonthlyRevenueRecord[];
    }
  >();

  for (const row of monthlyMap.values()) {
    const key = JSON.stringify([
      normalise(row.Province),
      normalise(row.Town),
    ]);

    if (!locationMap.has(key)) {
      locationMap.set(key, {
        Location: {
          Province: row.Province,
          Town: row.Town,
        },
        History: [],
      });
    }

    locationMap.get(key)!.History.push(
      row
    );
  }

  const forecasts:
    AnnualRevenueForecastRecord[] = [];

  for (const group of locationMap.values()) {
    const history = group.History.sort(
      (a, b) =>
        a.Month.localeCompare(b.Month)
    );

    // Do not invent revenue for locations
    // with insufficient monthly history.
    if (history.length < 3) {
      continue;
    }

    const recentHistory =
      history.slice(-3);

    const averageMonthlyRevenue =
      recentHistory.reduce(
        (sum, row) =>
          sum + row.Revenue,
        0
      ) / recentHistory.length;

    // A baseline estimate, not an ML forecast.
    const averageDailyRevenue =
      averageMonthlyRevenue /
      (365.25 / 12);

    for (
      let year = 1;
      year <= forecastYears;
      year++
    ) {
      const periodStart = addYears(
        forecastStartDate,
        year - 1
      );

      const periodEnd = addDays(
        addYears(
          forecastStartDate,
          year
        ),
        -1
      );

      const days =
        daysBetween(
          periodStart,
          periodEnd
        ) + 1;

      forecasts.push({
        ForecastYear: year,

        ForecastPeriodStart:
          periodStart,

        ForecastPeriodEnd:
          periodEnd,

        Province:
          group.Location.Province,

        Town:
          group.Location.Town,

        RevenueForecast:
          round(
            averageDailyRevenue * days
          ),

        Method:
          "3-Month Revenue Moving Average Annualised",

        HistoricalMonths:
          recentHistory.length,

        DataCoverage:
          "Historical billing records",
      });
    }
  }

  return forecasts;
}