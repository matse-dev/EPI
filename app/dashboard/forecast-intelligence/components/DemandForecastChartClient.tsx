"use client";

import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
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

interface Props {
  data: PeakDemandForecastRecord[];
}

export default function DemandForecastChartClient({
  data,
}: Props) {
  const { filters } = useFilters();

  const [forecasts, setForecasts] =
    useState<PeakDemandForecastRecord[]>(data);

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
          setForecasts(result.forecasts ?? []);
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        console.error(
          "Peak demand forecast error:",
          err
        );

        setForecasts([]);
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
  }, [regionKey, zoneKey, transformerKey, meterKey]);

  return (
    <div className="h-full min-h-0">
      {loading ? (
        <div className="h-full flex items-center justify-center text-slate-500">
          Updating peak demand forecast...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="h-full flex items-center justify-center text-red-600"
        >
          {error}
        </div>
      ) : forecasts.length === 0 ? (
        <div className="h-full flex items-center justify-center text-slate-500">
          Insufficient historical demand data for the selected filters.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={forecasts}
            margin={{
              top: 20,
              right: 40,
              left: 10,
              bottom: 80,
            }}
          >
            <XAxis
              dataKey="ForecastDate"
              angle={-90}
              textAnchor="end"
              interval="preserveStartEnd"
              height={80}
              tick={{ fontSize: 11 }}
            />

            <YAxis unit=" MW" />

            <Tooltip
              formatter={(value) => [
                `${Number(value ?? 0).toLocaleString(
                  "en-ZA",
                  {
                    maximumFractionDigits: 2,
                  }
                )} MW`,
                "Forecast Peak Demand",
              ]}
            />

            <Line
              type="monotone"
              dataKey="PeakDemandForecastMW"
              stroke="#2563eb"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}