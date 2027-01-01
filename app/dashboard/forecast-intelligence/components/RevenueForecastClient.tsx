"use client";

import { useMemo } from "react";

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

interface RevenueForecastRecord {
  ForecastMonth: string;
  ForecastYear?: number;
  ForecastPeriodStart?: string;
  ForecastPeriodEnd?: string;
  RevenueForecast: number;
  Method?: string;
  HistoricalMonths?: number;
}

interface Props {
  data: RevenueForecastRecord[];
}

export default function RevenueForecastClient({
  data,
}: Props) {
  const { filters } = useFilters();

  const regions = filters.regions ?? [];
  const zones = filters.zones ?? [];
  const transformers = filters.substations ?? [];
  const meters = filters.meters ?? [];

  const hasGeographicFilters =
    regions.length > 0 ||
    zones.length > 0 ||
    transformers.length > 0 ||
    meters.length > 0;

  const forecasts = useMemo(() => {
    if (hasGeographicFilters) return [];

    return [...data]
      .filter((record) => {
        const year = Number(record.ForecastYear);
        const revenue = Number(record.RevenueForecast);

        return (
          Number.isInteger(year) &&
          year >= 1 &&
          year <= 5 &&
          Number.isFinite(revenue) &&
          revenue >= 0
        );
      })
      .sort(
        (a, b) =>
          Number(a.ForecastYear) -
          Number(b.ForecastYear)
      );
  }, [data, hasGeographicFilters]);

  function formatRevenue(value: number): string {
    return `R${(Number(value) / 1_000_000).toFixed(2)}M`;
  }

  function formatDate(date?: string): string {
    if (!date) return "";

    const parsed = new Date(`${date}T00:00:00Z`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-ZA", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  const chartData = forecasts.map((record) => ({
    ...record,
    PeriodLabel: `${formatDate(
      record.ForecastPeriodStart
    )} – ${formatDate(record.ForecastPeriodEnd)}`,
  }));

  const singleYear = chartData.length === 1;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Revenue Forecast
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Annual revenue forecast derived from ML
        consumption predictions and historical tariffs.
      </p>

      {hasGeographicFilters ? (
        <div
          role="status"
          className="h-[320px] flex items-center justify-center text-amber-700 text-center px-4"
        >
          Geographic filtering is not yet available
          for aggregated annual revenue forecasts.
          Clear the selected filters to view
          the complete forecast.
        </div>
      ) : forecasts.length === 0 ? (
        <div className="h-[320px] flex items-center justify-center text-slate-500">
          No annual ML revenue forecasts available.
        </div>
      ) : (
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{
                top: 15,
                right: 20,
                left: 20,
                bottom: 30,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="PeriodLabel"
                tick={{ fontSize: 10 }}
                interval={0}
                height={55}
              />

              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={formatRevenue}
              />

              <Tooltip
                formatter={(value) => [
                  `R ${Number(value ?? 0).toLocaleString(
                    "en-ZA",
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}`,
                  "Forecast Revenue",
                ]}
              />

              {singleYear ? (
                <Bar
                  dataKey="RevenueForecast"
                  fill="#9333ea"
                  maxBarSize={80}
                  radius={[6, 6, 0, 0]}
                />
              ) : (
                <Line
                  type="monotone"
                  dataKey="RevenueForecast"
                  stroke="#9333ea"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="text-xs text-slate-500 mt-3">
        Revenue is an indicative scenario calculated
        from ML consumption forecasts and historical
        tariff rates. It is not a separately trained
        ML revenue prediction.
      </p>
    </div>
  );
}