import "server-only";

import {
  getEnergyDeliveredForecastVsActual,
  getEnergyConsumptionForecastVsActual,
  type ForecastComparisonFilters,
  type ForecastVsActualRecord,
} from "./forecastVsActualService";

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

function calculateMetricVariance(
  data: ForecastVsActualRecord[]
): MetricVariance | null {
  if (data.length === 0) {
    return null;
  }

  const actual = data.reduce(
    (sum, row) => sum + row.actual,
    0
  );

  const forecast = data.reduce(
    (sum, row) => sum + row.forecast,
    0
  );

  if (forecast <= 0) {
    return null;
  }

  return {
    variance: Number(
      (((actual - forecast) / forecast) * 100).toFixed(2)
    ),
    actual: Number(actual.toFixed(2)),
    forecast: Number(forecast.toFixed(2)),
    observations: data.length,
  };
}

function hasNetworkFilters(
  filters: ForecastVarianceFilters
): boolean {
  return (
    (filters.substations?.length ?? 0) > 0 ||
    (filters.feeders?.length ?? 0) > 0 ||
    (filters.transformers?.length ?? 0) > 0 ||
    (filters.meters?.length ?? 0) > 0
  );
}

export async function getForecastVarianceByHierarchy(
  filters: ForecastVarianceFilters = {}
): Promise<ForecastVarianceResult> {
  if (hasNetworkFilters(filters)) {
    return {
      level: "zone",
      unit: "%",
      data: [],
      total: 0,
      message:
        "Historical ML predictions are available at Province/Town level only.",
    };
  }

  const regionSelected =
    (filters.regions?.length ?? 0) > 0;

  const level: ForecastVarianceLevel =
    regionSelected ? "zone" : "region";

  const { loadHierarchy } = await import(
    "../loaders/hierarchyLoader"
  );

  const hierarchy = await loadHierarchy();

  const areas = new Set<string>();

  for (const row of hierarchy) {
    const province = String(row.Province ?? "");
    const town = String(row.Town ?? "");

    if (
      regionSelected &&
      !filters.regions!.includes(province)
    ) {
      continue;
    }

    if (
      (filters.zones?.length ?? 0) > 0 &&
      !filters.zones!.includes(town)
    ) {
      continue;
    }

    const area =
      level === "region" ? province : town;

    if (area) {
      areas.add(area);
    }
  }

  const results: ForecastVarianceItem[] = [];

  for (const area of areas) {
    const comparisonFilters: ForecastComparisonFilters =
      level === "region"
        ? { regions: [area] }
        : {
            regions: filters.regions,
            zones: [area],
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

    if (!delivered && !consumption) {
      continue;
    }

    results.push({
      area,
      delivered,
      consumption,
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
        ? "No matching historical ML forecast and actual data."
        : undefined,
  };
}