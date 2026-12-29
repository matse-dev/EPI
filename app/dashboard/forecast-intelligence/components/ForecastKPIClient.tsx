"use client";

import { useEffect, useState } from "react";

interface Props {
  initialDelivered: number;
  initialConsumed: number;
  initialRevenue: number;
  accuracy: number | null;
}

interface MLRevenueRecord {
  ForecastMonth: string;
  RevenueForecast: number;
}

interface MLRevenueSummary {
  totalRevenueForecast?: number;
  TotalRevenueForecast?: number;
}

interface MLRevenueResponse {
  success?: boolean;
  status?: string;

  records?: MLRevenueRecord[];
  Records?: MLRevenueRecord[];

  summary?: MLRevenueSummary;

  TotalRevenueForecast?: number;

  error?: string;
  Error?: string;
}

export default function ForecastKPIClient({
  initialDelivered,
  initialConsumed,
  accuracy,
}: Props) {
  const [revenue, setRevenue] =
    useState<number | null>(null);

  const [revenueLoading, setRevenueLoading] =
    useState(true);

  const [revenueError, setRevenueError] =
    useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRevenue() {
      try {
        setRevenueLoading(true);
        setRevenueError(false);

        const response = await fetch(
          "/api/ml/revenue-forecast",
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            "ML revenue forecast request failed."
          );
        }

        const data: MLRevenueResponse =
          await response.json();

        if (
          data.success === false ||
          data.status === "error" ||
          data.error ||
          data.Error
        ) {
          throw new Error(
            data.error ||
              data.Error ||
              "ML revenue forecast unavailable."
          );
        }

        // Support both existing and updated
        // revenue API response structures.
        const records =
          data.records ??
          data.Records ??
          [];

        const calculatedTotal = records.reduce(
          (sum, row) => {
            const value = Number(
              row.RevenueForecast
            );

            return Number.isFinite(value) &&
              value >= 0
              ? sum + value
              : sum;
          },
          0
        );

        const total = Number(
          data.summary?.totalRevenueForecast ??
            data.summary?.TotalRevenueForecast ??
            data.TotalRevenueForecast ??
            calculatedTotal
        );

        if (
          !Number.isFinite(total) ||
          total < 0 ||
          (
            records.length === 0 &&
            data.summary?.totalRevenueForecast ===
              undefined &&
            data.summary?.TotalRevenueForecast ===
              undefined &&
            data.TotalRevenueForecast === undefined
          )
        ) {
          if (!controller.signal.aborted) {
            setRevenue(null);
            setRevenueError(true);
          }

          return;
        }

        if (!controller.signal.aborted) {
          setRevenue(total);
          setRevenueError(false);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error(
          "ML revenue KPI error:",
          error
        );

        setRevenue(null);
        setRevenueError(true);
      } finally {
        if (!controller.signal.aborted) {
          setRevenueLoading(false);
        }
      }
    }

    loadRevenue();

    return () => controller.abort();
  }, []);

  function formatEnergy(
    value: number
  ): string {
    if (
      !Number.isFinite(value) ||
      value < 0
    ) {
      return "N/A";
    }

    return `${(
      value / 1000
    ).toFixed(2)} GWh`;
  }

  function formatRevenue(
    value: number | null
  ): string {
    if (
      value === null ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      return "N/A";
    }

    return `R${(
      value / 1_000_000
    ).toFixed(2)}M`;
  }

  const kpis = [
    {
      label:
        "Energy Delivered Forecast",

      value:
        formatEnergy(initialDelivered),

      description:
        "Generated annual ML forecast",
    },
    {
      label:
        "Energy Consumption Forecast",

      value:
        formatEnergy(initialConsumed),

      description:
        "Generated annual ML forecast",
    },
    {
      label:
        "Revenue Forecast",

      value:
        revenueLoading
          ? "Updating..."
          : formatRevenue(revenue),

      description:
        revenueError
          ? "Revenue forecast unavailable"
          : "ML consumption-derived revenue scenario",
    },
    {
      label:
        "ML Delivery Validation Accuracy",

      value:
        accuracy === null
          ? "N/A"
          : `${accuracy.toFixed(2)}%`,

      description:
        "Ridge Regression validation",
    },
    {
      label:
        "Energy Forecast Method",

      value:
        "Ridge Regression",

      description:
        "Recursive annual forecasting",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="rounded-lg border border-slate-200 bg-white p-4 shadow"
        >
          <p className="text-sm text-slate-600">
            {kpi.label}
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {kpi.value}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {kpi.description}
          </p>
        </div>
      ))}
    </div>
  );
}