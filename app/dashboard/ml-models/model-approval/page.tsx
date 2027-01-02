import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

import BreadcrumbNavigation from "../../components/BreadcrumbNavigation";

import {
  getMLModelApprovals,
  getMLModelApprovalHistory,
  type MLEnergyType,
} from "../../../data/demo/services/mlModelApprovalService";

export const dynamic = "force-dynamic";

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

const MODEL_NAMES = [
  "Ridge Linear Regression",
  "Random Forest Regression",
  "Gradient Boosting Regression",
  "XGBoost Regression",
  "LightGBM Regression",
  "SARIMA",
];

interface ModelMetric {
  EnergyType: string;
  ModelName: string;
  ModelVersion: string;
  Dataset: string;
  Records: number;
  WAPE: number | null;
}

function loadMetrics(): ModelMetric[] {
  const filePath = path.join(
    OUTPUT_DIRECTORY,
    "ml_model_metrics.xlsx"
  );

  if (!fs.existsSync(filePath)) {
    return [];
  }

  const workbook = XLSX.read(
    fs.readFileSync(filePath),
    { type: "buffer" }
  );

  const worksheet = workbook.Sheets["ModelMetrics"];

  if (!worksheet) {
    return [];
  }

  return XLSX.utils.sheet_to_json<ModelMetric>(
    worksheet,
    { defval: null }
  );
}

function numeric(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const result = Number(value);

  return Number.isFinite(result) ? result : null;
}

function formatWAPE(value: number | null): string {
  return value === null ? "N/A" : `${value.toFixed(2)}%`;
}

export default function ModelApprovalPage() {
  const metrics = loadMetrics();
  const approvals = getMLModelApprovals();
  const history = getMLModelApprovalHistory();

  const energyTypes: MLEnergyType[] = [
    "DELIVERY",
    "CONSUMPTION",
  ];

  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />

      <header className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">
          ML Model Approval
        </h1>

        <p className="mt-2 text-slate-700">
          Review model validation performance, recommendations,
          production eligibility and approval history.
        </p>

        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4">
          <p className="font-semibold text-amber-900">
            Read-only approval workflow
          </p>

          <p className="mt-1 text-sm text-amber-800">
            Model approval is disabled until user authentication
            and authorised approver roles are implemented.
          </p>
        </div>
      </header>

      {energyTypes.map((energyType) => {
        const approved = approvals.find(
          (row) =>
            row.EnergyType === energyType &&
            row.Status === "APPROVED"
        );

        const validation = metrics.filter(
          (row) =>
            row.EnergyType === energyType &&
            row.Dataset === "VALIDATION" &&
            numeric(row.WAPE) !== null &&
            Number(row.WAPE) >= 0
        );

        const recommended = [...validation].sort(
          (a, b) => Number(a.WAPE) - Number(b.WAPE)
        )[0];

        const modelNames = Array.from(
          new Set([
            ...MODEL_NAMES,
            ...validation.map((row) => row.ModelName),
            ...(approved ? [approved.ModelName] : []),
          ])
        );

        return (
          <section
            key={energyType}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="bg-slate-800 px-6 py-4 text-white">
              <h2 className="text-xl font-bold">
                Energy {energyType === "DELIVERY"
                  ? "Delivery"
                  : "Consumption"}
              </h2>
            </div>

            <div className="grid gap-4 p-6 md:grid-cols-2">
              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm font-semibold text-green-800">
                  Currently Approved Model
                </p>

                <p className="mt-2 font-bold text-slate-900">
                  {approved
                    ? `${approved.ModelName} v${approved.ModelVersion}`
                    : "No approved model"}
                </p>
              </div>

              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-sm font-semibold text-blue-800">
                  Recommended by Validation WAPE
                </p>

                <p className="mt-2 font-bold text-slate-900">
                  {recommended
                    ? `${recommended.ModelName} v${recommended.ModelVersion}`
                    : "No validation recommendation available"}
                </p>

                <p className="mt-1 text-sm text-slate-700">
                  Validation WAPE:{" "}
                  {formatWAPE(
                    recommended
                      ? numeric(recommended.WAPE)
                      : null
                  )}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto px-6 pb-6">
              <table className="w-full min-w-[850px] text-sm">
                <thead className="bg-slate-100 text-slate-900">
                  <tr>
                    <th className="p-3 text-left">Model</th>
                    <th className="p-3 text-left">Version</th>
                    <th className="p-3 text-right">
                      Validation WAPE
                    </th>
                    <th className="p-3 text-left">
                      Future Predict
                    </th>
                    <th className="p-3 text-left">
                      Approval Status
                    </th>
                    <th className="p-3 text-left">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {modelNames.map((name) => {
                    const rows = validation
                      .filter((row) => row.ModelName === name)
                      .sort(
                        (a, b) =>
                          Number(a.WAPE) - Number(b.WAPE)
                      );

                    const metric = rows[0];

                    const version =
                      metric?.ModelVersion ??
                      (approved?.ModelName === name
                        ? approved.ModelVersion
                        : "N/A");

                    const eligible =
                      name === "Ridge Linear Regression" &&
                      version === "1.0.0";

                    const active =
                      approved?.ModelName === name &&
                      approved?.ModelVersion === version;

                    const isRecommended =
                      recommended?.ModelName === name &&
                      recommended?.ModelVersion === version;

                    return (
                      <tr
                        key={name}
                        className="border-t border-slate-200"
                      >
                        <td className="p-3 font-semibold text-slate-900">
                          {name}

                          {isRecommended && (
                            <span className="ml-2 rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                              Recommended
                            </span>
                          )}
                        </td>

                        <td className="p-3 text-slate-700">
                          {version}
                        </td>

                        <td className="p-3 text-right text-slate-800">
                          {formatWAPE(
                            metric ? numeric(metric.WAPE) : null
                          )}
                        </td>

                        <td className="p-3">
                          <span
                            className={
                              eligible
                                ? "font-semibold text-green-700"
                                : "font-semibold text-amber-700"
                            }
                          >
                            {eligible
                              ? "Connected"
                              : "Not connected"}
                          </span>
                        </td>

                        <td className="p-3">
                          {active ? (
                            <span className="font-semibold text-green-700">
                              Approved
                            </span>
                          ) : (
                            <span className="text-slate-600">
                              Not active
                            </span>
                          )}
                        </td>

                        <td className="p-3">
                          <button
                            type="button"
                            disabled
                            title={
                              eligible
                                ? "Authentication required before approval"
                                : "Future prediction implementation not connected"
                            }
                            className="cursor-not-allowed rounded bg-slate-200 px-3 py-2 text-xs text-slate-500"
                          >
                            Approve
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          Model Approval History
        </h2>

        {history.length === 0 ? (
          <p className="mt-3 text-sm text-slate-700">
            No approval decisions have been recorded yet.
            Initial system approvals are maintained separately.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-slate-100 text-slate-900">
                <tr>
                  {[
                    "Date",
                    "Energy Type",
                    "Model",
                    "Version",
                    "Decision",
                    "Decided By",
                    "Previous Model",
                    "Reason",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="p-3 text-left"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {[...history].reverse().map((row, index) => (
                  <tr
                    key={`${row.DecidedAt}-${index}`}
                    className="border-t border-slate-200 text-slate-800"
                  >
                    <td className="p-3">
                      {row.DecidedAt
                        ? new Date(row.DecidedAt).toLocaleString(
                            "en-ZA",
                            { timeZone: "Africa/Johannesburg" }
                          )
                        : "N/A"}
                    </td>

                    <td className="p-3">{row.EnergyType}</td>
                    <td className="p-3">{row.ModelName}</td>
                    <td className="p-3">{row.ModelVersion}</td>
                    <td className="p-3">{row.Decision}</td>
                    <td className="p-3">{row.DecidedBy}</td>
                    <td className="p-3">
                      {row.PreviousModel ?? "None"}
                    </td>
                    <td className="p-3">{row.Reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}