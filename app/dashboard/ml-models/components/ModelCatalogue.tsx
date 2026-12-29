import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

interface ModelMetric {
  EnergyType: string;
  ModelName: string;
  ModelVersion: string;
  Dataset: string;
  Records: number;
  MAE: number;
  RMSE: number;
  WAPE: number | null;
  R2: number | null;
}

interface ModelMetadata {
  EnergyType: string;
  ModelName: string;
  ModelVersion: string;
  GeneratedAt: string;
  TrainingRecords: number;
  ValidationRecords: number;
  TestingRecords: number;
  Trained: boolean | string;
}

interface CatalogueRecord {
  key: string;
  ModelName: string;
  EnergyType: string;
  ModelVersion: string;

  ValidationMAE: number | null;
  ValidationRMSE: number | null;
  ValidationWAPE: number | null;
  ValidationR2: number | null;

  TestingMAE: number | null;
  TestingRMSE: number | null;
  TestingWAPE: number | null;
  TestingR2: number | null;

  TrainingRecords: number;
  ValidationRecords: number;
  TestingRecords: number;

  LastTrained: string;
  Status: string;
}

function readWorkbook<T>(
  fileName: string,
  sheetName: string
): T[] {
  const filePath = path.join(
    OUTPUT_DIRECTORY,
    fileName
  );

  if (!fs.existsSync(filePath)) {
    return [];
  }

  const workbook = XLSX.read(
    fs.readFileSync(filePath),
    {
      type: "buffer",
    }
  );

  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    return [];
  }

  return XLSX.utils.sheet_to_json<T>(
    worksheet,
    {
      defval: null,
    }
  );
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

function formatMetric(
  value: number | null,
  decimals = 4
): string {
  if (value === null) {
    return "N/A";
  }

  return value.toLocaleString(
    "en-ZA",
    {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }
  );
}

function formatPercent(
  value: number | null
): string {
  if (value === null) {
    return "N/A";
  }

  return `${value.toFixed(2)}%`;
}

function formatDate(
  value: string
): string {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString(
    "en-ZA",
    {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}

function loadCatalogue(): CatalogueRecord[] {
  const metrics = readWorkbook<ModelMetric>(
    "ml_model_metrics.xlsx",
    "ModelMetrics"
  );

  const metadata = readWorkbook<ModelMetadata>(
    "ml_model_metadata.xlsx",
    "ModelMetadata"
  );

  return metadata.map((model) => {
    const matching = metrics.filter(
      (metric) =>
        metric.ModelName === model.ModelName &&
        metric.EnergyType === model.EnergyType &&
        metric.ModelVersion === model.ModelVersion
    );

    const validation = matching.find(
      (metric) =>
        metric.Dataset === "VALIDATION"
    );

    const testing = matching.find(
      (metric) =>
        metric.Dataset === "TEST"
    );

    const trained =
      model.Trained === true ||
      String(model.Trained).toLowerCase() === "true";

    return {
      key:
        `${model.ModelName}-${model.EnergyType}-${model.ModelVersion}`,

      ModelName: model.ModelName,
      EnergyType: model.EnergyType,
      ModelVersion: model.ModelVersion,

      ValidationMAE: numeric(validation?.MAE),
      ValidationRMSE: numeric(validation?.RMSE),
      ValidationWAPE: numeric(validation?.WAPE),
      ValidationR2: numeric(validation?.R2),

      TestingMAE: numeric(testing?.MAE),
      TestingRMSE: numeric(testing?.RMSE),
      TestingWAPE: numeric(testing?.WAPE),
      TestingR2: numeric(testing?.R2),

      TrainingRecords:
        Number(model.TrainingRecords) || 0,

      ValidationRecords:
        Number(model.ValidationRecords) || 0,

      TestingRecords:
        Number(model.TestingRecords) || 0,

      LastTrained: model.GeneratedAt,

      Status:
        !trained
          ? "Not Trained"
          : model.ModelName ===
              "Ridge Linear Regression"
          ? "Active Forecast Model"
          : "Evaluation Model",
    };
  });
}

export default async function ModelCatalogue() {
  const models = loadCatalogue();

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">

      <div className="bg-slate-800 px-5 py-3">
        <h2 className="text-white text-lg font-semibold">
          Model Catalogue
        </h2>
      </div>

      {models.length === 0 ? (
        <div className="p-6 text-sm text-slate-900">
          No trained ML model outputs found.
          Generate model evaluation outputs first.
        </div>
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full min-w-[1250px] text-sm text-slate-800">

            <thead className="bg-slate-100 text-slate-900">
              <tr>
                <th className="p-3 text-left">Model</th>
                <th className="p-3 text-left">Energy Type</th>
                <th className="p-3 text-left">Version</th>
                <th className="p-3 text-right">Validation MAE</th>
                <th className="p-3 text-right">Validation RMSE</th>
                <th className="p-3 text-right">Validation WAPE</th>
                <th className="p-3 text-right">Validation R²</th>
                <th className="p-3 text-right">Test WAPE</th>
                <th className="p-3 text-right">Test R²</th>
                <th className="p-3 text-right">Training Records</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Last Trained</th>
              </tr>
            </thead>

            <tbody className="text-slate-800">

              {models.map((model) => (
                <tr
                  key={model.key}
                  className="border-t border-slate-200 bg-white hover:bg-slate-50"
                >

                  <td className="p-3 font-semibold text-slate-900">
                    {model.ModelName}
                  </td>

                  <td className="p-3 font-semibold">
                    <span
                      className={
                        model.EnergyType === "DELIVERY"
                          ? "text-blue-700"
                          : model.EnergyType === "CONSUMPTION"
                          ? "text-green-700"
                          : "text-slate-800"
                      }
                    >
                      {model.EnergyType}
                    </span>
                  </td>

                  <td className="p-3 text-slate-700">
                    {model.ModelVersion}
                  </td>

                  <td className="p-3 text-right text-slate-800">
                    {formatMetric(model.ValidationMAE)}
                  </td>

                  <td className="p-3 text-right text-slate-800">
                    {formatMetric(model.ValidationRMSE)}
                  </td>

                  <td className="p-3 text-right text-slate-800">
                    {formatPercent(model.ValidationWAPE)}
                  </td>

                  <td className="p-3 text-right text-slate-800">
                    {formatMetric(model.ValidationR2)}
                  </td>

                  <td className="p-3 text-right text-slate-800">
                    {formatPercent(model.TestingWAPE)}
                  </td>

                  <td className="p-3 text-right text-slate-800">
                    {formatMetric(model.TestingR2)}
                  </td>

                  <td className="p-3 text-right font-medium text-slate-900">
                    {model.TrainingRecords.toLocaleString("en-ZA")}
                  </td>

                  <td className="p-3">
                    <span
                      className={`inline-block rounded px-2 py-1 text-xs font-semibold ${
                        model.Status === "Active Forecast Model"
                          ? "bg-green-100 text-green-800"
                          : model.Status === "Evaluation Model"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {model.Status}
                    </span>
                  </td>

                  <td className="p-3 text-slate-800">
                    {formatDate(model.LastTrained)}
                  </td>

                </tr>
              ))}

            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}