"use client";

import { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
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
  ForecastPeriodStart?: string;
  ForecastPeriodEnd?: string;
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

  const regionKey = JSON.stringify(
    filters.regions ?? []
  );

  const zoneKey = JSON.stringify(
    filters.zones ?? []
  );

  const transformerKey = JSON.stringify(
    filters.substations ?? []
  );

  const meterKey = JSON.stringify(
    filters.meters ?? []
  );

  const hasGeographicFilters =
    regionKey !== "[]" ||
    zoneKey !== "[]" ||
    transformerKey !== "[]" ||
    meterKey !== "[]";

  // =====================================================
  // LOAD DAILY FORECASTS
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

        const regions: string[] =
          JSON.parse(regionKey);

        const zones: string[] =
          JSON.parse(zoneKey);

        const transformers: string[] =
          JSON.parse(transformerKey);

        const meters: string[] =
          JSON.parse(meterKey);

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
          setDailyForecasts(
            result.forecasts ?? []
          );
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
  // DATE FORMATTING
  // =====================================================

  function formatDate(
    date: string,
    includeDay = true
  ): string {
    if (!date) return "";

    const parsed = new Date(
      `${date.slice(0, 10)}T00:00:00Z`
    );

    if (Number.isNaN(parsed.getTime())) {
      return date;
    }

    return parsed.toLocaleDateString("en-ZA", {
      year: "numeric",
      month: "short",
      day: includeDay ? "2-digit" : undefined,
      timeZone: "UTC",
    });
  }

  // =====================================================
  // PREPARE ANNUAL FORECASTS
  // =====================================================

  const annualForecasts = useMemo(() => {
    if (hasGeographicFilters) {
      return [];
    }

    return [...annualData]
      .filter(
        (record) =>
          record.ForecastDate &&
          Number.isInteger(
            Number(record.ForecastYear)
          ) &&
          Number(record.ForecastYear) >= 1 &&
          Number(record.ForecastYear) <= 5 &&
          Number.isFinite(
            Number(record.PeakDemandForecastMW)
          )
      )
      .sort(
        (a, b) =>
          a.ForecastYear - b.ForecastYear
      );
  }, [annualData, hasGeographicFilters]);

  const annualChartData = useMemo(() => {
    return annualForecasts.map((record) => {
      const start =
        record.ForecastPeriodStart ||
        record.ForecastDate;

      const end =
        record.ForecastPeriodEnd;

      const periodLabel = end
        ? `${formatDate(start)} – ${formatDate(end)}`
        : `Year ${record.ForecastYear}`;

      return {
        ...record,
        PeriodLabel: periodLabel,
      };
    });
  }, [annualForecasts]);

  // =====================================================
  // PREPARE DAILY FORECASTS
  // =====================================================

  const dailyChartData = useMemo(() => {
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
  }, [dailyForecasts]);

  // =====================================================
  // SELECT DISPLAY
  // =====================================================

  const forecasts =
    view === "ANNUAL"
      ? annualChartData
      : dailyChartData;

  const singleYear =
    view === "ANNUAL" &&
    annualChartData.length === 1;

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
            Annual Demand Baseline (1–5 Years)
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
            <ComposedChart
              data={forecasts}
              margin={{
                top: 20,
                right: 30,
                left: 10,
                bottom:
                  view === "DAILY"
                    ? 70
                    : 45,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey={
                  view === "DAILY"
                    ? "ForecastDate"
                    : "PeriodLabel"
                }
                tickFormatter={
                  view === "DAILY"
                    ? (value) =>
                        formatDate(
                          String(value)
                        )
                    : undefined
                }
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
                interval={
                  view === "DAILY"
                    ? "preserveStartEnd"
                    : 0
                }
                height={
                  view === "DAILY"
                    ? 80
                    : 65
                }
                tick={{
                  fontSize:
                    view === "DAILY"
                      ? 11
                      : 10,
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
                  view === "DAILY"
                    ? `Forecast date: ${formatDate(
                        String(label)
                      )}`
                    : `Forecast period: ${String(label)}`
                }
                formatter={(value) => [
                  `${Number(
                    value ?? 0
                  ).toLocaleString("en-ZA", {
                    maximumFractionDigits: 4,
                  })} MW`,
                  view === "DAILY"
                    ? "Peak Demand Baseline"
                    : "Annual Demand Estimate",
                ]}
              />

              {singleYear ? (
                <Bar
                  dataKey="PeakDemandForecastMW"
                  fill="#2563eb"
                  maxBarSize={80}
                  radius={[6, 6, 0, 0]}
                />
              ) : (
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
              )}
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}