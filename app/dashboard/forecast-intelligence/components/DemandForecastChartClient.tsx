"use client";

import { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { useFilters } from "../../context/FilterContext";

interface PeakDemandForecastRecord {
  ForecastDate: string;
  PeakDemandForecastMW: number;
  Method: string;
  HistoricalDays: number;
  DataCoverage: string;
}

interface AnnualDemandChartRecord {
  ForecastDate: string;
  ForecastYear: number;
  PeakDemandForecastMW: number;
  Method: string;
  HistoricalDays: number;
  DataCoverage: string;
}

interface Props {
  data: PeakDemandForecastRecord[];
  annualData: AnnualDemandChartRecord[];
}

type ForecastView = "DAILY" | "ANNUAL";

export default function DemandForecastChartClient({
  data,
  annualData,
}: Props) {
  const { filters } = useFilters();

  const [view, setView] =
    useState<ForecastView>("DAILY");

  const [dailyForecasts, setDailyForecasts] =
    useState<PeakDemandForecastRecord[]>(data);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const regionKey = JSON.stringify(filters.regions ?? []);
  const zoneKey = JSON.stringify(filters.zones ?? []);
  const transformerKey = JSON.stringify(
    filters.substations ?? []
  );
  const meterKey = JSON.stringify(filters.meters ?? []);

  const hasGeographicFilters =
    regionKey !== "[]" ||
    zoneKey !== "[]" ||
    transformerKey !== "[]" ||
    meterKey !== "[]";

  // =====================================================
  // LOAD DAILY FORECASTS WITH FILTERS
  // =====================================================

  useEffect(() => {
    if (view !== "DAILY") {
      return;
    }

    const controller = new AbortController();

    async function loadForecasts() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        const regions: string[] = JSON.parse(regionKey);
        const zones: string[] = JSON.parse(zoneKey);
        const transformers: string[] =
          JSON.parse(transformerKey);
        const meters: string[] = JSON.parse(meterKey);

        regions.forEach((value) =>
          params.append("region", value)
        );

        zones.forEach((value) =>
          params.append("zone", value)
        );

        transformers.forEach((value) =>
          params.append("transformer", value)
        );

        meters.forEach((value) =>
          params.append("meter", value)
        );

        const response = await fetch(
          `/api/peak-demand-forecast?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Failed to load peak demand forecast."
          );
        }

        const result = await response.json();

        if (result.status !== "success") {
          throw new Error(
            result.message ??
              "Peak demand forecast request failed."
          );
        }

        if (!controller.signal.aborted) {
          setDailyForecasts(result.forecasts ?? []);
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        console.error(
          "Peak demand forecast error:",
          err
        );

        setDailyForecasts([]);
        setError(
          "Unable to load the selected peak demand forecast."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadForecasts();

    return () => controller.abort();
  }, [
    view,
    regionKey,
    zoneKey,
    transformerKey,
    meterKey,
  ]);

  // =====================================================
  // SELECT CHART DATA
  // =====================================================

  const forecasts = useMemo(() => {
    if (view === "ANNUAL") {
      if (hasGeographicFilters) {
        return [];
      }

      return [...annualData]
        .filter(
          (record) =>
            record.ForecastDate &&
            Number.isFinite(
              Number(record.PeakDemandForecastMW)
            )
        )
        .sort(
          (a, b) =>
            a.ForecastYear - b.ForecastYear
        );
    }

    return [...dailyForecasts]
      .filter(
        (record) =>
          record.ForecastDate &&
          Number.isFinite(
            Number(record.PeakDemandForecastMW)
          )
      )
      .sort((a, b) =>
        a.ForecastDate.localeCompare(
          b.ForecastDate
        )
      );
  }, [
    view,
    annualData,
    dailyForecasts,
    hasGeographicFilters,
  ]);

  // =====================================================
  // FORMAT LABELS
  // =====================================================

  function formatPeriod(
    date: string
  ): string {
    if (!date) {
      return "";
    }

    const parsed = new Date(
      `${date}T00:00:00Z`
    );

    if (Number.isNaN(parsed.getTime())) {
      return date;
    }

    return parsed.toLocaleDateString(
      "en-ZA",
      {
        year: "numeric",
        month: "short",
        day:
          view === "DAILY"
            ? "2-digit"
            : undefined,
        timeZone: "UTC",
      }
    );
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* FORECAST VIEW SELECTOR */}
      <div className="mb-4 flex items-center gap-3">
        <label
          htmlFor="demandForecastView"
          className="text-sm font-semibold text-slate-700"
        >
          Forecast View
        </label>

        <select
          id="demandForecastView"
          value={view}
          onChange={(event) =>
            setView(
              event.target.value as ForecastView
            )
          }
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          <option value="DAILY">
            30-Day Baseline
          </option>

          <option value="ANNUAL">
            Annual Forecast (1–5 Years)
          </option>
        </select>
      </div>

      {/* CHART AREA */}
      <div className="min-h-0 flex-1">
        {view === "ANNUAL" &&
        hasGeographicFilters ? (
          <div
            role="status"
            className="flex h-full items-center justify-center px-4 text-center text-amber-700"
          >
            Geographic filtering is not yet available
            for aggregated annual demand forecasts.
            Clear the selected filters to view
            the complete forecast.
          </div>
        ) : view === "DAILY" && loading ? (
          <div className="flex h-full items-center justify-center text-slate-500">
            Updating peak demand forecast...
          </div>
        ) : view === "DAILY" && error ? (
          <div
            role="alert"
            className="flex h-full items-center justify-center text-red-600"
          >
            {error}
          </div>
        ) : forecasts.length === 0 ? (
          <div className="flex h-full items-center justify-center text-slate-500">
            No demand forecast data available.
          </div>
        ) : (
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <LineChart
              data={forecasts}
              margin={{
                top: 20,
                right: 30,
                left: 10,
                bottom:
                  view === "DAILY"
                    ? 70
                    : 20,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="ForecastDate"
                tickFormatter={formatPeriod}
                angle={
                  view === "DAILY"
                    ? -90
                    : 0
                }
                textAnchor={
                  view === "DAILY"
                    ? "end"
                    : "middle"
                }
                interval="preserveStartEnd"
                height={
                  view === "DAILY"
                    ? 80
                    : 40
                }
                tick={{
                  fontSize: 11,
                }}
              />

              <YAxis
                unit=" MW"
                tick={{
                  fontSize: 11,
                }}
              />

              <Tooltip
                labelFormatter={(label) =>
                  `Forecast period: ${formatPeriod(
                    String(label)
                  )}`
                }
                formatter={(value) => [
                  `${Number(
                    value ?? 0
                  ).toLocaleString(
                    "en-ZA",
                    {
                      maximumFractionDigits: 4,
                    }
                  )} MW`,
                  view === "DAILY"
                    ? "Peak Demand Baseline"
                    : "Annual Demand Estimate",
                ]}
              />

              <Line
                type="monotone"
                dataKey="PeakDemandForecastMW"
                stroke="#2563eb"
                strokeWidth={3}
                dot={{
                  r: 4,
                }}
                activeDot={{
                  r: 6,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}