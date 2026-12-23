import "server-only";

import { getEnergyDeliveredGeography } from "./energyDeliveredGeographyService";
import { loadConsumption } from "../loaders/consumptionLoader";
import { loadMeters } from "../loaders/meterLoader";
import { loadHierarchy } from "../loaders/hierarchyLoader";

export interface ForecastComparisonFilters {
  regions?: string[];
  zones?: string[];
  substations?: string[];
  feeders?: string[];
  transformers?: string[];
  meters?: string[];
}

export interface ForecastVsActualRecord {
  date: string;
  actual: number;
  forecast: number;
  variance: number;
  variancePercent: number | null;
}

export interface ForecastVsActualResult {
  metric: string;
  unit: string;
  method: string;
  data: ForecastVsActualRecord[];
}

interface HierarchyRecord {
  FeederID: string;
  SubstationID: string;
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

function calculateComparison(
  history: {
    date: string;
    value: number;
  }[],
  requireConsecutiveDays = true
): ForecastVsActualRecord[] {
  const comparison: ForecastVsActualRecord[] = [];

  for (let i = 7; i < history.length; i++) {
    const previous = history.slice(i - 7, i);
    const current = history[i];

    if (requireConsecutiveDays) {
      const currentTime = Date.parse(
        `${current.date}T00:00:00Z`
      );

      const consecutive = previous.every((row, index) => {
        const expectedTime =
          currentTime -
          (7 - index) * 24 * 60 * 60 * 1000;

        return (
          Date.parse(`${row.date}T00:00:00Z`) ===
          expectedTime
        );
      });

      if (!consecutive) {
        continue;
      }
    }

    const forecast =
      previous.reduce(
        (sum, row) => sum + row.value,
        0
      ) / previous.length;

    const actual = current.value;
    const variance = actual - forecast;

    const variancePercent =
      actual !== 0
        ? (variance / actual) * 100
        : null;

    comparison.push({
      date: current.date,
      actual,
      forecast,
      variance,
      variancePercent,
    });
  }

  return comparison;
}

// ======================================================
// ENERGY DELIVERED
// ======================================================

export async function getEnergyDeliveredForecastVsActual(
  filters: ForecastComparisonFilters = {}
): Promise<ForecastVsActualResult> {
  const { records } = await getEnergyDeliveredGeography();

  const hasFilters = Object.values(filters).some(
    (values) => values && values.length > 0
  );

  const filteredRecords = records.filter((row) => {
    if (!hasFilters) {
      return true;
    }

    return (
      row.HierarchyMatched &&
      matches(filters.regions, row.Province) &&
      matches(filters.zones, row.Town) &&
      matches(filters.substations, row.SubstationID) &&
      matches(filters.feeders, row.FeederID) &&
      matches(filters.transformers, row.TransformerID) &&
      matches(filters.meters, row.MeterID)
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
    if (
      !Number.isFinite(row.EnergyDeliveredKWh) ||
      row.EnergyDeliveredKWh < 0
    ) {
      continue;
    }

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

  const history = [...dailyTotals.entries()]
    .filter(([, day]) => day.intervals.size === 48)
    .map(([date, day]) => ({
      date,
      value: day.energyKWh / 1000,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    metric: "Energy Delivered",
    unit: "MWh",
    method: "7-Day Moving Average",
    data: calculateComparison(history),
  };
}

// ======================================================
// ENERGY CONSUMPTION
// ======================================================

export async function getEnergyConsumptionForecastVsActual(
  filters: ForecastComparisonFilters = {}
): Promise<ForecastVsActualResult> {
  const [records, meters, hierarchyData] = await Promise.all([
    loadConsumption(),
    loadMeters(),
    loadHierarchy(),
  ]);

  const hierarchy = hierarchyData as HierarchyRecord[];

  // Meter lookup
  const meterMap = new Map(
    meters.map((meter) => [meter.MeterID, meter])
  );

  // Feeder to substation lookup
  const feederMap = new Map<string, string>();

  for (const row of hierarchy) {
    if (row.FeederID) {
      feederMap.set(row.FeederID, row.SubstationID);
    }
  }

  const filteredRecords = records.filter((row) => {
    const meter = meterMap.get(row.MeterID);

    const feederID = meter?.FeederID ?? "";

    const substationID =
      feederMap.get(feederID) ?? "";

    return (
      matches(filters.regions, row.Province) &&
      matches(filters.zones, row.Town) &&
      matches(filters.substations, substationID) &&
      matches(filters.feeders, feederID) &&
      matches(filters.transformers, row.TransformerID) &&
      matches(filters.meters, row.MeterID)
    );
  });

  const dailyTotals = new Map<string, number>();

  for (const row of filteredRecords) {
    if (!Number.isFinite(row.kWh) || row.kWh < 0) {
      continue;
    }

    const date = row.ReadingDateTime.slice(0, 10);

    dailyTotals.set(
      date,
      (dailyTotals.get(date) ?? 0) + row.kWh
    );
  }

  const history = [...dailyTotals.entries()]
    .map(([date, energyKWh]) => ({
      date,
      value: energyKWh / 1000,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    metric: "Energy Consumption",
    unit: "MWh",
    method: "7-Day Moving Average",
    data: calculateComparison(history),
  };
}