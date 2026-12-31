import "server-only";

import { loadConsumption } from "../loaders/consumptionLoader";

export interface PeakDemandForecastFilters {
  regions?: string[];
  zones?: string[];
  transformers?: string[];
  meters?: string[];
}

export interface PeakDemandForecastRecord {
  ForecastDate: string;
  PeakDemandForecastMW: number;
  Method: string;
  HistoricalDays: number;
  DataCoverage: string;
}

export interface AnnualPeakDemandForecastRecord {
  ForecastYear: number;
  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;

  Province: string;
  Town: string;

  PeakDemandForecastMW: number;

  Method: string;
  HistoricalDays: number;
  DataCoverage: string;
}

interface DailyPeakRecord {
  Date: string;
  Province: string;
  Town: string;
  PeakKW: number;
}

const MAX_FORECAST_YEARS = 5;
const MIN_HISTORY_DAYS = 7;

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
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function round(
  value: number,
  decimals = 4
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
    !Number.isFinite(date.getTime()) ||
    dateOnly(date) !== value
  ) {
    throw new Error(
      `Invalid forecast date: ${value}`
    );
  }

  return date;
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

function addYears(
  value: string,
  years: number
): string {
  const date = parseDate(value);

  const year =
    date.getUTCFullYear() + years;

  const month =
    date.getUTCMonth();

  const day =
    date.getUTCDate();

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

// =====================================================
// EXISTING DAILY PEAK DEMAND FORECAST
// =====================================================

export async function getPeakDemandForecast(
  forecastDays = 30,
  filters: PeakDemandForecastFilters = {}
): Promise<PeakDemandForecastRecord[]> {
  const records = await loadConsumption();

  const filteredRecords = records.filter(
    (row) =>
      matches(
        filters.regions,
        row.Province
      ) &&
      matches(
        filters.zones,
        row.Town
      ) &&
      matches(
        filters.transformers,
        row.TransformerID
      ) &&
      matches(
        filters.meters,
        row.MeterID
      ) &&
      row.DemandKW !== null &&
      Number.isFinite(row.DemandKW) &&
      row.DemandKW >= 0
  );

  // Sum simultaneous customer demand.

  const intervalDemand = new Map<
    string,
    number
  >();

  for (const row of filteredRecords) {
    const timestamp =
      row.ReadingDateTime;

    intervalDemand.set(
      timestamp,
      (intervalDemand.get(timestamp) ?? 0) +
        Number(row.DemandKW)
    );
  }

  // Determine daily simultaneous peaks.

  const dailyPeaks = new Map<
    string,
    number
  >();

  for (
    const [timestamp, demandKW]
    of intervalDemand
  ) {
    const date =
      timestamp.slice(0, 10);

    dailyPeaks.set(
      date,
      Math.max(
        dailyPeaks.get(date) ?? 0,
        demandKW
      )
    );
  }

  const history = [
    ...dailyPeaks.entries(),
  ]
    .map(([date, peakKW]) => ({
      date,
      peakKW,
    }))
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date)
    );

  if (
    history.length <
    MIN_HISTORY_DAYS
  ) {
    return [];
  }

  const recentHistory =
    history.slice(-7);

  const averagePeakKW =
    recentHistory.reduce(
      (sum, row) =>
        sum + row.peakKW,
      0
    ) / recentHistory.length;

  const lastDate =
    history[history.length - 1].date;

  const forecasts:
    PeakDemandForecastRecord[] = [];

  for (
    let day = 1;
    day <= forecastDays;
    day++
  ) {
    const date = addDays(
      lastDate,
      day
    );

    forecasts.push({
      ForecastDate: date,

      PeakDemandForecastMW:
        averagePeakKW / 1000,

      Method:
        "7-Day Moving Average",

      HistoricalDays:
        recentHistory.length,

      DataCoverage:
        "Observed simultaneous readings only",
    });
  }

  return forecasts;
}

// =====================================================
// BUILD DAILY PEAKS BY LOCATION
// =====================================================

async function getDailyLocationPeaks(): Promise<
  DailyPeakRecord[]
> {
  const records = await loadConsumption();

  // First aggregate demand at each timestamp,
  // separately for every province and town.

  const intervalMap = new Map<
    string,
    {
      Date: string;
      Province: string;
      Town: string;
      DemandKW: number;
    }
  >();

  for (const row of records) {
    if (
      !row.Province ||
      !row.Town ||
      !row.ReadingDateTime ||
      row.DemandKW === null ||
      !Number.isFinite(row.DemandKW) ||
      row.DemandKW < 0
    ) {
      continue;
    }

    const date =
      row.ReadingDateTime.slice(0, 10);

    const key = JSON.stringify([
      normalise(row.Province),
      normalise(row.Town),
      row.ReadingDateTime,
    ]);

    const existing =
      intervalMap.get(key);

    if (existing) {
      existing.DemandKW +=
        Number(row.DemandKW);
    } else {
      intervalMap.set(key, {
        Date: date,
        Province: row.Province,
        Town: row.Town,
        DemandKW:
          Number(row.DemandKW),
      });
    }
  }

  // Find the maximum simultaneous demand
  // for each location and date.

  const dailyMap = new Map<
    string,
    DailyPeakRecord
  >();

  for (const row of intervalMap.values()) {
    const key = JSON.stringify([
      normalise(row.Province),
      normalise(row.Town),
      row.Date,
    ]);

    const existing =
      dailyMap.get(key);

    if (existing) {
      existing.PeakKW = Math.max(
        existing.PeakKW,
        row.DemandKW
      );
    } else {
      dailyMap.set(key, {
        Date: row.Date,
        Province: row.Province,
        Town: row.Town,
        PeakKW: row.DemandKW,
      });
    }
  }

  return [...dailyMap.values()];
}

// =====================================================
// ANNUAL PEAK DEMAND FORECAST
// =====================================================

export async function getAnnualPeakDemandForecast(
  forecastStartDate: string,
  forecastYears: number
): Promise<AnnualPeakDemandForecastRecord[]> {
  if (
    !Number.isInteger(forecastYears) ||
    forecastYears < 1 ||
    forecastYears >
      MAX_FORECAST_YEARS
  ) {
    throw new Error(
      "Forecast years must be between 1 and 5."
    );
  }

  parseDate(forecastStartDate);

  const dailyPeaks =
    await getDailyLocationPeaks();

  const locationMap = new Map<
    string,
    {
      Province: string;
      Town: string;
      History: DailyPeakRecord[];
    }
  >();

  for (const row of dailyPeaks) {
    const key = JSON.stringify([
      normalise(row.Province),
      normalise(row.Town),
    ]);

    if (!locationMap.has(key)) {
      locationMap.set(key, {
        Province: row.Province,
        Town: row.Town,
        History: [],
      });
    }

    locationMap.get(key)!.History.push(
      row
    );
  }

  const forecasts:
    AnnualPeakDemandForecastRecord[] = [];

  for (const location of locationMap.values()) {
    const history =
      location.History.sort(
        (a, b) =>
          a.Date.localeCompare(b.Date)
      );

    if (
      history.length <
      MIN_HISTORY_DAYS
    ) {
      continue;
    }

    const recentHistory =
      history.slice(-7);

    const averagePeakKW =
      recentHistory.reduce(
        (sum, row) =>
          sum + row.PeakKW,
        0
      ) / recentHistory.length;

    const forecastMW =
      round(
        averagePeakKW / 1000,
        4
      );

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

      forecasts.push({
        ForecastYear: year,

        ForecastPeriodStart:
          periodStart,

        ForecastPeriodEnd:
          periodEnd,

        Province:
          location.Province,

        Town:
          location.Town,

        PeakDemandForecastMW:
          forecastMW,

        Method:
          "7-Day Average Daily Peak Baseline",

        HistoricalDays:
          recentHistory.length,

        DataCoverage:
          "Observed simultaneous demand readings",
      });
    }
  }

  return forecasts;
}