"use client";

import { useMemo } from "react";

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

interface ConsumptionForecastRecord {
  ForecastDate: string;
  EnergyConsumptionForecastMWh: number;
  Method: string;
  HistoricalDays: number;
}

interface Props {
  data: ConsumptionForecastRecord[];
}

export default function EnergyConsumptionForecastClient({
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

  // =====================================================
  // FORECAST DATA
  // =====================================================

  const forecasts = useMemo(() => {
    if (hasGeographicFilters) {
      return [];
    }

    return [...data]
      .filter(
        (record) =>
          record.ForecastDate &&
          Number.isFinite(
            Number(
              record.EnergyConsumptionForecastMWh
            )
          )
      )
      .sort((a, b) =>
        a.ForecastDate.localeCompare(
          b.ForecastDate
        )
      );
  }, [data, hasGeographicFilters]);

  // =====================================================
  // ACTIVE MODEL INFORMATION
  // =====================================================

  const modelMethods = useMemo(() => {
    return [
      ...new Set(
        forecasts
          .map((record) => record.Method)
          .filter(Boolean)
      ),
    ];
  }, [forecasts]);

  const modelDescription =
    modelMethods.length > 0
      ? modelMethods.join("; ")
      : "No active forecast model available";

  // =====================================================
  // DATE FORMAT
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
        timeZone: "UTC",
      }
    );
  }

  // =====================================================
  // CHART
  // =====================================================

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Consumption Forecast
      </h2>

      <p className="text-sm text-slate-600 mb-4">
        Annual energy consumption forecasts generated
        using the currently selected ML forecasting model.
      </p>

      {!hasGeographicFilters && forecasts.length > 0 && (
        <div className="mb-4 rounded-lg border border-green-100 bg-green-50 p-3">
          <p className="text-xs font-semibold text-green-900">
            Forecast Model
          </p>

          <p className="mt-1 text-sm text-green-800">
            {modelDescription}
          </p>
        </div>
      )}

      {hasGeographicFilters ? (
        <div
          role="status"
          className="h-[320px] flex items-center justify-center px-4 text-center text-amber-700"
        >
          Geographic filtering is not yet available
          for aggregated annual ML forecasts.
          Clear the selected filters to view
          the complete forecast.
        </div>
      ) : forecasts.length === 0 ? (
        <div className="h-[320px] flex items-center justify-center text-slate-500">
          No approved annual ML consumption forecasts
          available.
        </div>
      ) : (
        <div className="h-[320px]">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <LineChart
              data={forecasts}
              margin={{
                top: 10,
                right: 20,
                left: 15,
                bottom: 10,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="ForecastDate"
                tick={{
                  fontSize: 11,
                }}
                tickFormatter={formatPeriod}
              />

              <YAxis
                tick={{
                  fontSize: 11,
                }}
                tickFormatter={(value) =>
                  Number(value).toLocaleString(
                    "en-ZA",
                    {
                      maximumFractionDigits: 0,
                    }
                  )
                }
                label={{
                  value: "MWh",
                  angle: -90,
                  position: "insideLeft",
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
                      maximumFractionDigits: 2,
                    }
                  )} MWh`,
                  "ML Forecast Energy Consumption",
                ]}
              />

              <Line
                type="monotone"
                dataKey="EnergyConsumptionForecastMWh"
                stroke="#16a34a"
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
        </div>
      )}

      <p className="mt-3 text-xs text-slate-500">
        Annual forecasts are calculated from daily
        ML predictions. Provisional and
        estimated-history forecasts are excluded.
      </p>
    </div>
  );
}