import "server-only";

import { loadConsumption } from "../loaders/consumptionLoader";

export interface ConsumptionForecastFilters {
  regions?: string[];
  zones?: string[];
  transformers?: string[];
  meters?: string[];
}

export interface ConsumptionForecastRecord {
  ForecastDate: string;
  EnergyConsumptionForecastMWh: number;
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

export async function getEnergyConsumptionForecastBaseline(
  forecastDays = 30,
  filters: ConsumptionForecastFilters = {}
): Promise<ConsumptionForecastRecord[]> {
  const records = await loadConsumption();

  const filteredRecords = records.filter(
    (row) =>
      matches(filters.regions, row.Province) &&
      matches(filters.zones, row.Town) &&
      matches(filters.transformers, row.TransformerID) &&
      matches(filters.meters, row.MeterID)
  );

  const dailyTotals = new Map<string, number>();

  for (const row of filteredRecords) {
    const date = row.ReadingDateTime.slice(0, 10);

    dailyTotals.set(
      date,
      (dailyTotals.get(date) ?? 0) + row.kWh
    );
  }

  const history = [...dailyTotals.entries()]
    .map(([date, energyKWh]) => ({
      date,
      energyKWh,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (history.length < 7) {
    return [];
  }

  const recentHistory = history.slice(-7);

  const averageDailyEnergy =
    recentHistory.reduce(
      (sum, row) => sum + row.energyKWh,
      0
    ) / recentHistory.length;

  const lastDate = history[history.length - 1].date;

  const forecasts: ConsumptionForecastRecord[] = [];

  for (let day = 1; day <= forecastDays; day++) {
    const forecastDate = new Date(
      `${lastDate}T00:00:00Z`
    );

    forecastDate.setUTCDate(
      forecastDate.getUTCDate() + day
    );

    forecasts.push({
      ForecastDate: forecastDate
        .toISOString()
        .slice(0, 10),

      EnergyConsumptionForecastMWh:
        averageDailyEnergy / 1000,

      Method: "7-Day Moving Average",

      HistoricalDays: recentHistory.length,

      DataCoverage: "Recorded daily readings only",
    });
  }

  return forecasts;
}