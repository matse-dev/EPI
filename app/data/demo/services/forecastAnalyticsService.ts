import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

const APPROVED_MODEL = "Ridge Linear Regression";
const APPROVED_VERSION = "1.0.0";

type EnergyType = "DELIVERY" | "CONSUMPTION";

interface MLModelMetric {
  EnergyType: EnergyType;
  ModelName: string;
  ModelVersion: string;
  Dataset: string;
  Records: number;
  MAE: number;
  RMSE: number;
  WAPE: number | null;
  R2: number | null;
}

export interface ModelRecommendation {
  EnergyType: EnergyType;
  RecommendedModel: string;
  ModelVersion: string;
  ValidationWAPE: number;
  ValidationRecords: number;
  ApprovedModel: string;
  ApprovedVersion: string;
  ApprovalStatus: "APPROVED" | "REVIEW_REQUIRED";
}

export interface ForecastInsight {
  PrimaryDriver: string;
  ConfidenceScore: number | null;
  ForecastRisk: string;
  Recommendation: string;
}

function loadModelMetrics(): MLModelMetric[] {
  const filePath = path.join(
    OUTPUT_DIRECTORY,
    "ml_model_metrics.xlsx"
  );

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `ML metrics file not found: ${filePath}`
    );
  }

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const worksheet = workbook.Sheets["ModelMetrics"];

  if (!worksheet) {
    throw new Error(
      "ModelMetrics worksheet not found."
    );
  }

  return XLSX.utils.sheet_to_json<MLModelMetric>(
    worksheet,
    { defval: null }
  );
}

function getRecommendations(
  metrics: MLModelMetric[]
): ModelRecommendation[] {
  const energyTypes: EnergyType[] = [
    "DELIVERY",
    "CONSUMPTION",
  ];

  return energyTypes.flatMap((energyType) => {
    const candidates = metrics
      .filter(
        (row) =>
          row.EnergyType === energyType &&
          row.Dataset === "VALIDATION" &&
          row.Records > 0 &&
          row.WAPE !== null &&
          Number.isFinite(Number(row.WAPE))
      )
      .sort(
        (a, b) =>
          Number(a.WAPE) - Number(b.WAPE)
      );

    if (candidates.length === 0) {
      return [];
    }

    const best = candidates[0];

    const approved =
      best.ModelName === APPROVED_MODEL &&
      best.ModelVersion === APPROVED_VERSION;

    return [
      {
        EnergyType: energyType,
        RecommendedModel: best.ModelName,
        ModelVersion: best.ModelVersion,
        ValidationWAPE: Number(
          Number(best.WAPE).toFixed(4)
        ),
        ValidationRecords: best.Records,
        ApprovedModel: APPROVED_MODEL,
        ApprovedVersion: APPROVED_VERSION,
        ApprovalStatus: approved
          ? "APPROVED"
          : "REVIEW_REQUIRED",
      },
    ];
  });
}

export async function getForecastAnalytics() {
  const metrics = loadModelMetrics();

  const recommendations =
    getRecommendations(metrics);

  const approvedValidation = metrics.filter(
    (row) =>
      row.ModelName === APPROVED_MODEL &&
      row.ModelVersion === APPROVED_VERSION &&
      row.Dataset === "VALIDATION" &&
      row.Records > 0 &&
      row.WAPE !== null &&
      Number.isFinite(Number(row.WAPE))
  );

  const totalRecords = approvedValidation.reduce(
    (sum, row) => sum + row.Records,
    0
  );

  const weightedWAPE =
    totalRecords > 0
      ? approvedValidation.reduce(
          (sum, row) =>
            sum + Number(row.WAPE) * row.Records,
          0
        ) / totalRecords
      : null;

  const confidence =
    weightedWAPE !== null
      ? Number(
          Math.max(
            0,
            Math.min(100, 100 - weightedWAPE)
          ).toFixed(2)
        )
      : null;

  const pendingReview =
    recommendations.some(
      (row) =>
        row.ApprovalStatus === "REVIEW_REQUIRED"
    );

  const latest: ForecastInsight = {
    PrimaryDriver:
      "Historical energy delivery and consumption patterns",

    ConfidenceScore: confidence,

    ForecastRisk:
      weightedWAPE === null
        ? "Not assessed"
        : weightedWAPE <= 5
        ? "Low"
        : weightedWAPE <= 15
        ? "Medium"
        : "High",

    Recommendation: pendingReview
      ? "A higher-ranked ML model is available for administrator review."
      : "Continue monitoring the approved ML model.",
  };

  return {
    forecasts: metrics,
    latest,
    recommendations,
  };
}