import "server-only";

import { loadEnergyDelivered } from "../loaders/energyDeliveredLoader";

export interface EnergyForecastRecord {
  ForecastDate: string;
  EnergyDeliveredForecastMWh: number;
  Method: string;
  HistoricalDays: number;
}

export async function getEnergyForecastBaseline(
  forecastDays = 30
): Promise<EnergyForecastRecord[]> {
  const records = await loadEnergyDelivered();

  const dailyTotals = new Map<
    string,
    {
      energyKWh: number;
      intervals: Set<string>;
    }
  >();

  for (const row of records) {
    const date = row.ReadingDateTime.slice(0, 10);

    if (!dailyTotals.has(date)) {
      dailyTotals.set(date, {
        energyKWh: 0,
        intervals: new Set(),
      });
    }

    const day = dailyTotals.get(date)!;

    day.energyKWh += row.EnergyDeliveredKWh;
    day.intervals.add(row.ReadingDateTime);
  }

  // Only use complete days with 48 intervals.
  const history = [...dailyTotals.entries()]
    .filter(([, day]) => day.intervals.size === 48)
    .map(([date, day]) => ({
      date,
      energyKWh: day.energyKWh,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (history.length < 7) {
    throw new Error(
      "At least 7 complete historical days are required."
    );
  }

  const recentHistory = history.slice(-7);

  const averageDailyEnergy =
    recentHistory.reduce(
      (sum, row) => sum + row.energyKWh,
      0
    ) / recentHistory.length;

  // Forecast from the latest complete historical day.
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