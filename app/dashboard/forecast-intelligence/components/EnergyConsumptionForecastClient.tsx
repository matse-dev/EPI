"use client";

import { useEffect, useState } from "react";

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

  const [forecasts, setForecasts] =
    useState<ConsumptionForecastRecord[]>(data);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const regionKey = JSON.stringify(filters.regions ?? []);
  const zoneKey = JSON.stringify(filters.zones ?? []);
  const transformerKey = JSON.stringify(
    filters.substations ?? []
  );
  const meterKey = JSON.stringify(filters.meters ?? []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFilteredForecasts() {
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
          `/api/consumption-forecast?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Failed to load ML consumption forecast."
          );
        }

        const result = await response.json();

        if (result.status !== "success") {
          throw new Error(
            result.message ??
              "ML consumption forecast request failed."
          );
        }

        if (!controller.signal.aborted) {
          setForecasts(result.forecasts ?? []);

          if (
            (transformers.length > 0 ||
              meters.length > 0) &&
            (result.forecasts ?? []).length === 0
          ) {
            setError(
              "Transformer and meter-level ML forecasts " +
                "are not available yet. Clear these filters " +
                "to view province or town forecasts."
            );
          }
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        console.error(
          "ML consumption forecast filtering error:",
          err
        );

        setForecasts([]);

        setError(
          "Unable to load the selected ML consumption forecast."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadFilteredForecasts();

    return () => controller.abort();
  }, [regionKey, zoneKey, transformerKey, meterKey]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Consumption Forecast
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Projected daily energy consumption using
        Ridge Regression machine learning forecasts.
      </p>

      {loading ? (
        <div className="h-[320px] flex items-center justify-center text-slate-500">
          Updating ML forecast...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="h-[320px] flex items-center justify-center text-red-600 text-center px-4"
        >
          {error}
        </div>
      ) : forecasts.length === 0 ? (
        <div className="h-[320px] flex items-center justify-center text-slate-500">
          No approved ML consumption forecasts
          available for the selected geography.
        </div>
      ) : (
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecasts}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="ForecastDate"
                tick={{ fontSize: 11 }}
              />

              <YAxis
                tick={{ fontSize: 11 }}
                label={{
                  value: "MWh",
                  angle: -90,
                  position: "insideLeft",
                }}
              />

              <Tooltip
                formatter={(value) => [
                  `${Number(value ?? 0).toLocaleString(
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
                dot={false}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="text-xs text-slate-500 mt-3">
        Forecasts are generated using trained Ridge
        Regression models and historical consumption
        readings. Provisional and estimated-history
        forecasts are excluded from this visual.
      </p>
    </div>
  );
}