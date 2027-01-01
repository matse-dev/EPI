import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

// ======================================================
// TYPES
// ======================================================

export interface ForecastComparisonFilters {
  regions?: string[];
  zones?: string[];
  substations?: string[];
  feeders?: string[];
  transformers?: string[];
  meters?: string[];
}

export type HistoricalMLModel =
  | "XGBoost Regression"
  | "LightGBM Regression"
  | "SARIMA";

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

interface MLPredictionRecord {
  Date: string;
  Province: string;
  Town: string;
  EnergyType: string;
  Dataset: string;
  ActualKWh: number;
  PredictedKWh: number;
  ModelName: string;
  ModelVersion: string;
  ActualMWh: number;
  PredictedMWh: number;
}

// ======================================================
// CONFIGURATION
// ======================================================

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

const FILE_NAME =
  "ml_python_actual_vs_predicted.xlsx";

const SHEET_NAME = "ActualVsPredicted";

const DEFAULT_MODEL: HistoricalMLModel =
  "XGBoost Regression";

const MODEL_VERSION = "1.0.0";

let cachedRecords: MLPredictionRecord[] | null = null;
let cachedModifiedTime = 0;

// ======================================================
// LOAD ML PREDICTIONS
// ======================================================

function loadMLPredictions(): MLPredictionRecord[] {
  const filePath = path.join(
    OUTPUT_DIRECTORY,
    FILE_NAME
  );

  const stats = fs.statSync(filePath);

  if (
    cachedRecords &&
    cachedModifiedTime === stats.mtimeMs
  ) {
    return cachedRecords;
  }

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const worksheet = workbook.Sheets[SHEET_NAME];

  if (!worksheet) {
    throw new Error(
      `Worksheet ${SHEET_NAME} not found in ${FILE_NAME}.`
    );
  }

  cachedRecords =
    XLSX.utils.sheet_to_json<MLPredictionRecord>(
      worksheet,
      { defval: null }
    );

  cachedModifiedTime = stats.mtimeMs;

  return cachedRecords;
}

// ======================================================
// FILTER HELPERS
// ======================================================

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

function hasNetworkFilters(
  filters: ForecastComparisonFilters
): boolean {
  return (
    (filters.substations?.length ?? 0) > 0 ||
    (filters.feeders?.length ?? 0) > 0 ||
    (filters.transformers?.length ?? 0) > 0 ||
    (filters.meters?.length ?? 0) > 0
  );
}

// ======================================================
// HISTORICAL ML COMPARISON
// ======================================================

function calculateComparison(
  energyType: "DELIVERY" | "CONSUMPTION",
  filters: ForecastComparisonFilters,
  model: HistoricalMLModel
): ForecastVsActualRecord[] {
  // Predictions currently exist at Province/Town level.
  if (hasNetworkFilters(filters)) {
    return [];
  }

  const records = loadMLPredictions();

  const totals = new Map<
    string,
    {
      actual: number;
      forecast: number;
    }
  >();

  for (const row of records) {
    if (row.EnergyType !== energyType) {
      continue;
    }

    if (
      row.ModelName !== model ||
      row.ModelVersion !== MODEL_VERSION
    ) {
      continue;
    }

    if (
      row.Dataset !== "VALIDATION" &&
      row.Dataset !== "TEST"
    ) {
      continue;
    }

    if (
      !matches(filters.regions, row.Province) ||
      !matches(filters.zones, row.Town)
    ) {
      continue;
    }

    const actual = Number(row.ActualMWh);
    const forecast = Number(row.PredictedMWh);

    if (
      !Number.isFinite(actual) ||
      !Number.isFinite(forecast) ||
      actual < 0 ||
      forecast < 0
    ) {
      continue;
    }

    const date = String(row.Date).slice(0, 10);

    const current = totals.get(date) ?? {
      actual: 0,
      forecast: 0,
    };

    current.actual += actual;
    current.forecast += forecast;

    totals.set(date, current);
  }

  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, values]) => {
      const variance =
        values.actual - values.forecast;

      return {
        date,
        actual: Number(
          values.actual.toFixed(4)
        ),
        forecast: Number(
          values.forecast.toFixed(4)
        ),
        variance: Number(
          variance.toFixed(4)
        ),
        variancePercent:
          values.forecast > 0
            ? Number(
                (
                  (variance / values.forecast) *
                  100
                ).toFixed(2)
              )
            : null,
      };
    });
}

// ======================================================
// ENERGY DELIVERED
// ======================================================

export async function getEnergyDeliveredForecastVsActual(
  filters: ForecastComparisonFilters = {},
  model: HistoricalMLModel = DEFAULT_MODEL
): Promise<ForecastVsActualResult> {
  return {
    metric: "Energy Delivered",
    unit: "MWh",
    method: `${model} v${MODEL_VERSION}`,
    data: calculateComparison(
      "DELIVERY",
      filters,
      model
    ),
  };
}

// ======================================================
// ENERGY CONSUMPTION
// ======================================================

export async function getEnergyConsumptionForecastVsActual(
  filters: ForecastComparisonFilters = {},
  model: HistoricalMLModel = DEFAULT_MODEL
): Promise<ForecastVsActualResult> {
  return {
    metric: "Energy Consumption",
    unit: "MWh",
    method: `${model} v${MODEL_VERSION}`,
    data: calculateComparison(
      "CONSUMPTION",
      filters,
      model
    ),
  };
}