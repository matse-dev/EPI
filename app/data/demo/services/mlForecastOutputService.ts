import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

import {
  trainMLForecastModels,
} from "./mlForecastModelService";

import type {
  MLForecastModelResult,
} from "./mlForecastModelService";

import {
  trainMLRandomForestModels,
} from "./mlRandomForestModelService";

import {
  trainMLGradientBoostingModels,
} from "./mlGradientBoostingModelService";

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

const MODEL_NAMES = [
  "Ridge Linear Regression",
  "Random Forest Regression",
  "Gradient Boosting Regression",
  "XGBoost Regression",
  "LightGBM Regression",
  "SARIMA",
] as const;

const ENERGY_TYPES = [
  "DELIVERY",
  "CONSUMPTION",
] as const;

const PYTHON_MODEL_NAMES = [
  "XGBoost Regression",
  "LightGBM Regression",
  "SARIMA",
];

type OutputRow = Record<string, unknown>;

interface PythonModelMetadata extends OutputRow {
  EnergyType: string;
  ModelName: string;
  ModelVersion: string;
  GeneratedAt: string;
  TrainingRecords: number;
  ValidationRecords: number;
  TestingRecords: number;
  Features: string;
  Trained: boolean | string;
  Status?: string;
  CoveragePercentage?: number;
}

interface PythonModelMetric extends OutputRow {
  EnergyType: string;
  ModelName: string;
  ModelVersion: string;
  Dataset: string;
  Records: number;
  MAE: number | null;
  RMSE: number | null;
  WAPE: number | null;
  R2: number | null;
}

export interface MLForecastOutputSummary {
  Success: boolean;
  OutputDirectory: string;
  GeneratedAt: string;
  TotalModels: number;
  TotalPredictions: number;
  Files: string[];
}

function round(
  value: number | null,
  decimals = 4
): number | null {
  if (
    value === null ||
    !Number.isFinite(value)
  ) {
    return null;
  }

  return Number(value.toFixed(decimals));
}

function numeric(
  value: unknown
): number | null {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const result = Number(value);

  return Number.isFinite(result)
    ? result
    : null;
}

function isTrained(
  value: unknown
): boolean {
  return (
    value === true ||
    String(value).toLowerCase() === "true"
  );
}

function readWorkbook<T extends OutputRow>(
  fileName: string,
  sheetName: string
): T[] {
  const filePath = path.join(
    OUTPUT_DIRECTORY,
    fileName
  );

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Required Python ML output missing: ${fileName}`
    );
  }

  const workbook = XLSX.read(
    fs.readFileSync(filePath),
    {
      type: "buffer",
    }
  );

  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    throw new Error(
      `Sheet ${sheetName} missing in ${fileName}`
    );
  }

  return XLSX.utils.sheet_to_json<T>(
    worksheet,
    {
      defval: null,
    }
  );
}

function writeWorkbook(
  fileName: string,
  sheetName: string,
  rows: OutputRow[]
): string {
  const filePath = path.join(
    OUTPUT_DIRECTORY,
    fileName
  );

  const workbook = XLSX.utils.book_new();

  const worksheet =
    XLSX.utils.json_to_sheet(rows);

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    sheetName
  );

  try {
    const buffer = XLSX.write(
      workbook,
      {
        bookType: "xlsx",
        type: "buffer",
        compression: true,
      }
    );

    fs.writeFileSync(
      filePath,
      buffer
    );

    const stats = fs.statSync(filePath);

    if (stats.size === 0) {
      throw new Error(
        "Generated Excel file is empty."
      );
    }

    console.log(
      `[ML OUTPUT] Created ${fileName} (${stats.size} bytes)`
    );

    return filePath;
  } catch (error) {
    console.error(
      `[ML OUTPUT] Failed to write ${fileName}:`,
      error
    );

    throw new Error(
      `Failed to generate ${fileName}: ${
        error instanceof Error
          ? error.message
          : String(error)
      }`
    );
  }
}

function modelMetricsRows(
  models: MLForecastModelResult[]
): OutputRow[] {
  return models.flatMap((model) => [
    {
      EnergyType: model.EnergyType,
      ModelName: model.ModelName,
      ModelVersion: model.ModelVersion,
      Dataset: "VALIDATION",

      Records:
        model.ValidationMetrics.Records,

      MAE: round(
        model.ValidationMetrics.MAE
      ),

      RMSE: round(
        model.ValidationMetrics.RMSE
      ),

      WAPE: round(
        model.ValidationMetrics.WAPE
      ),

      R2: round(
        model.ValidationMetrics.R2
      ),
    },
    {
      EnergyType: model.EnergyType,
      ModelName: model.ModelName,
      ModelVersion: model.ModelVersion,
      Dataset: "TEST",

      Records:
        model.TestingMetrics.Records,

      MAE: round(
        model.TestingMetrics.MAE
      ),

      RMSE: round(
        model.TestingMetrics.RMSE
      ),

      WAPE: round(
        model.TestingMetrics.WAPE
      ),

      R2: round(
        model.TestingMetrics.R2
      ),
    },
  ]);
}

function predictionRows(
  models: MLForecastModelResult[]
): OutputRow[] {
  return models.flatMap((model) =>
    model.Predictions.map(
      (prediction) => ({
        Date: prediction.Date,
        Province: prediction.Province,
        Town: prediction.Town,

        EnergyType:
          prediction.EnergyType,

        Dataset:
          prediction.Split,

        ActualKWh: round(
          prediction.ActualKWh,
          4
        ),

        PredictedKWh: round(
          prediction.PredictedKWh,
          4
        ),

        AbsoluteErrorKWh: round(
          prediction.AbsoluteErrorKWh,
          4
        ),

        ActualMWh: round(
          prediction.ActualKWh / 1000,
          6
        ),

        PredictedMWh: round(
          prediction.PredictedKWh / 1000,
          6
        ),

        ModelName:
          model.ModelName,

        ModelVersion:
          model.ModelVersion,
      })
    )
  );
}

function featureImportanceRows(
  models: MLForecastModelResult[]
): OutputRow[] {
  return models.flatMap((model) =>
    model.FeatureImportance.map(
      (feature) => ({
        EnergyType:
          model.EnergyType,

        ModelName:
          model.ModelName,

        ModelVersion:
          model.ModelVersion,

        Feature:
          feature.Feature,

        ImportancePercentage:
          round(
            feature.Importance,
            4
          ),
      })
    )
  );
}

function modelMetadataRows(
  models: MLForecastModelResult[],
  generatedAt: string
): OutputRow[] {
  return models.map((model) => ({
    EnergyType:
      model.EnergyType,

    ModelName:
      model.ModelName,

    ModelVersion:
      model.ModelVersion,

    GeneratedAt:
      generatedAt,

    TrainingRecords:
      model.TrainingRecords,

    ValidationRecords:
      model.ValidationRecords,

    TestingRecords:
      model.TestingRecords,

    Features:
      model.Features.join(", "),

    Trained:
      model.Trained,

    DataOrigin:
      "SYNTHETIC DEMO",

    Status:
      model.ModelName ===
      "Ridge Linear Regression"
        ? "Active Forecast Model"
        : "Evaluation Model",

    CoveragePercentage:
      100,
  }));
}

function validateTypeScriptModels(
  models: MLForecastModelResult[]
): void {
  const expectedNames = MODEL_NAMES.slice(0, 3);

  if (models.length !== 6) {
    throw new Error(
      `Expected 6 TypeScript model evaluations, received ${models.length}.`
    );
  }

  for (const modelName of expectedNames) {
    for (const energyType of ENERGY_TYPES) {
      const matching = models.filter(
        (model) =>
          model.ModelName === modelName &&
          model.EnergyType === energyType
      );

      if (
        matching.length !== 1 ||
        !matching[0].Trained
      ) {
        throw new Error(
          `Missing or invalid TypeScript model: ${modelName} / ${energyType}`
        );
      }
    }
  }
}

function validatePythonModels(
  metadata: PythonModelMetadata[],
  metrics: PythonModelMetric[]
): void {
  if (metadata.length !== 6) {
    throw new Error(
      `Expected 6 Python model evaluations, received ${metadata.length}.`
    );
  }

  for (const modelName of PYTHON_MODEL_NAMES) {
    for (const energyType of ENERGY_TYPES) {
      const matching = metadata.filter(
        (model) =>
          model.ModelName === modelName &&
          model.EnergyType === energyType
      );

      if (matching.length !== 1) {
        throw new Error(
          `Missing Python model: ${modelName} / ${energyType}`
        );
      }

      const model = matching[0];

      if (
        modelName !== "SARIMA" &&
        !isTrained(model.Trained)
      ) {
        throw new Error(
          `Python model not trained: ${modelName} / ${energyType}`
        );
      }

      for (const dataset of [
        "VALIDATION",
        "TEST",
      ]) {
        const matchingMetrics = metrics.filter(
          (metric) =>
            metric.ModelName === modelName &&
            metric.EnergyType === energyType &&
            metric.Dataset === dataset
        );

        if (matchingMetrics.length !== 1) {
          throw new Error(
            `Missing Python metrics: ${modelName} / ${energyType} / ${dataset}`
          );
        }

        const metric = matchingMetrics[0];

        if (
          isTrained(model.Trained) &&
          (
            Number(metric.Records) <= 0 ||
            numeric(metric.MAE) === null ||
            numeric(metric.RMSE) === null
          )
        ) {
          throw new Error(
            `Invalid Python metrics: ${modelName} / ${energyType} / ${dataset}`
          );
        }
      }
    }
  }
}

function normalisePythonMetrics(
  rows: PythonModelMetric[]
): OutputRow[] {
  return rows.map((row) => ({
    EnergyType: row.EnergyType,
    ModelName: row.ModelName,
    ModelVersion: row.ModelVersion,
    Dataset: row.Dataset,

    Records:
      Number(row.Records) || 0,

    MAE: round(
      numeric(row.MAE)
    ),

    RMSE: round(
      numeric(row.RMSE)
    ),

    WAPE: round(
      numeric(row.WAPE)
    ),

    R2: round(
      numeric(row.R2)
    ),
  }));
}

function normalisePythonPredictions(
  rows: OutputRow[]
): OutputRow[] {
  return rows.map((row) => ({
    Date: row.Date,
    Province: row.Province,
    Town: row.Town,

    EnergyType: row.EnergyType,
    Dataset: row.Dataset,

    ActualKWh: round(
      numeric(row.ActualKWh)
    ),

    PredictedKWh: round(
      numeric(row.PredictedKWh)
    ),

    AbsoluteErrorKWh: round(
      numeric(row.AbsoluteErrorKWh)
    ),

    ActualMWh: round(
      numeric(row.ActualMWh),
      6
    ),

    PredictedMWh: round(
      numeric(row.PredictedMWh),
      6
    ),

    ModelName: row.ModelName,
    ModelVersion: row.ModelVersion,
  }));
}

function normalisePythonImportance(
  rows: OutputRow[]
): OutputRow[] {
  return rows.map((row) => ({
    EnergyType: row.EnergyType,
    ModelName: row.ModelName,
    ModelVersion: row.ModelVersion,
    Feature: row.Feature,

    ImportancePercentage: round(
      numeric(row.ImportancePercentage)
    ),
  }));
}

function normalisePythonMetadata(
  rows: PythonModelMetadata[]
): OutputRow[] {
  return rows.map((row) => {
    const trained = isTrained(
      row.Trained
    );

    return {
      ...row,

      Trained: trained,

      Status:
        !trained
          ? "Not Evaluated"
          : "Evaluation Model",

      CoveragePercentage:
        numeric(
          row.CoveragePercentage
        ) ?? (
          row.ModelName === "SARIMA"
            ? 0
            : 100
        ),
    };
  });
}

function validateCombinedOutputs(
  metadata: OutputRow[],
  metrics: OutputRow[],
  predictions: OutputRow[]
): void {
  if (metadata.length !== 12) {
    throw new Error(
      `Expected 12 model records, received ${metadata.length}.`
    );
  }

  for (const modelName of MODEL_NAMES) {
    for (const energyType of ENERGY_TYPES) {
      const matching = metadata.filter(
        (row) =>
          row.ModelName === modelName &&
          row.EnergyType === energyType
      );

      if (matching.length !== 1) {
        throw new Error(
          `Invalid combined model metadata: ${modelName} / ${energyType}`
        );
      }

      const model = matching[0];

      if (!isTrained(model.Trained)) {
        continue;
      }

      for (const dataset of [
        "VALIDATION",
        "TEST",
      ]) {
        const metric = metrics.find(
          (row) =>
            row.ModelName === modelName &&
            row.EnergyType === energyType &&
            row.Dataset === dataset
        );

        const predictionCount = predictions.filter(
          (row) =>
            row.ModelName === modelName &&
            row.EnergyType === energyType &&
            row.Dataset === dataset
        ).length;

        if (
          !metric ||
          predictionCount === 0 ||
          predictionCount !== Number(metric.Records)
        ) {
          throw new Error(
            `Combined output mismatch: ${modelName} / ${energyType} / ${dataset}`
          );
        }
      }
    }
  }
}

export async function generateMLForecastOutputs(): Promise<
  MLForecastOutputSummary
> {
  console.log(
    "[ML OUTPUT] Starting combined model evaluation..."
  );

  // Train existing TypeScript models.
  const [
    ridgeModels,
    randomForestModels,
    gradientBoostingModels,
  ] = await Promise.all([
    trainMLForecastModels(),
    trainMLRandomForestModels(),
    trainMLGradientBoostingModels(),
  ]);

  const typescriptModels: MLForecastModelResult[] = [
    ...ridgeModels,
    ...randomForestModels,
    ...gradientBoostingModels,
  ];

  validateTypeScriptModels(
    typescriptModels
  );

  // Import previously generated Python results.
  // Python training is not executed here.
  const pythonMetrics =
    readWorkbook<PythonModelMetric>(
      "ml_python_model_metrics.xlsx",
      "ModelMetrics"
    );

  const pythonPredictions =
    readWorkbook<OutputRow>(
      "ml_python_actual_vs_predicted.xlsx",
      "ActualVsPredicted"
    );

  const pythonImportance =
    readWorkbook<OutputRow>(
      "ml_python_feature_importance.xlsx",
      "FeatureImportance"
    );

  const pythonMetadata =
    readWorkbook<PythonModelMetadata>(
      "ml_python_model_metadata.xlsx",
      "ModelMetadata"
    );

  validatePythonModels(
    pythonMetadata,
    pythonMetrics
  );

  const generatedAt =
    new Date().toISOString();

  const combinedMetrics: OutputRow[] = [
    ...modelMetricsRows(
      typescriptModels
    ),
    ...normalisePythonMetrics(
      pythonMetrics
    ),
  ];

  const combinedPredictions: OutputRow[] = [
    ...predictionRows(
      typescriptModels
    ),
    ...normalisePythonPredictions(
      pythonPredictions
    ),
  ];

  const combinedImportance: OutputRow[] = [
    ...featureImportanceRows(
      typescriptModels
    ),
    ...normalisePythonImportance(
      pythonImportance
    ),
  ];

  const combinedMetadata: OutputRow[] = [
    ...modelMetadataRows(
      typescriptModels,
      generatedAt
    ),
    ...normalisePythonMetadata(
      pythonMetadata
    ),
  ];

  validateCombinedOutputs(
    combinedMetadata,
    combinedMetrics,
    combinedPredictions
  );

  fs.mkdirSync(
    OUTPUT_DIRECTORY,
    {
      recursive: true,
    }
  );

  const files: string[] = [];

  files.push(
    writeWorkbook(
      "ml_model_metrics.xlsx",
      "ModelMetrics",
      combinedMetrics
    )
  );

  files.push(
    writeWorkbook(
      "ml_actual_vs_predicted.xlsx",
      "ActualVsPredicted",
      combinedPredictions
    )
  );

  files.push(
    writeWorkbook(
      "ml_feature_importance.xlsx",
      "FeatureImportance",
      combinedImportance
    )
  );

  files.push(
    writeWorkbook(
      "ml_model_metadata.xlsx",
      "ModelMetadata",
      combinedMetadata
    )
  );

  const summary: MLForecastOutputSummary = {
    Success: true,

    OutputDirectory:
      OUTPUT_DIRECTORY,

    GeneratedAt:
      generatedAt,

    TotalModels:
      combinedMetadata.length,

    TotalPredictions:
      combinedPredictions.length,

    Files:
      files,
  };

  console.log(
    "[ML OUTPUT] Combined model outputs generated.",
    {
      TotalModels:
        summary.TotalModels,

      TotalPredictions:
        summary.TotalPredictions,

      PythonModels:
        pythonMetadata.length,

      TypeScriptModels:
        typescriptModels.length,
    }
  );

  return summary;
}