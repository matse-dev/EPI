"use client";

import { useEffect, useMemo, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import DeliveryConsumptionVarianceClient from "./DeliveryConsumptionVarianceClient";

interface VarianceRecord {
  province: string;
  town: string;
  substationID: string;
  feederID: string;
  deliveredMWh: number;
  consumedMWh: number;
  varianceMWh: number;
  variancePercent: number | null;
}

interface ChartRecord {
  location: string;
  delivered: number;
  consumed: number;
}

export default function DeliveryConsumptionVariance() {
  const { filters } = useFilters();

  const [records, setRecords] = useState<VarianceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/geographic-energy-variance",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to load geographic energy variance");
        }

        const result = await response.json();

        if (!Array.isArray(result)) {
          throw new Error("Invalid variance response");
        }

        setRecords(result);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error(err);
        setError("Unable to load energy variance data.");
        setRecords([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => controller.abort();
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      if (
        filters.regions.length > 0 &&
        !filters.regions.includes(record.province)
      ) {
        return false;
      }

      if (
        filters.zones.length > 0 &&
        !filters.zones.includes(record.town)
      ) {
        return false;
      }

      return true;
    });
  }, [records, filters.regions, filters.zones]);

  const chartData = useMemo<ChartRecord[]>(() => {
    const groupByTown = filters.regions.length > 0;

    const grouped = new Map<
      string,
      { delivered: number; consumed: number }
    >();

    for (const record of filteredRecords) {
      const location = groupByTown
        ? record.town
        : record.province;

      if (!location) continue;

      const existing = grouped.get(location) ?? {
        delivered: 0,
        consumed: 0,
      };

      existing.delivered += Number(record.deliveredMWh) || 0;
      existing.consumed += Number(record.consumedMWh) || 0;

      grouped.set(location, existing);
    }

    return [...grouped.entries()]
      .map(([location, values]) => ({
        location,
        delivered: values.delivered,
        consumed: values.consumed,
      }))
      .sort((a, b) => b.delivered - a.delivered);
  }, [filteredRecords, filters.regions]);

  const title =
    filters.regions.length > 0
      ? "Delivery vs Consumption Variance by Town"
      : "Delivery vs Consumption Variance by Province";

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 min-h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        {title}
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Comparison of simulated energy delivery and
        recorded energy consumption (MWh).
      </p>

      {loading ? (
        <p className="text-slate-500">
          Loading energy variance...
        </p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : chartData.length === 0 ? (
        <p className="text-slate-500">
          No energy variance data available.
        </p>
      ) : (
        <DeliveryConsumptionVarianceClient
          data={chartData}
        />
      )}
    </div>
  );
}