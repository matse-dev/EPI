"use client";

import { useMemo } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
} from "recharts";

import { useFilters } from "../../context/FilterContext";

interface DeliveryRecord {
  Province: string;
  Town: string;
  SubstationID: string;
  FeederID: string;
  EnergyDeliveredKWh: number;
  ReadingDateTime?: string;
  TransformerID?: string;
}

interface Props {
  data: DeliveryRecord[];
}

type HierarchyLevel =
  | "Province"
  | "Town"
  | "SubstationID"
  | "FeederID";

const LEVEL_LABELS: Record<HierarchyLevel, string> = {
  Province: "Province",
  Town: "Zone / Town",
  SubstationID: "Substation",
  FeederID: "Feeder",
};

function matches(
  selected: string[],
  value: string
): boolean {
  return selected.length === 0 || selected.includes(value);
}

function formatEnergy(value: number): string {
  return `${value.toLocaleString("en-ZA", {
    maximumFractionDigits: 2,
  })} MWh`;
}

export default function ExecutiveEnergyDeliveredClient({
  data,
}: Props) {
  const { filters } = useFilters();

  const provinces = filters.regions ?? [];
  const zones = filters.zones ?? [];
  const transformers = filters.substations ?? [];
  const feeders = filters.executiveFeeders ?? [];

  const fromDate = filters.deliveryFromDate ?? "";
  const toDate = filters.deliveryToDate ?? "";

  const level: HierarchyLevel =
    feeders.length > 0 || transformers.length > 0
      ? "FeederID"
      : zones.length > 0
        ? "SubstationID"
        : provinces.length > 0
          ? "Town"
          : "Province";

  const chartData = useMemo(() => {
    const grouped = new Map<string, number>();

    const filtered = data.filter((row) => {
      if (
        !matches(provinces, row.Province) ||
        !matches(zones, row.Town) ||
        !matches(feeders, row.FeederID)
      ) {
        return false;
      }

      // The main SubstationFilter currently selects transformers.
      if (
        transformers.length > 0 &&
        (!row.TransformerID ||
          !matches(transformers, row.TransformerID))
      ) {
        return false;
      }

      // Apply dates only when actual reading timestamps are available.
      if (fromDate || toDate) {
        const readingDate = row.ReadingDateTime?.slice(0, 10);

        if (!readingDate) {
          return false;
        }

        if (fromDate && readingDate < fromDate) {
          return false;
        }

        if (toDate && readingDate > toDate) {
          return false;
        }
      }

      return (
        Number.isFinite(row.EnergyDeliveredKWh) &&
        row.EnergyDeliveredKWh >= 0
      );
    });

    for (const row of filtered) {
      const name = row[level];

      if (!name) {
        continue;
      }

      grouped.set(
        name,
        (grouped.get(name) ?? 0) + row.EnergyDeliveredKWh
      );
    }

    return Array.from(grouped.entries())
      .map(([name, energyKWh]) => ({
        name,
        value: energyKWh / 1000,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, level === "FeederID" ? 10 : 20);
  }, [
    data,
    provinces,
    zones,
    transformers,
    feeders,
    fromDate,
    toDate,
    level,
  ]);

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">
          Energy Delivered by {LEVEL_LABELS[level]}
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Feeder-head energy delivery using the main Analysis Filters.
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="h-[320px] flex items-center justify-center text-sm text-slate-500">
          No matching energy delivery records.
        </div>
      ) : (
        <div className="h-[360px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{
                top: 10,
                right: 30,
                bottom: 10,
                left: 10,
              }}
            >
              <XAxis
                type="number"
                hide
                domain={[0, "dataMax"]}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
              />

              <Tooltip
                formatter={(value) => [
                  formatEnergy(Number(value ?? 0)),
                  "Energy Delivered",
                ]}
              />

              <Bar
                dataKey="value"
                fill="#2563eb"
                radius={[0, 6, 6, 0]}
                maxBarSize={28}
              >
                <LabelList
                  dataKey="value"
                  position="insideRight"
                  fill="#ffffff"
                  fontSize={11}
                  fontWeight={600}
                  formatter={(value: unknown) =>
                    formatEnergy(Number(value ?? 0))
                  }
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="text-xs text-slate-500 mt-3">
        Showing the highest-energy locations at the selected
        hierarchy level. Feeder results are limited to the
        top 10 for readability.
      </p>
    </div>
  );
}