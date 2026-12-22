import "server-only";

import { loadEnergyDelivered } from "../loaders/energyDeliveredLoader";

export async function validateEnergyForecastBaseline() {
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
        intervals: new Set<string>(),
      });
    }

    const day = dailyTotals.get(date)!;

    day.energyKWh += row.EnergyDeliveredKWh;
    day.intervals.add(row.ReadingDateTime);
  }

  // Exclude days without all 48 half-hour intervals.
  const history = [...dailyTotals.entries()]
    .filter(([, day]) => day.intervals.size === 48)
    .map(([date, day]) => ({
      date,
      energyKWh: day.energyKWh,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (history.length < 14) {
    throw new Error(
      "At least 14 complete historical days are required for validation."
    );
  }

  const results: {
    date: string;
    actualMWh: number;
    forecastMWh: number;
    absoluteErrorMWh: number;
  }[] = [];

  // Walk-forward validation using the previous 7 complete days.
  for (let i = 7; i < history.length; i++) {
    const previous = history.slice(i - 7, i);

    const forecast =
      previous.reduce(
        (sum, row) => sum + row.energyKWh,
        0
      ) / previous.length;

    const actual = history[i].energyKWh;

    results.push({
      date: history[i].date,
      actualMWh: actual / 1000,
      forecastMWh: forecast / 1000,
      absoluteErrorMWh: Math.abs(actual - forecast) / 1000,
    });
  }

  const totalActual = results.reduce(
    (sum, row) => sum + row.actualMWh,
    0
  );

  const totalAbsoluteError = results.reduce(
    (sum, row) => sum + row.absoluteErrorMWh,
    0
  );

  const wape =
    totalActual > 0
      ? (totalAbsoluteError / totalActual) * 100
      : null;

  return {
    method: "7-Day Moving Average",
    validationDays: results.length,
    completeHistoricalDays: history.length,
    wapePercent: wape,
    results,
  };
}