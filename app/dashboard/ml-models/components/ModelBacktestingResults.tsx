import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

const BACKTEST_FILE = "ml_model_backtesting.xlsx";

type EnergyType = "DELIVERY" | "CONSUMPTION";

interface BacktestComparison {
  EnergyType: EnergyType;
  ModelName: string;
  BacktestPeriods: number;
  AverageWAPE: number | null;
  MinimumWAPE: number | null;
  MaximumWAPE: number | null;
  AverageMAE: number | null;
  AverageRMSE: number | null;
  AverageR2: number | null;
  TotalTestRecords: number;
  Rank: number;
}

interface BacktestMetric {
  EnergyType: EnergyType;
  ModelName: string;
  Period: number;
  TrainingStart: string;
  TrainingEnd: string;
  TestingStart: string;
  TestingEnd: string;
  MAE: number | null;
  RMSE: number | null;
  WAPE: number | null;
  R2: number | null;
  Records: number;
}

function readSheet<T>(
  sheetName: string
): T[] {
  const filePath = path.join(
    OUTPUT_DIRECTORY,
    BACKTEST_FILE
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

  const worksheet =
    workbook.Sheets[sheetName];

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

function percent(
  value: number | null
): string {
  return value === null
    ? "N/A"
    : `${value.toFixed(2)}%`;
}

function metric(
  value: number | null,
  decimals = 4
): string {
  return value === null
    ? "N/A"
    : value.toFixed(decimals);
}

function dateText(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "N/A";
  }

  let date: Date;

  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (!parsed) {
      return "N/A";
    }

    date = new Date(
      Date.UTC(
        parsed.y,
        parsed.m - 1,
        parsed.d
      )
    );
  } else {
    date = new Date(String(value));
  }

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-ZA", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  });
}

function ComparisonTable({
  title,
  energyType,
  comparisons,
}: {
  title: string;
  energyType: EnergyType;
  comparisons: BacktestComparison[];
}) {
  const rows = comparisons
    .filter(
      (row) =>
        row.EnergyType === energyType
    )
    .sort(
      (a, b) =>
        (numeric(a.AverageWAPE) ?? Infinity) -
        (numeric(b.AverageWAPE) ?? Infinity)
    );

  const best = rows.find(
    (row) =>
      numeric(row.AverageWAPE) !== null
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="bg-slate-800 px-5 py-3">
        <h3 className="font-semibold text-white">
          {title}
        </h3>
      </div>

      {rows.length === 0 ? (
        <div className="p-5 text-sm text-slate-700">
          No backtesting results available.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-sm text-slate-800">
            <thead className="bg-slate-100 text-slate-900">
              <tr>
                <th className="p-3 text-left">Rank</th>
                <th className="p-3 text-left">Model</th>
                <th className="p-3 text-right">Average WAPE</th>
                <th className="p-3 text-right">Minimum WAPE</th>
                <th className="p-3 text-right">Maximum WAPE</th>
                <th className="p-3 text-right">Average R²</th>
                <th className="p-3 text-right">Periods</th>
                <th className="p-3 text-right">Test Records</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, index) => {
                const isBest =
                  best?.ModelName === row.ModelName;

                return (
                  <tr
                    key={`${row.EnergyType}-${row.ModelName}`}
                    className={`border-t border-slate-200 ${
                      isBest
                        ? "bg-green-50"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="p-3 font-semibold text-slate-900">
                      {index + 1}
                    </td>

                    <td className="p-3 font-semibold text-slate-900">
                      {row.ModelName}

                      {isBest && (
                        <span className="ml-2 rounded bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
                          Best Backtest
                        </span>
                      )}
                    </td>

                    <td className="p-3 text-right font-semibold">
                      {percent(
                        numeric(row.AverageWAPE)
                      )}
                    </td>

                    <td className="p-3 text-right">
                      {percent(
                        numeric(row.MinimumWAPE)
                      )}
                    </td>

                    <td className="p-3 text-right">
                      {percent(
                        numeric(row.MaximumWAPE)
                      )}
                    </td>

                    <td className="p-3 text-right">
                      {metric(
                        numeric(row.AverageR2)
                      )}
                    </td>

                    <td className="p-3 text-right">
                      {row.BacktestPeriods}
                    </td>

                    <td className="p-3 text-right">
                      {Number(
                        row.TotalTestRecords
                      ).toLocaleString("en-ZA")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PeriodTable({
  energyType,
  metrics,
}: {
  energyType: EnergyType;
  metrics: BacktestMetric[];
}) {
  const rows = metrics
    .filter(
      (row) =>
        row.EnergyType === energyType
    )
    .sort(
      (a, b) =>
        a.Period - b.Period ||
        a.ModelName.localeCompare(
          b.ModelName
        )
    );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="bg-slate-800 px-5 py-3">
        <h3 className="font-semibold text-white">
          {energyType === "DELIVERY"
            ? "Delivery Backtesting by Period"
            : "Consumption Backtesting by Period"}
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-sm text-slate-800">
          <thead className="bg-slate-100 text-slate-900">
            <tr>
              <th className="p-3 text-left">Period</th>
              <th className="p-3 text-left">Model</th>
              <th className="p-3 text-left">Testing Start</th>
              <th className="p-3 text-left">Testing End</th>
              <th className="p-3 text-right">WAPE</th>
              <th className="p-3 text-right">MAE</th>
              <th className="p-3 text-right">RMSE</th>
              <th className="p-3 text-right">R²</th>
              <th className="p-3 text-right">Records</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={`${row.EnergyType}-${row.Period}-${row.ModelName}`}
                className="border-t border-slate-200 hover:bg-slate-50"
              >
                <td className="p-3 font-semibold text-slate-900">
                  {row.Period}
                </td>

                <td className="p-3 font-medium text-slate-900">
                  {row.ModelName}
                </td>

                <td className="p-3">
                  {dateText(row.TestingStart)}
                </td>

                <td className="p-3">
                  {dateText(row.TestingEnd)}
                </td>

                <td className="p-3 text-right font-semibold">
                  {percent(
                    numeric(row.WAPE)
                  )}
                </td>

                <td className="p-3 text-right">
                  {metric(
                    numeric(row.MAE)
                  )}
                </td>

                <td className="p-3 text-right">
                  {metric(
                    numeric(row.RMSE)
                  )}
                </td>

                <td className="p-3 text-right">
                  {metric(
                    numeric(row.R2)
                  )}
                </td>

                <td className="p-3 text-right">
                  {Number(row.Records).toLocaleString(
                    "en-ZA"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default async function ModelBacktestingResults() {
  const comparisons =
    readSheet<BacktestComparison>(
      "ModelComparison"
    );

  const metrics =
    readSheet<BacktestMetric>(
      "BacktestMetrics"
    );

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-bold text-slate-900">
          Historical Model Backtesting
        </h2>

        <p className="mt-1 text-sm text-slate-700">
          Historical model performance across four
          chronological evaluation periods.
          Lower WAPE indicates better accuracy.
        </p>
      </div>

      <ComparisonTable
        title="Delivery Backtesting Rankings"
        energyType="DELIVERY"
        comparisons={comparisons}
      />

      <ComparisonTable
        title="Consumption Backtesting Rankings"
        energyType="CONSUMPTION"
        comparisons={comparisons}
      />

      <PeriodTable
        energyType="DELIVERY"
        metrics={metrics}
      />

      <PeriodTable
        energyType="CONSUMPTION"
        metrics={metrics}
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h3 className="font-semibold text-amber-900">
          Backtesting Interpretation
        </h3>

        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-amber-900">
          <li>
            Rankings use average WAPE across four
            historical evaluation periods.
          </li>

          <li>
            The backtest uses historical lag features.
            It does not represent a fully recursive
            1–5-year forecasting simulation.
          </li>

          <li>
            Ridge and Random Forest are implemented
            in Python for this backtest and have not
            yet been verified as equivalent to the
            existing TypeScript implementations.
          </li>

          <li>
            Backtesting results do not automatically
            change EPI's active forecasting models.
          </li>
        </ul>
      </div>
    </section>
  );
}