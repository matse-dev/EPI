import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

import {
  trainMLForecastModels,
  MLForecastModelResult,
} from "./mlForecastModelService";

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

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

function writeWorkbook(
  fileName: string,
  sheetName: string,
  rows: Record<string, unknown>[]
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
    // Generate the workbook in memory first.
    const buffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "buffer",
      compression: true,
    });

    // Write the completed workbook using Node.js.
    fs.writeFileSync(filePath, buffer);

    // Verify that the file was created.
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
): Record<string, unknown>[] {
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
): Record<string, unknown>[] {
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
): Record<string, unknown>[] {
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
): Record<string, unknown>[] {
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
  }));
}

export async function generateMLForecastOutputs(): Promise<
  MLForecastOutputSummary
> {
  console.log(
    "[ML OUTPUT] Starting model training..."
  );

  const models =
    await trainMLForecastModels();

  if (
    models.length !== 2 ||
    models.some(
      (model) => !model.Trained
    )
  ) {
    throw new Error(
      "Delivery and consumption models must both be trained before generating outputs."
    );
  }

  const energyTypes = new Set(
    models.map(
      (model) => model.EnergyType
    )
  );

  if (
    !energyTypes.has("DELIVERY") ||
    !energyTypes.has("CONSUMPTION")
  ) {
    throw new Error(
      "Both DELIVERY and CONSUMPTION models are required."
    );
  }

  // Ensure the output directory exists.
  fs.mkdirSync(
    OUTPUT_DIRECTORY,
    {
      recursive: true,
    }
  );

  const generatedAt =
    new Date().toISOString();

  const files: string[] = [];

  console.log(
    "[ML OUTPUT] Writing model metrics..."
  );

  files.push(
    writeWorkbook(
      "ml_model_metrics.xlsx",
      "ModelMetrics",
      modelMetricsRows(models)
    )
  );

  console.log(
    "[ML OUTPUT] Writing predictions..."
  );

  files.push(
    writeWorkbook(
      "ml_actual_vs_predicted.xlsx",
      "ActualVsPredicted",
      predictionRows(models)
    )
  );

  console.log(
    "[ML OUTPUT] Writing feature importance..."
  );

  files.push(
    writeWorkbook(
      "ml_feature_importance.xlsx",
      "FeatureImportance",
      featureImportanceRows(models)
    )
  );

  console.log(
    "[ML OUTPUT] Writing model metadata..."
  );

  files.push(
    writeWorkbook(
      "ml_model_metadata.xlsx",
      "ModelMetadata",
      modelMetadataRows(
        models,
        generatedAt
      )
    )
  );

  const totalPredictions =
    models.reduce(
      (total, model) =>
        total +
        model.Predictions.length,
      0
    );

  console.log(
    "[ML OUTPUT] Generation completed successfully."
  );

  return {
    Success: true,

    OutputDirectory:
      OUTPUT_DIRECTORY,

    GeneratedAt:
      generatedAt,

    TotalModels:
      models.length,

    TotalPredictions:
      totalPredictions,

    Files:
      files,
  };
}