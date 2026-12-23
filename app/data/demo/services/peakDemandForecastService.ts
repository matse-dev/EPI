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

export async function getPeakDemandForecast(
  forecastDays = 30,
  filters: PeakDemandForecastFilters = {}
): Promise<PeakDemandForecastRecord[]> {
  const records = await loadConsumption();

  const filteredRecords = records.filter(
    (row) =>
      matches(filters.regions, row.Province) &&
      matches(filters.zones, row.Town) &&
      matches(filters.transformers, row.TransformerID) &&
      matches(filters.meters, row.MeterID) &&
      row.DemandKW !== null &&
      Number.isFinite(row.DemandKW) &&
      row.DemandKW >= 0
  );

  // Group demand by timestamp.
  // Sum simultaneous customer demand where readings exist.
  const intervalDemand = new Map<string, number>();

  for (const row of filteredRecords) {
    const timestamp = row.ReadingDateTime;

    intervalDemand.set(
      timestamp,
      (intervalDemand.get(timestamp) ?? 0) +
        Number(row.DemandKW)
    );
  }

  // Determine the highest observed simultaneous demand per day.
  const dailyPeaks = new Map<string, number>();

  for (const [timestamp, demandKW] of intervalDemand) {
    const date = timestamp.slice(0, 10);

    dailyPeaks.set(
      date,
      Math.max(dailyPeaks.get(date) ?? 0, demandKW)
    );
  }

  const history = [...dailyPeaks.entries()]
    .map(([date, peakKW]) => ({
      date,
      peakKW,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (history.length < 7) {
    return [];
  }

  const recentHistory = history.slice(-7);

  const averagePeakKW =
    recentHistory.reduce(
      (sum, row) => sum + row.peakKW,
      0
    ) / recentHistory.length;

  const lastDate = history[history.length - 1].date;

  const forecasts: PeakDemandForecastRecord[] = [];

  for (let day = 1; day <= forecastDays; day++) {
    const date = new Date(`${lastDate}T00:00:00Z`);

    date.setUTCDate(date.getUTCDate() + day);

    forecasts.push({
      ForecastDate: date.toISOString().slice(0, 10),
      PeakDemandForecastMW: averagePeakKW / 1000,
      Method: "7-Day Moving Average",
      HistoricalDays: recentHistory.length,
      DataCoverage: "Observed simultaneous readings only",
    });
  }

  return forecasts;
}