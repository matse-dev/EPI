import "server-only";

import { loadEnergyDelivered } from "../loaders/energyDeliveredLoader";

export async function getEnergyDeliveryDataQuality() {
  const records = await loadEnergyDelivered();

  const daily = new Map<
    string,
    {
      readings: number;
      meters: Set<string>;
      intervals: Set<string>;
      energyKWh: number;
    }
  >();

  for (const row of records) {
    const date = row.ReadingDateTime.slice(0, 10);

    if (!daily.has(date)) {
      daily.set(date, {
        readings: 0,
        meters: new Set<string>(),
        intervals: new Set<string>(),
        energyKWh: 0,
      });
    }

    const item = daily.get(date)!;

    item.readings++;
    item.meters.add(row.MeterID);
    item.intervals.add(row.ReadingDateTime);
    item.energyKWh += row.EnergyDeliveredKWh;
  }

  const results = [...daily.entries()]
    .map(([date, item]) => ({
      date,
      readings: item.readings,
      meterCount: item.meters.size,
      intervalCount: item.intervals.size,
      expectedIntervals: 48,
      energyMWh: item.energyKWh / 1000,
      completeDay: item.intervals.size === 48,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    totalDays: results.length,

    completeDays: results.filter(
      (row) => row.completeDay
    ).length,

    incompleteDays: results.filter(
      (row) => !row.completeDay
    ),

    results,
  };
}