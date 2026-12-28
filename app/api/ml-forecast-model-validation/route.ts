import { NextResponse } from "next/server";

import {
  trainMLForecastModels,
} from "@/app/data/demo/services/mlForecastModelService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function round(
  value: number | null,
  decimals = 4
): number | null {
  if (value === null || !Number.isFinite(value)) {
    return null;
  }

  return Number(value.toFixed(decimals));
}

export async function GET() {
  try {
    const models = await trainMLForecastModels();

    const results = models.map((model) => {
      const predictions = model.Predictions;

      const invalidPredictions = predictions.filter(
        (prediction) =>
          !Number.isFinite(prediction.PredictedKWh) ||
          prediction.PredictedKWh < 0
      ).length;

      const mockTownNames = predictions.filter(
        (prediction) =>
          /^Town_\d+$/i.test(prediction.Town.trim())
      ).length;

      const validationPredictions =
        predictions.filter(
          (prediction) =>
            prediction.Split === "VALIDATION"
        );

      const testingPredictions =
        predictions.filter(
          (prediction) =>
            prediction.Split === "TEST"
        );

      return {
        EnergyType: model.EnergyType,

        Model: {
          Name: model.ModelName,
          Version: model.ModelVersion,
          Trained: model.Trained,
          Features: model.Features,
        },

        Dataset: {
          TrainingRecords: model.TrainingRecords,
          ValidationRecords:
            model.ValidationRecords,
          TestingRecords: model.TestingRecords,
        },

        ValidationMetrics: {
          MAE: round(model.ValidationMetrics.MAE),
          RMSE: round(model.ValidationMetrics.RMSE),
          WAPE: round(model.ValidationMetrics.WAPE),
          R2: round(model.ValidationMetrics.R2),
          Records: model.ValidationMetrics.Records,
        },

        TestingMetrics: {
          MAE: round(model.TestingMetrics.MAE),
          RMSE: round(model.TestingMetrics.RMSE),
          WAPE: round(model.TestingMetrics.WAPE),
          R2: round(model.TestingMetrics.R2),
          Records: model.TestingMetrics.Records,
        },

        FeatureImportance:
          model.FeatureImportance.map(
            (feature) => ({
              Feature: feature.Feature,
              Importance: round(
                feature.Importance,
                2
              ),
            })
          ),

        ValidationChecks: {
          ModelTrained: model.Trained,

          ValidationPredictionsPresent:
            validationPredictions.length > 0,

          TestingPredictionsPresent:
            testingPredictions.length > 0,

          NoInvalidPredictions:
            invalidPredictions === 0,

          NoMockTownNames:
            mockTownNames === 0,
        },

        SamplePredictions: {
          Validation:
            validationPredictions.slice(0, 3),

          Testing:
            testingPredictions.slice(0, 3),
        },
      };
    });

    const allChecksPassed = results.every(
      (result) =>
        Object.values(
          result.ValidationChecks
        ).every(Boolean)
    );

    return NextResponse.json({
      success: true,

      AllChecksPassed: allChecksPassed,

      TotalModels: results.length,

      Models: results,

      OutputStatus: {
        ModelsEvaluated: true,
        MLOutputsGenerated: false,
        ForecastsWorkbookUpdated: false,
      },
    });
  } catch (error) {
    console.error(
      "ML Forecast Model Validation Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "ML forecast model validation failed",
      },
      { status: 500 }
    );
  }
}