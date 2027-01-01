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
  Legend,
} from "recharts";

import { useFilters } from "../../context/FilterContext";
import { useHistoricalDateRange } from "./HistoricalForecastPerformance";

interface ForecastVsActualRecord {
  date: string;
  actual: number;
  forecast: number;
  variance: number;
  variancePercent: number | null;
}

interface Props {
  data: ForecastVsActualRecord[];
}

export default function EnergyDeliveredVsActualClient({
  data,
}: Props) {
  const { filters } = useFilters();
  const { fromDate, toDate } = useHistoricalDateRange();

  const [chartData, setChartData] =
    useState<ForecastVsActualRecord[]>(data);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const regionKey = JSON.stringify(filters.regions ?? []);
  const zoneKey = JSON.stringify(filters.zones ?? []);

  const substationKey = JSON.stringify(
    filters.deliverySubstations?.length
      ? filters.deliverySubstations
      : filters.substations ?? []
  );

  const feederKey = JSON.stringify(
    filters.deliveryFeeders?.length
      ? filters.deliveryFeeders
      : filters.executiveFeeders ?? []
  );

  const meterKey = JSON.stringify(
    filters.deliveryMeters?.length
      ? filters.deliveryMeters
      : filters.meters ?? []
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadComparison() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        const regions: string[] = JSON.parse(regionKey);
        const zones: string[] = JSON.parse(zoneKey);
        const substations: string[] =
          JSON.parse(substationKey);
        const feeders: string[] = JSON.parse(feederKey);
        const meters: string[] = JSON.parse(meterKey);

        regions.forEach((value) =>
          params.append("region", value)
        );

        zones.forEach((value) =>
          params.append("zone", value)
        );

        substations.forEach((value) =>
          params.append("substation", value)
        );

        feeders.forEach((value) =>
          params.append("feeder", value)
        );

        meters.forEach((value) =>
          params.append("meter", value)
        );

        const response = await fetch(
          `/api/forecast-vs-actual?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Failed to load forecast comparison."
          );
        }

        const result = await response.json();

        if (result.status !== "success") {
          throw new Error(
            result.message ??
              "Forecast comparison failed."
          );
        }

        if (!controller.signal.aborted) {
          setChartData(result.data ?? []);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error(
          "Forecast comparison error:",
          err
        );

        setChartData([]);
        setError(
          "Unable to load forecast comparison."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadComparison();

    return () => controller.abort();
  }, [
    regionKey,
    zoneKey,
    substationKey,
    feederKey,
    meterKey,
  ]);

  const filteredData = useMemo(() => {
    return chartData.filter((row) => {
      if (fromDate && row.date < fromDate) return false;
      if (toDate && row.date > toDate) return false;
      return true;
    });
  }, [chartData, fromDate, toDate]);

  const formatEnergy = (value: number) =>
    `${value.toLocaleString("en-ZA", {
      maximumFractionDigits: 2,
    })} MWh`;

  const formatVariance = (value: number | null) =>
    value === null
      ? "N/A"
      : `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

  return (
    <div className="w-full">
      {loading ? (
        <div className="h-[340px] flex items-center justify-center text-slate-500">
          Updating forecast comparison...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="h-[340px] flex items-center justify-center text-red-600"
        >
          {error}
        </div>
      ) : filteredData.length === 0 ? (
        <div className="h-[340px] flex items-center justify-center text-slate-500">
          No historical forecast data for the selected period.
        </div>
      ) : (
        <div className="h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={filteredData}
              margin={{
                top: 15,
                right: 25,
                left: 10,
                bottom: 25,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickMargin={10}
                minTickGap={20}
              />

              <YAxis
                tick={{ fontSize: 11 }}
                width={65}
                tickFormatter={(value) =>
                  Number(value).toLocaleString("en-ZA", {
                    maximumFractionDigits: 0,
                  })
                }
                label={{
                  value: "MWh",
                  angle: -90,
                  position: "insideLeft",
                }}
              />

              <Tooltip
                content={({ active, payload, label }) => {
                  if (
                    !active ||
                    !payload ||
                    payload.length === 0
                  ) {
                    return null;
                  }

                  const row = payload[0]
                    .payload as ForecastVsActualRecord;

                  return (
                    <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-sm">
                      <p className="font-semibold text-slate-900 mb-2">
                        {label}
                      </p>

                      <p className="text-blue-600">
                        Forecast: {formatEnergy(row.forecast)}
                      </p>

                      <p className="text-green-600">
                        Actual: {formatEnergy(row.actual)}
                      </p>

                      <div className="border-t border-slate-200 mt-2 pt-2">
                        <p className="text-slate-700">
                          Variance: {formatEnergy(row.variance)}
                        </p>

                        <p className="font-semibold text-slate-900">
                          Variance %:{" "}
                          {formatVariance(row.variancePercent)}
                        </p>
                      </div>
                    </div>
                  );
                }}
              />

              <Legend
                verticalAlign="top"
                height={36}
                iconType="line"
              />

              <Line
                type="monotone"
                dataKey="forecast"
                name="Forecast"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{
                  r: 3,
                  fill: "#2563eb",
                  strokeWidth: 0,
                }}
                activeDot={{ r: 5 }}
              />

              <Line
                type="monotone"
                dataKey="actual"
                name="Actual"
                stroke="#16a34a"
                strokeWidth={2.5}
                dot={{
                  r: 3,
                  fill: "#16a34a",
                  strokeWidth: 0,
                }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}