"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ForecastResult {
  success: boolean;
  message?: string;
  error?: string;

  ForecastYears?: number;
  ForecastDays?: number;
  GeneratedAt?: string;

  ForecastStartDate?: string | null;
  ForecastEndDate?: string | null;

  DeliveryRecords?: number;
  ConsumptionRecords?: number;
}

export default function ForecastGenerationControls() {
  const router = useRouter();

  const [years, setYears] = useState(1);

  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingHistory, setDownloadingHistory] =
    useState(false);

  const [result, setResult] =
    useState<ForecastResult | null>(null);

  const [error, setError] = useState("");
  const [historyMessage, setHistoryMessage] = useState("");

  function downloadBlob(
    blob: Blob,
    fileName: string
  ) {
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;

    document.body.appendChild(link);

    link.click();
    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  async function generateForecast() {
    try {
      setGenerating(true);
      setError("");
      setHistoryMessage("");
      setResult(null);

      const response = await fetch(
        "/api/ml/forecast/export",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            years,
          }),
        }
      );

      const data: ForecastResult =
        await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error ||
            "Failed to generate forecasts."
        );
      }

      setResult(data);

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setGenerating(false);
    }
  }

  async function downloadForecast() {
    if (!result?.GeneratedAt) {
      return;
    }

    try {
      setDownloading(true);
      setError("");

      const params = new URLSearchParams({
        generatedAt: result.GeneratedAt,
      });

      const response = await fetch(
        `/api/ml/forecast/download?${params.toString()}`
      );

      if (!response.ok) {
        const data = await response.json().catch(
          () => ({
            error: "Download failed.",
          })
        );

        throw new Error(
          data.error || "Download failed."
        );
      }

      const blob = await response.blob();

      const date = result.GeneratedAt.slice(0, 10);

      downloadBlob(
        blob,
        `EPI_Forecast_${date}_${result.ForecastYears}Years.xlsx`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download forecast."
      );
    } finally {
      setDownloading(false);
    }
  }

  async function downloadLastThreeMonths() {
    try {
      setDownloadingHistory(true);
      setError("");
      setHistoryMessage("");

      const response = await fetch(
        "/api/ml/forecast/history/download",
        {
          method: "GET",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(
          () => ({
            error:
              "Unable to download forecast history.",
          })
        );

        throw new Error(
          data.error ||
            "Unable to download forecast history."
        );
      }

      const blob = await response.blob();

      const today = new Date()
        .toISOString()
        .slice(0, 10);

      downloadBlob(
        blob,
        `EPI_Forecast_History_Last1yesr_${today}.zip`
      );

      setHistoryMessage(
        "Forecast history downloaded successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download forecast history."
      );
    } finally {
      setDownloadingHistory(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">
          ML Forecast Generation
        </h2>

        <p className="mt-1 text-sm text-slate-600">
          Select a forecast period of 1 to 5 years,
          generate updated annual energy forecasts
          and download your results.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label
            htmlFor="forecastYears"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Forecast Period
          </label>

          <select
            id="forecastYears"
            value={years}
            disabled={generating}
            onChange={(event) => {
              setYears(Number(event.target.value));
              setResult(null);
              setError("");
            }}
            className="min-w-44 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900"
          >
            {Array.from(
              { length: 5 },
              (_, index) => index + 1
            ).map((value) => (
              <option key={value} value={value}>
                {value}{" "}
                {value === 1 ? "Year" : "Years"}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={generateForecast}
          disabled={
            generating ||
            downloading ||
            downloadingHistory
          }
          className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {generating
            ? "Generating Forecast..."
            : "Generate Forecast"}
        </button>

        <button
          type="button"
          onClick={downloadForecast}
          disabled={
            !result?.success ||
            generating ||
            downloading ||
            downloadingHistory
          }
          className="rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {downloading
            ? "Downloading..."
            : "Download Forecast"}
        </button>

        <button
          type="button"
          onClick={downloadLastThreeMonths}
          disabled={
            generating ||
            downloading ||
            downloadingHistory
          }
          className="rounded-lg bg-slate-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {downloadingHistory
            ? "Downloading History..."
            : "Download Last 1 Year"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {historyMessage && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {historyMessage}
        </div>
      )}

      {result?.success && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-green-200 bg-green-50 p-5"
        >
          <h3 className="font-semibold text-green-800">
            Forecast Generated Successfully
          </h3>

          <div className="mt-3 grid grid-cols-1 gap-3 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-medium">
                Forecast Period
              </p>
              <p>
                {result.ForecastYears}{" "}
                {result.ForecastYears === 1
                  ? "year"
                  : "years"}
              </p>
            </div>

            <div>
              <p className="font-medium">
                Forecast Start
              </p>
              <p>
                {result.ForecastStartDate || "N/A"}
              </p>
            </div>

            <div>
              <p className="font-medium">
                Forecast End
              </p>
              <p>
                {result.ForecastEndDate || "N/A"}
              </p>
            </div>

            <div>
              <p className="font-medium">
                Forecast Days
              </p>
              <p>{result.ForecastDays ?? 0}</p>
            </div>

            <div>
              <p className="font-medium">
                Delivery Records
              </p>
              <p>
                {(
                  result.DeliveryRecords ?? 0
                ).toLocaleString()}
              </p>
            </div>

            <div>
              <p className="font-medium">
                Consumption Records
              </p>
              <p>
                {(
                  result.ConsumptionRecords ?? 0
                ).toLocaleString()}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-green-800">
            Your annual forecast has been generated.
            Download a copy to retain your results.
          </p>
        </div>
      )}
    </section>
  );
}