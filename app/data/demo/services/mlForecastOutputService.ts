import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";
import { trainMLForecastModels, type MLForecastModelResult } from "./mlForecastModelService";
import { trainMLRandomForestModels } from "./mlRandomForestModelService";
import { trainMLGradientBoostingModels } from "./mlGradientBoostingModelService";
import type { MLForecastTrainingRecord } from "./mlForecastTrainingService";
import { getMLForecastSplitData } from "./mlForecastSplitService";

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";
const STAGING_ROOT = path.join(OUTPUT_DIRECTORY, "ModelEvaluationStaging");
const MODEL_NAMES = [
  "Ridge Linear Regression", "Random Forest Regression", "Gradient Boosting Regression",
  "XGBoost Regression", "LightGBM Regression", "SARIMA",
] as const;
const ENERGY_TYPES = ["DELIVERY", "CONSUMPTION"] as const;
const PYTHON_MODEL_NAMES = ["XGBoost Regression", "LightGBM Regression", "SARIMA"];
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

function round(value: number | null, decimals = 4): number | null {
  return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(decimals));
}
function numeric(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}
function isTrained(value: unknown): boolean {
  return value === true || String(value).toLowerCase() === "true";
}

// A caller must supply an existing, unique staging run. Never accept arbitrary paths.
function resolveStagedRun(runFolder: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(runFolder) || runFolder === "." || runFolder === "..") {
    throw new Error("Invalid staging run identifier.");
  }
  const runDirectory = path.join(STAGING_ROOT, runFolder);
  if (!fs.existsSync(runDirectory) || !fs.statSync(runDirectory).isDirectory()) {
    throw new Error(`Staging run not found: ${runFolder}`);
  }
  const realRoot = fs.realpathSync(STAGING_ROOT);
  const realRun = fs.realpathSync(runDirectory);
  if (path.dirname(realRun) !== realRoot) {
    throw new Error("Staging run must be directly under ModelEvaluationStaging.");
  }
  return realRun;
}

function readWorkbook<T extends OutputRow>(
  directory: string, fileName: string, sheetName: string
): T[] {
  const filePath = path.join(directory, fileName);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Required staged ML output missing: ${fileName}`);
  }
  const workbook = XLSX.read(fs.readFileSync(filePath), { type: "buffer" });
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) throw new Error(`Sheet ${sheetName} missing in ${fileName}`);
  return XLSX.utils.sheet_to_json<T>(worksheet, { defval: null });
}

function writeWorkbook(
  directory: string, fileName: string, sheetName: string, rows: OutputRow[]
): string {
  const filePath = path.join(directory, fileName);
  if (fs.existsSync(filePath)) throw new Error(`Staged file already exists: ${fileName}`);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), sheetName);
  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "buffer", compression: true });
  fs.writeFileSync(filePath, buffer, { flag: "wx" });
  if (fs.statSync(filePath).size === 0) throw new Error(`Empty staged file: ${fileName}`);
  return filePath;
}

function modelMetricsRows(models: MLForecastModelResult[]): OutputRow[] {
  return models.flatMap((model) => [
    {
      EnergyType: model.EnergyType, ModelName: model.ModelName,
      ModelVersion: model.ModelVersion, Dataset: "VALIDATION",
      Records: model.ValidationMetrics.Records,
      MAE: round(model.ValidationMetrics.MAE), RMSE: round(model.ValidationMetrics.RMSE),
      WAPE: round(model.ValidationMetrics.WAPE), R2: round(model.ValidationMetrics.R2),
    },
    {
      EnergyType: model.EnergyType, ModelName: model.ModelName,
      ModelVersion: model.ModelVersion, Dataset: "TEST",
      Records: model.TestingMetrics.Records,
      MAE: round(model.TestingMetrics.MAE), RMSE: round(model.TestingMetrics.RMSE),
      WAPE: round(model.TestingMetrics.WAPE), R2: round(model.TestingMetrics.R2),
    },
  ]);
}
function predictionRows(models: MLForecastModelResult[]): OutputRow[] {
  return models.flatMap((model) => model.Predictions.map((prediction) => ({
    Date: prediction.Date, Province: prediction.Province, Town: prediction.Town,
    EnergyType: prediction.EnergyType, Dataset: prediction.Split,
    ActualKWh: round(prediction.ActualKWh), PredictedKWh: round(prediction.PredictedKWh),
    AbsoluteErrorKWh: round(prediction.AbsoluteErrorKWh),
    ActualMWh: round(prediction.ActualKWh / 1000, 6),
    PredictedMWh: round(prediction.PredictedKWh / 1000, 6),
    ModelName: model.ModelName, ModelVersion: model.ModelVersion,
  })));
}
function featureImportanceRows(models: MLForecastModelResult[]): OutputRow[] {
  return models.flatMap((model) => model.FeatureImportance.map((feature) => ({
    EnergyType: model.EnergyType, ModelName: model.ModelName,
    ModelVersion: model.ModelVersion, Feature: feature.Feature,
    ImportancePercentage: round(feature.Importance),
  })));
}
function modelMetadataRows(models: MLForecastModelResult[], generatedAt: string): OutputRow[] {
  return models.map((model) => ({
    EnergyType: model.EnergyType, ModelName: model.ModelName,
    ModelVersion: model.ModelVersion, GeneratedAt: generatedAt,
    TrainingRecords: model.TrainingRecords, ValidationRecords: model.ValidationRecords,
    TestingRecords: model.TestingRecords, Features: model.Features.join(", "),
    Trained: model.Trained, DataOrigin: "SYNTHETIC DEMO",
    Status: model.ModelName === "Ridge Linear Regression"
      ? "Active Forecast Model" : "Evaluation Model",
    CoveragePercentage: 100,
  }));
}

function validateTypeScriptModels(models: MLForecastModelResult[]): void {
  if (models.length !== 6) throw new Error(`Expected 6 TypeScript evaluations, received ${models.length}.`);
  for (const modelName of MODEL_NAMES.slice(0, 3)) {
    for (const energyType of ENERGY_TYPES) {
      const matching = models.filter((model) => model.ModelName === modelName && model.EnergyType === energyType);
      if (matching.length !== 1 || !matching[0].Trained) {
        throw new Error(`Missing TypeScript model: ${modelName} / ${energyType}`);
      }
    }
  }
}
function validatePythonModels(metadata: PythonModelMetadata[], metrics: PythonModelMetric[]): void {
  if (metadata.length !== 6) throw new Error(`Expected 6 Python evaluations, received ${metadata.length}.`);
  for (const modelName of PYTHON_MODEL_NAMES) {
    for (const energyType of ENERGY_TYPES) {
      const matching = metadata.filter((row) => row.ModelName === modelName && row.EnergyType === energyType);
      if (matching.length !== 1) throw new Error(`Missing Python model: ${modelName} / ${energyType}`);
      const model = matching[0];
      if (modelName !== "SARIMA" && !isTrained(model.Trained)) {
        throw new Error(`Python model not trained: ${modelName} / ${energyType}`);
      }
      for (const dataset of ["VALIDATION", "TEST"]) {
        const matchingMetrics = metrics.filter((row) => row.ModelName === modelName &&
          row.EnergyType === energyType && row.Dataset === dataset);
        if (matchingMetrics.length !== 1) throw new Error(`Missing metrics: ${modelName} / ${energyType} / ${dataset}`);
        const metric = matchingMetrics[0];
        if (isTrained(model.Trained) && (Number(metric.Records) <= 0 ||
          numeric(metric.MAE) === null || numeric(metric.RMSE) === null)) {
          throw new Error(`Invalid Python metrics: ${modelName} / ${energyType} / ${dataset}`);
        }
      }
    }
  }
}
function normalisePythonMetrics(rows: PythonModelMetric[]): OutputRow[] {
  return rows.map((row) => ({
    EnergyType: row.EnergyType, ModelName: row.ModelName, ModelVersion: row.ModelVersion,
    Dataset: row.Dataset, Records: Number(row.Records) || 0,
    MAE: round(numeric(row.MAE)), RMSE: round(numeric(row.RMSE)),
    WAPE: round(numeric(row.WAPE)), R2: round(numeric(row.R2)),
  }));
}
function normalisePythonPredictions(rows: OutputRow[]): OutputRow[] {
  return rows.map((row) => ({
    Date: row.Date, Province: row.Province, Town: row.Town,
    EnergyType: row.EnergyType, Dataset: row.Dataset,
    ActualKWh: round(numeric(row.ActualKWh)), PredictedKWh: round(numeric(row.PredictedKWh)),
    AbsoluteErrorKWh: round(numeric(row.AbsoluteErrorKWh)),
    ActualMWh: round(numeric(row.ActualMWh), 6), PredictedMWh: round(numeric(row.PredictedMWh), 6),
    ModelName: row.ModelName, ModelVersion: row.ModelVersion,
  }));
}
function normalisePythonImportance(rows: OutputRow[]): OutputRow[] {
  return rows.map((row) => ({
    EnergyType: row.EnergyType, ModelName: row.ModelName, ModelVersion: row.ModelVersion,
    Feature: row.Feature, ImportancePercentage: round(numeric(row.ImportancePercentage)),
  }));
}
function normalisePythonMetadata(rows: PythonModelMetadata[]): OutputRow[] {
  return rows.map((row) => {
    const trained = isTrained(row.Trained);
    return {
      ...row, Trained: trained, Status: trained ? "Evaluation Model" : "Not Evaluated",
      CoveragePercentage: numeric(row.CoveragePercentage) ?? (row.ModelName === "SARIMA" ? 0 : 100),
    };
  });
}
function validateCombinedOutputs(metadata: OutputRow[], metrics: OutputRow[], predictions: OutputRow[]): void {
  if (metadata.length !== 12) throw new Error(`Expected 12 model records, received ${metadata.length}.`);
  for (const modelName of MODEL_NAMES) {
    for (const energyType of ENERGY_TYPES) {
      const matching = metadata.filter((row) => row.ModelName === modelName && row.EnergyType === energyType);
      if (matching.length !== 1) throw new Error(`Invalid combined metadata: ${modelName} / ${energyType}`);
      if (!isTrained(matching[0].Trained)) continue;
      for (const dataset of ["VALIDATION", "TEST"]) {
        const metric = metrics.find((row) => row.ModelName === modelName &&
          row.EnergyType === energyType && row.Dataset === dataset);
        const count = predictions.filter((row) => row.ModelName === modelName &&
          row.EnergyType === energyType && row.Dataset === dataset).length;
        if (!metric || count === 0 || count !== Number(metric.Records)) {
          throw new Error(`Combined output mismatch: ${modelName} / ${energyType} / ${dataset}`);
        }
      }
    }
  }
}

// The staged TrainingData workbook already has chronological split assignments.
// Recompute the same split in TypeScript and reject any mismatch.
function loadTrainingSnapshot(runDirectory: string): MLForecastTrainingRecord[] {
  const rows = readWorkbook<OutputRow>(runDirectory, "ml_python_training_data.xlsx", "TrainingData");
  if (rows.length === 0) throw new Error("Staged training workbook is empty.");
  return rows.map((row, index) => {
    const energyType = row.EnergyType;
    const date = String(row.Date ?? "");
    if (energyType !== "DELIVERY" && energyType !== "CONSUMPTION") {
      throw new Error(`Invalid energy type at training row ${index + 1}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error(`Invalid date at training row ${index + 1}`);
    }
    const numberField = (key: string): number => {
      const value = numeric(row[key]);
      if (value === null || value < 0) throw new Error(`Invalid ${key} at row ${index + 1}`);
      return value;
    };
    if (!isTrained(row.TrainingEligible)) throw new Error(`Ineligible staged row ${index + 1}`);
    return {
      Date: date, Province: String(row.Province ?? ""), Town: String(row.Town ?? ""),
      EnergyType: energyType,
      EnergyKWh: numberField("EnergyKWh"), EnergyMWh: numberField("EnergyMWh"),
      DayOfWeek: numberField("DayOfWeek"), Month: numberField("Month"), Year: numberField("Year"),
      Lag1DayKWh: numberField("Lag1DayKWh"), Lag7DaysKWh: numberField("Lag7DaysKWh"),
      Lag30DaysKWh: numberField("Lag30DaysKWh"),
      Rolling7DayAverageKWh: numberField("Rolling7DayAverageKWh"),
      Rolling30DayAverageKWh: numberField("Rolling30DayAverageKWh"),
      TrainingEligible: true,
    };
  });
}

// Explicit staging only. No unauthenticated API is wired to this function.
// pythonEvaluationFolder is the child folder created by train_models.py --input.
export async function generateMLForecastOutputs(
  runFolder: string,
  pythonEvaluationFolder: string
): Promise<MLForecastOutputSummary> {
  const runDirectory = resolveStagedRun(runFolder);
  if (!/^PythonEvaluation_[A-Za-z0-9_.-]+$/.test(pythonEvaluationFolder)) {
    throw new Error("Invalid Python evaluation folder name.");
  }
  const pythonDirectory = path.join(runDirectory, pythonEvaluationFolder);
  if (!fs.existsSync(pythonDirectory) || !fs.statSync(pythonDirectory).isDirectory() ||
      path.dirname(fs.realpathSync(pythonDirectory)) !== runDirectory) {
    throw new Error("Python evaluation folder not found within the staged run.");
  }
  const snapshot = loadTrainingSnapshot(runDirectory);
  const split = await getMLForecastSplitData(snapshot);
  if (split.Summary.some((row) => !row.ChronologicalSplitVerified)) {
    throw new Error("Staged chronological split verification failed.");
  }
  const originalRows = readWorkbook<OutputRow>(runDirectory, "ml_python_training_data.xlsx", "TrainingData");
  const assigned = new Map(split.Records.map((row) => [
    JSON.stringify([row.EnergyType, row.Province, row.Town, row.Date]), row.Split,
  ]));
  for (const row of originalRows) {
    const key = JSON.stringify([row.EnergyType, row.Province, row.Town, row.Date]);
    if (assigned.get(key) !== row.Split) {
      throw new Error(`Staged split mismatch for ${key}`);
    }
  }
  const [ridgeModels, randomForestModels, gradientBoostingModels] = await Promise.all([
    trainMLForecastModels(snapshot),
    trainMLRandomForestModels(snapshot),
    trainMLGradientBoostingModels(snapshot),
  ]);
  const typescriptModels: MLForecastModelResult[] = [
    ...ridgeModels, ...randomForestModels, ...gradientBoostingModels,
  ];
  validateTypeScriptModels(typescriptModels);
  const pythonMetrics = readWorkbook<PythonModelMetric>(pythonDirectory, "ml_python_model_metrics.xlsx", "ModelMetrics");
  const pythonPredictions = readWorkbook<OutputRow>(pythonDirectory, "ml_python_actual_vs_predicted.xlsx", "ActualVsPredicted");
  const pythonImportance = readWorkbook<OutputRow>(pythonDirectory, "ml_python_feature_importance.xlsx", "FeatureImportance");
  const pythonMetadata = readWorkbook<PythonModelMetadata>(pythonDirectory, "ml_python_model_metadata.xlsx", "ModelMetadata");
  validatePythonModels(pythonMetadata, pythonMetrics);
  const generatedAt = new Date().toISOString();
  const combinedMetrics = [...modelMetricsRows(typescriptModels), ...normalisePythonMetrics(pythonMetrics)];
  const combinedPredictions = [...predictionRows(typescriptModels), ...normalisePythonPredictions(pythonPredictions)];
  const combinedImportance = [...featureImportanceRows(typescriptModels), ...normalisePythonImportance(pythonImportance)];
  const combinedMetadata = [...modelMetadataRows(typescriptModels, generatedAt), ...normalisePythonMetadata(pythonMetadata)];
  validateCombinedOutputs(combinedMetadata, combinedMetrics, combinedPredictions);
  const outputDirectory = path.join(runDirectory, "CombinedEvaluation");
  fs.mkdirSync(outputDirectory, { recursive: false });
  const files = [
    writeWorkbook(outputDirectory, "ml_model_metrics.xlsx", "ModelMetrics", combinedMetrics),
    writeWorkbook(outputDirectory, "ml_actual_vs_predicted.xlsx", "ActualVsPredicted", combinedPredictions),
    writeWorkbook(outputDirectory, "ml_feature_importance.xlsx", "FeatureImportance", combinedImportance),
    writeWorkbook(outputDirectory, "ml_model_metadata.xlsx", "ModelMetadata", combinedMetadata),
  ];
  const summary: MLForecastOutputSummary = {
    Success: true, OutputDirectory: outputDirectory, GeneratedAt: generatedAt,
    TotalModels: combinedMetadata.length, TotalPredictions: combinedPredictions.length, Files: files,
  };
  fs.writeFileSync(path.join(outputDirectory, "ml_combined_evaluation_summary.json"),
    JSON.stringify({ ...summary, Status: "AWAITING_VALIDATION", ActiveOutputsChanged: false }, null, 2),
    { encoding: "utf8", flag: "wx" });
  return summary;
}
