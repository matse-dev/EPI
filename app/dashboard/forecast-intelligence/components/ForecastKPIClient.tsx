"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";

interface ForecastRow {
  EnergyDeliveredForecastMWh?: number;
  EnergyConsumptionForecastMWh?: number;
  RevenueForecast?: number;
}

interface Props {
  initialDelivered: number;
  initialConsumed: number;
  initialRevenue: number;
  accuracy: number | null;
}

interface ForecastTotals {
  delivered: number | null;
  consumed: number | null;
  revenue: number | null;
}

export default function ForecastKPIClient({
  initialDelivered,
  initialConsumed,
  initialRevenue,
  accuracy,
}: Props) {
  const { filters } = useFilters();

  const [totals, setTotals] = useState<ForecastTotals>({
    delivered: initialDelivered,
    consumed: initialConsumed,
    revenue: initialRevenue,
  });

  const [loading, setLoading] = useState(false);

  const regionKey = JSON.stringify(filters.regions ?? []);
  const zoneKey = JSON.stringify(filters.zones ?? []);
  const transformerKey = JSON.stringify(filters.substations ?? []);
  const meterKey = JSON.stringify(filters.meters ?? []);
  const feederKey = JSON.stringify(filters.executiveFeeders ?? []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTotals() {
      setLoading(true);

      const regions: string[] = JSON.parse(regionKey);
      const zones: string[] = JSON.parse(zoneKey);
      const transformers: string[] = JSON.parse(transformerKey);
      const meters: string[] = JSON.parse(meterKey);
      const feeders: string[] = JSON.parse(feederKey);

      function buildParams(includeFeeder: boolean) {
        const params = new URLSearchParams();

        regions.forEach((value) => params.append("region", value));
        zones.forEach((value) => params.append("zone", value));
        transformers.forEach((value) =>
          params.append("transformer", value)
        );
        meters.forEach((value) => params.append("meter", value));

        if (includeFeeder) {
          feeders.forEach((value) =>
            params.append("feeder", value)
          );
        }

        return params.toString();
      }

      async function getTotal(
        url: string,
        field: keyof ForecastRow
      ): Promise<number | null> {
        const response = await fetch(url, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Forecast request failed.");
        }

        const result = await response.json();

        if (result.status !== "success") {
          throw new Error("Forecast calculation failed.");
        }

        const forecasts: ForecastRow[] = result.forecasts ?? [];

        if (forecasts.length === 0) {
          return null;
        }

        return forecasts.reduce(
          (sum, row) => sum + Number(row[field] ?? 0),
          0
        );
      }

      try {
        const [delivered, consumed, revenue] = await Promise.all([
          getTotal(
            `/api/energy-forecast?${buildParams(true)}`,
            "EnergyDeliveredForecastMWh"
          ),
          getTotal(
            `/api/consumption-forecast?${buildParams(false)}`,
            "EnergyConsumptionForecastMWh"
          ),
          getTotal(
            `/api/revenue-forecast?${buildParams(false)}`,
            "RevenueForecast"
          ),
        ]);

        if (!controller.signal.aborted) {
          setTotals({ delivered, consumed, revenue });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Forecast KPI error:", error);
          setTotals({
            delivered: null,
            consumed: null,
            revenue: null,
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadTotals();

    return () => controller.abort();
  }, [regionKey, zoneKey, transformerKey, meterKey, feederKey]);

  const kpis = [
    {
      label: "Energy Delivered Forecast (30 Days)",
      value:
        totals.delivered === null
          ? "N/A"
          : `${(totals.delivered / 1000).toFixed(2)} GWh`,
    },
    {
      label: "Energy Consumption Forecast (30 Days)",
      value:
        totals.consumed === null
          ? "N/A"
          : `${(totals.consumed / 1000).toFixed(2)} GWh`,
    },
    {
      label: "Revenue Forecast (12 Months)",
      value:
        totals.revenue === null
          ? "N/A"
          : `R${(totals.revenue / 1_000_000).toFixed(2)}M`,
    },
    {
      label: "Energy Forecast Accuracy",
      value:
        accuracy === null
          ? "N/A"
          : `${accuracy.toFixed(2)}%`,
    },
    {
      label: "Forecast Method",
      value: "Moving Average",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-sm text-slate-600">
            {kpi.label}
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-2">
            {loading ? "Updating..." : kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}