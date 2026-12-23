import "server-only";

import { getEnergyDeliveredGeography } from "./energyDeliveredGeographyService";

export interface EnergyForecastFilters {
  regions?: string[];
  zones?: string[];
  substations?: string[];
  feeders?: string[];
}

export interface EnergyForecastRecord {
  ForecastDate: string;
  EnergyDeliveredForecastMWh: number;
  Method: string;
  HistoricalDays: number;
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

export async function getEnergyForecastBaseline(
  forecastDays = 30,
  filters: EnergyForecastFilters = {}
): Promise<EnergyForecastRecord[]> {
  const { records } = await getEnergyDeliveredGeography();

  const hasGeographicFilters =
    (filters.regions?.length ?? 0) > 0 ||
    (filters.zones?.length ?? 0) > 0 ||
    (filters.substations?.length ?? 0) > 0 ||
    (filters.feeders?.length ?? 0) > 0;

  // Preserve the original network-wide forecast
  // when no geographic filters are selected.
  const filteredRecords = records.filter((row) => {
    if (!hasGeographicFilters) {
      return true;
    }

    return (
      row.HierarchyMatched &&
      matches(filters.regions, row.Province) &&
      matches(filters.zones, row.Town) &&
      matches(filters.substations, row.SubstationID) &&
      matches(filters.feeders, row.FeederID)
    );
  });

  const dailyTotals = new Map<
    string,
    {
      energyKWh: number;
      intervals: Set<string>;
    }
  >();

  for (const row of filteredRecords) {
    const date = row.ReadingDateTime.slice(0, 10);

    if (!dailyTotals.has(date)) {
      dailyTotals.set(date, {
        energyKWh: 0,
        intervals: new Set<string>(),
      });
    }

    const day = dailyTotals.get(date)!;

    day.energyKWh += row.EnergyDeliveredKWh;
    day.intervals.add(row.ReadingDateTime);
  }

  // Exclude incomplete days.
  const history = [...dailyTotals.entries()]
    .filter(([, day]) => day.intervals.size === 48)
    .map(([date, day]) => ({
      date,
      energyKWh: day.energyKWh,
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

  const forecasts: EnergyForecastRecord[] = [];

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

      EnergyDeliveredForecastMWh:
        averageDailyEnergy / 1000,

      Method: "7-Day Moving Average",

      HistoricalDays: recentHistory.length,
    });
  }

  return forecasts;
}