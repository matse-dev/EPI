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
  MAE: number | null;
  RMSE: number | null;
  WAPE: number | null;
  R2: number | null;
}

interface ModelMetadata {
  EnergyType: string;
  ModelName: string;
  ModelVersion: string;
  Trained: boolean | string;
  CoveragePercentage?: number | null;
  Status?: string;
}

interface RankedModel {
  ModelName: string;
  EnergyType: string;
  ModelVersion: string;
  WAPE: number;
  R2: number | null;
  Records: number;
  Coverage: number;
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
    { type: "buffer" }
  );

  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    return [];
  }

  return XLSX.utils.sheet_to_json<T>(
    worksheet,
    { defval: null }
  );
}

function numeric(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const result = Number(value);

  return Number.isFinite(result) ? result : null;
}

function loadRankings(): RankedModel[] {
  const metrics = readWorkbook<ModelMetric>(
    "ml_model_metrics.xlsx",
    "ModelMetrics"
  );

  const metadata = readWorkbook<ModelMetadata>(
    "ml_model_metadata.xlsx",
    "ModelMetadata"
  );

  const rankings: RankedModel[] = [];

  for (const metric of metrics) {
    if (metric.Dataset !== "TEST") {
      continue;
    }

    const wape = numeric(metric.WAPE);

    if (wape === null || wape < 0) {
      continue;
    }

    const model = metadata.find(
      (row) =>
        row.ModelName === metric.ModelName &&
        row.EnergyType === metric.EnergyType &&
        row.ModelVersion === metric.ModelVersion
    );

    if (!model) {
      continue;
    }

    const trained =
      model.Trained === true ||
      String(model.Trained).toLowerCase() === "true";

    if (!trained) {
      continue;
    }

    const coverage =
      numeric(model.CoveragePercentage) ??
      (metric.ModelName === "SARIMA" ? 0 : 100);

    rankings.push({
      ModelName: metric.ModelName,
      EnergyType: metric.EnergyType,
      ModelVersion: metric.ModelVersion,
      WAPE: wape,
      R2: numeric(metric.R2),
      Records: Number(metric.Records) || 0,
      Coverage: coverage,
      Status:
        model.Status ||
        (metric.ModelName === "Ridge Linear Regression"
          ? "Active Forecast Model"
          : "Evaluation Model"),
    });
  }

  return rankings;
}

function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

function formatR2(value: number | null): string {
  return value === null ? "N/A" : value.toFixed(4);
}

function PerformanceTable({
  title,
  energyType,
  models,
}: {
  title: string;
  energyType: string;
  models: RankedModel[];
}) {
  const ranked = models
    .filter((model) => model.EnergyType === energyType)
    .sort((a, b) => a.WAPE - b.WAPE);

  const best = ranked.find(
    (model) => model.Coverage === 100
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="bg-slate-800 px-5 py-3">
        <h3 className="text-white font-semibold">
          {title}
        </h3>
      </div>

      {ranked.length === 0 ? (
        <p className="p-5 text-sm text-slate-700">
          No model evaluation results available.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-sm text-slate-800">
              <thead className="bg-slate-100 text-slate-900">
                <tr>
                  <th className="p-3 text-left">Rank</th>
                  <th className="p-3 text-left">Model</th>
                  <th className="p-3 text-right">Test WAPE</th>
                  <th className="p-3 text-right">Test R²</th>
                  <th className="p-3 text-right">Test Records</th>
                  <th className="p-3 text-right">Coverage</th>
                  <th className="p-3 text-left">Status</th>
                </tr>
              </thead>

              <tbody>
                {ranked.map((model, index) => {
                  const isBest =
                    best?.ModelName === model.ModelName &&
                    best?.ModelVersion === model.ModelVersion;

                  return (
                    <tr
                      key={`${model.ModelName}-${model.ModelVersion}`}
                      className={`border-t border-slate-200 ${
                        isBest
                          ? "bg-green-50"
                          : "bg-white hover:bg-slate-50"
                      }`}
                    >
                      <td className="p-3 font-semibold text-slate-900">
                        {index + 1}
                      </td>

                      <td className="p-3 font-semibold text-slate-900">
                        {model.ModelName}
                        {isBest && (
                          <span className="ml-2 inline-block rounded bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
                            Best Eligible
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-right font-semibold text-slate-900">
                        {formatPercent(model.WAPE)}
                      </td>

                      <td className="p-3 text-right">
                        {formatR2(model.R2)}
                      </td>

                      <td className="p-3 text-right">
                        {model.Records.toLocaleString("en-ZA")}
                      </td>

                      <td className="p-3 text-right">
                        <span
                          className={
                            model.Coverage === 100
                              ? "font-semibold text-green-700"
                              : "font-semibold text-amber-700"
                          }
                        >
                          {formatPercent(model.Coverage)}
                        </span>
                      </td>

                      <td className="p-3">
                        <span
                          className={`inline-block rounded px-2 py-1 text-xs font-semibold ${
                            model.Status === "Active Forecast Model"
                              ? "bg-green-100 text-green-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {model.Status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {best && (
            <div className="border-t border-slate-200 bg-green-50 p-4">
              <p className="text-sm font-semibold text-green-900">
                Best fully covered model: {best.ModelName}
              </p>

              <p className="mt-1 text-sm text-green-800">
                Test WAPE: {formatPercent(best.WAPE)}
                {" | "}
                Test R²: {formatR2(best.R2)}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default async function ModelPerformanceComparison() {
  const models = loadRankings();

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-bold text-slate-900">
          Model Performance Comparison
        </h2>

        <p className="mt-1 text-sm text-slate-700">
          Machine learning models ranked by Test Weighted
          Absolute Percentage Error (WAPE). Lower values
          indicate better prediction accuracy.
        </p>
      </div>

      <PerformanceTable
        title="Energy Delivery Model Rankings"
        energyType="DELIVERY"
        models={models}
      />

      <PerformanceTable
        title="Energy Consumption Model Rankings"
        energyType="CONSUMPTION"
        models={models}
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h3 className="font-semibold text-amber-900">
          Model Evaluation Notes
        </h3>

        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-amber-900">
          <li>
            Rankings use Test WAPE. Lower values are better.
          </li>

          <li>
            Models with incomplete geographic coverage
            remain visible, but are not eligible for the
            Best Eligible designation.
          </li>

          <li>
            SARIMA results may cover fewer locations
            because locations with insufficient historical
            data are excluded.
          </li>

          <li>
            Model rankings do not automatically change
            the active forecasting model.
          </li>

          <li>
            Final model selection requires additional
            validation across the planned 1–5-year
            forecasting horizons.
          </li>
        </ul>
      </div>
    </section>
  );
}