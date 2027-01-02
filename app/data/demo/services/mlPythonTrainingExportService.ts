import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

import {
  getMLForecastSplitData,
} from "./mlForecastSplitService";

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

const OUTPUT_FILE = "ml_python_training_data.xlsx";

export interface MLPythonTrainingExportSummary {
  Success: boolean;
  FilePath: string;
  TotalRecords: number;
  DeliveryRecords: number;
  ConsumptionRecords: number;
  TrainingRecords: number;
  ValidationRecords: number;
  TestingRecords: number;
  GeneratedAt: string;
  Staged: boolean;
  Status: string;
}

export interface MLPythonTrainingExportOptions {
  staging?: boolean;
}

export async function exportMLPythonTrainingData(
  options: MLPythonTrainingExportOptions = {}
): Promise<MLPythonTrainingExportSummary> {
  const split = await getMLForecastSplitData();

  if (
    !split ||
    !Array.isArray(split.Records)
  ) {
    throw new Error(
      "Invalid ML forecast split data."
    );
  }

  const records = split.Records.filter(
    (record) => record.TrainingEligible
  );

  if (records.length === 0) {
    throw new Error(
      "No eligible ML training records found."
    );
  }

  const rows = records.map((record) => ({
    Date: record.Date,
    Province: record.Province,
    Town: record.Town,

    EnergyType: record.EnergyType,
    Split: record.Split,

    EnergyKWh: record.EnergyKWh,
    EnergyMWh: record.EnergyMWh,

    DayOfWeek: record.DayOfWeek,
    Month: record.Month,
    Year: record.Year,

    Lag1DayKWh: record.Lag1DayKWh,
    Lag7DaysKWh: record.Lag7DaysKWh,
    Lag30DaysKWh: record.Lag30DaysKWh,

    Rolling7DayAverageKWh:
      record.Rolling7DayAverageKWh,

    Rolling30DayAverageKWh:
      record.Rolling30DayAverageKWh,

    TrainingEligible: record.TrainingEligible,
  }));

  const generatedAt = new Date().toISOString();

  const runID = generatedAt
    .replace(/[-:.]/g, "")
    .replace("T", "_")
    .replace("Z", "");

  const targetDirectory = options.staging
    ? path.join(
        OUTPUT_DIRECTORY,
        "ModelEvaluationStaging",
        `TrainingData_${runID}`
      )
    : OUTPUT_DIRECTORY;

  fs.mkdirSync(
    targetDirectory,
    { recursive: true }
  );

  const filePath = path.join(
    targetDirectory,
    OUTPUT_FILE
  );

  const workbook = XLSX.utils.book_new();

  const worksheet = XLSX.utils.json_to_sheet(
    rows
  );

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "TrainingData"
  );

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
      "Python ML training export file is empty."
    );
  }

  const summary: MLPythonTrainingExportSummary = {
    Success: true,
    FilePath: filePath,

    TotalRecords: records.length,

    DeliveryRecords: records.filter(
      (record) =>
        record.EnergyType === "DELIVERY"
    ).length,

    ConsumptionRecords: records.filter(
      (record) =>
        record.EnergyType === "CONSUMPTION"
    ).length,

    TrainingRecords: records.filter(
      (record) =>
        record.Split === "TRAIN"
    ).length,

    ValidationRecords: records.filter(
      (record) =>
        record.Split === "VALIDATION"
    ).length,

    TestingRecords: records.filter(
      (record) =>
        record.Split === "TEST"
    ).length,

    GeneratedAt: generatedAt,

    Staged: options.staging === true,

    Status:
      options.staging === true
        ? "AWAITING_VALIDATION"
        : "ACTIVE_EXPORT",
  };

  console.log(
    "[ML PYTHON EXPORT] Completed successfully.",
    summary
  );

  return summary;
}