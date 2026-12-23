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

interface ForecastRecord {
  ForecastDate: string;
  EnergyDeliveredForecastMWh: number;
  Method: string;
  HistoricalDays: number;
}

interface Props {
  data: ForecastRecord[];
}

export default function EnergyDeliveredForecastClient({
  data,
}: Props) {
  const { filters } = useFilters();

  const [forecasts, setForecasts] =
    useState<ForecastRecord[]>(data);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const regions = filters.regions ?? [];
  const zones = filters.zones ?? [];
  const feeders = filters.executiveFeeders ?? [];

  // Stable dependencies for multi-select filters
  const regionKey = JSON.stringify(regions);
  const zoneKey = JSON.stringify(zones);
  const feederKey = JSON.stringify(feeders);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFilteredForecasts() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        const selectedRegions: string[] =
          JSON.parse(regionKey);

        const selectedZones: string[] =
          JSON.parse(zoneKey);

        const selectedFeeders: string[] =
          JSON.parse(feederKey);

        selectedRegions.forEach((value) => {
          params.append("region", value);
        });

        selectedZones.forEach((value) => {
          params.append("zone", value);
        });

        selectedFeeders.forEach((value) => {
          params.append("feeder", value);
        });

        const response = await fetch(
          `/api/energy-forecast?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Failed to load energy forecast."
          );
        }

        const result = await response.json();

        if (result.status !== "success") {
          throw new Error(
            result.message ??
              "Forecast request failed."
          );
        }

        if (!controller.signal.aborted) {
          setForecasts(result.forecasts ?? []);
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        console.error(
          "Energy forecast filtering error:",
          err
        );

        setForecasts([]);
        setError(
          "Unable to load the selected forecast."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadFilteredForecasts();

    return () => {
      controller.abort();
    };
  }, [regionKey, zoneKey, feederKey]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">

      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Delivered Forecast
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Projected daily energy delivery using the
        seven-day moving average baseline.
      </p>

      {loading ? (
        <div className="h-[320px] flex items-center justify-center text-slate-500">
          Updating forecast...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="h-[320px] flex items-center justify-center text-red-600"
        >
          {error}
        </div>
      ) : forecasts.length === 0 ? (
        <div className="h-[320px] flex items-center justify-center text-slate-500">
          Insufficient historical data for the selected filters.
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
                tickFormatter={(value) =>
                  `${Number(value).toFixed(0)}`
                }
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
                  "Forecast Energy Delivered",
                ]}
              />

              <Line
                type="monotone"
                dataKey="EnergyDeliveredForecastMWh"
                stroke="#2563eb"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
              />

            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="text-xs text-slate-500 mt-3">
        Statistical forecasting baseline using the latest
        seven complete historical days. Not yet generated
        by a machine learning model.
      </p>

    </div>
  );
}