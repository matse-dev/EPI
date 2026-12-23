import "server-only";

import {
  getEnergyDeliveredForecastVsActual,
  getEnergyConsumptionForecastVsActual,
  type ForecastComparisonFilters,
} from "./forecastVsActualService";

import { loadHierarchy } from "../loaders/hierarchyLoader";
import { loadMeters } from "../loaders/meterLoader";

export type ForecastVarianceLevel =
  | "region"
  | "zone"
  | "substation"
  | "feeder"
  | "transformer"
  | "meter";

export interface ForecastVarianceFilters
  extends ForecastComparisonFilters {}

export interface MetricVariance {
  variance: number;
  actual: number;
  forecast: number;
  observations: number;
}

export interface ForecastVarianceItem {
  area: string;
  delivered: MetricVariance | null;
  consumption: MetricVariance | null;
  revenue: MetricVariance | null;
}

export interface ForecastVarianceResult {
  level: ForecastVarianceLevel;
  unit: "%";
  data: ForecastVarianceItem[];
  total: number;
  message?: string;
}

interface HierarchyRecord {
  Province: string;
  Town: string;
  SubstationID: string;
  FeederID: string;
}

const LEVELS: {
  level: ForecastVarianceLevel;
  filter: keyof ForecastComparisonFilters;
}[] = [
  { level: "region", filter: "regions" },
  { level: "zone", filter: "zones" },
  { level: "substation", filter: "substations" },
  { level: "feeder", filter: "feeders" },
  { level: "transformer", filter: "transformers" },
  { level: "meter", filter: "meters" },
];

function getDisplayLevel(
  filters: ForecastVarianceFilters
): ForecastVarianceLevel {
  let deepestIndex = -1;

  LEVELS.forEach((entry, index) => {
    if ((filters[entry.filter] ?? []).length > 0) {
      deepestIndex = index;
    }
  });

  return LEVELS[
    Math.min(deepestIndex + 1, LEVELS.length - 1)
  ].level;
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

function calculateMetricVariance(
  data: {
    actual: number;
    forecast: number;
  }[]
): MetricVariance | null {
  if (data.length === 0) return null;

  const actual = data.reduce(
    (sum, row) => sum + row.actual,
    0
  );

  const forecast = data.reduce(
    (sum, row) => sum + row.forecast,
    0
  );

  if (forecast <= 0) return null;

  return {
    variance: Number(
      (((actual - forecast) / forecast) * 100).toFixed(2)
    ),
    actual: Number(actual.toFixed(2)),
    forecast: Number(forecast.toFixed(2)),
    observations: data.length,
  };
}

export async function getForecastVarianceByHierarchy(
  filters: ForecastVarianceFilters = {}
): Promise<ForecastVarianceResult> {
  const level = getDisplayLevel(filters);

  const [hierarchyData, meters] = await Promise.all([
    loadHierarchy(),
    loadMeters(),
  ]);

  const hierarchy = hierarchyData as HierarchyRecord[];

  const feederMap = new Map<string, HierarchyRecord>();

  for (const row of hierarchy) {
    if (row.FeederID) {
      feederMap.set(row.FeederID, row);
    }
  }

  const groups = new Map<string, Set<string>>();

  for (const meter of meters) {
    const network = feederMap.get(meter.FeederID);

    if (!network) continue;

    const values = {
      region: network.Province,
      zone: network.Town,
      substation: network.SubstationID,
      feeder: meter.FeederID,
      transformer: meter.TransformerID,
      meter: meter.MeterID,
    };

    if (
      !matches(filters.regions, values.region) ||
      !matches(filters.zones, values.zone) ||
      !matches(filters.substations, values.substation) ||
      !matches(filters.feeders, values.feeder) ||
      !matches(filters.transformers, values.transformer) ||
      !matches(filters.meters, values.meter)
    ) {
      continue;
    }

    const groupName = values[level];

    if (!groupName) continue;

    if (!groups.has(groupName)) {
      groups.set(groupName, new Set<string>());
    }

    groups.get(groupName)!.add(meter.MeterID);
  }

  const results: ForecastVarianceItem[] = [];

  for (const [area, meterIDs] of groups.entries()) {
    const comparisonFilters: ForecastComparisonFilters = {
      meters: [...meterIDs],
    };

    const [deliveredResult, consumptionResult] =
      await Promise.all([
        getEnergyDeliveredForecastVsActual(
          comparisonFilters
        ),
        getEnergyConsumptionForecastVsActual(
          comparisonFilters
        ),
      ]);

    const delivered = calculateMetricVariance(
      deliveredResult.data
    );

    const consumption = calculateMetricVariance(
      consumptionResult.data
    );

    if (!delivered && !consumption) continue;

    results.push({
      area,
      delivered,
      consumption,

      // Awaiting matching historical revenue
      // forecast and actual records.
      revenue: null,
    });
  }

  results.sort((a, b) => {
    const score = (row: ForecastVarianceItem) =>
      Math.max(
        Math.abs(row.delivered?.variance ?? 0),
        Math.abs(row.consumption?.variance ?? 0)
      );

    return score(b) - score(a);
  });

  return {
    level,
    unit: "%",
    data: results,
    total: results.length,
    message:
      results.length === 0
        ? "No matching historical forecast and actual data."
        : undefined,
  };
}