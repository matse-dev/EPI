"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";

interface DeliveryRecord {
  SubstationID: string;
  EnergyDeliveredKWh: number;
  HierarchyMatched: boolean;
}

interface Props {
  data: DeliveryRecord[];
}

const COLORS = [
  "#2563EB",
  "#16A34A",
  "#DC2626",
  "#9333EA",
  "#EA580C",
  "#0891B2",
  "#CA8A04",
  "#DB2777",
  "#0F766E",
  "#7C3AED",
];

const formatNumber = (value: number) =>
  value.toLocaleString("en-ZA", {
    maximumFractionDigits: 2,
  });

export default function DeliveryBySubstationChart({
  data,
}: Props) {
  const chartData = useMemo(() => {
    const substationMap = new Map<string, number>();

    for (const row of data) {
      if (
        !row.HierarchyMatched ||
        !row.SubstationID ||
        !Number.isFinite(row.EnergyDeliveredKWh) ||
        row.EnergyDeliveredKWh < 0
      ) {
        continue;
      }

      substationMap.set(
        row.SubstationID,
        (substationMap.get(row.SubstationID) ?? 0) +
          row.EnergyDeliveredKWh
      );
    }

    return Array.from(substationMap.entries())
      .map(([substation, deliveredKWh]) => ({
        substation,
        deliveredMWh: deliveredKWh / 1000,
      }))
      .sort(
        (a, b) => b.deliveredMWh - a.deliveredMWh
      );
  }, [data]);

  const chartHeight = Math.max(
    350,
    chartData.length * 48 + 70
  );

  const sortedSubstations = [...chartData]
    .map((row) => row.substation)
    .sort();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Delivered by Substation
      </h2>

      <p className="text-sm text-slate-600 mb-5">
        Energy delivered across substations (MWh)
      </p>

      {chartData.length === 0 ? (
        <div className="h-[300px] flex items-center justify-center text-slate-500">
          No substation delivery data available for the selected filters.
        </div>
      ) : (
        <div className="max-h-[600px] overflow-y-auto">
          <div
            className="w-full min-w-0"
            style={{ height: chartHeight }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{
                  top: 15,
                  right: 115,
                  left: 15,
                  bottom: 35,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  tick={false}
                  tickLine={false}
                  axisLine={false}
                  label={{
                    value: "Energy Delivered (MWh)",
                    position: "insideBottom",
                    offset: -15,
                  }}
                />

                <YAxis
                  type="category"
                  dataKey="substation"
                  width={125}
                  interval={0}
                  tick={{
                    fontSize: 12,
                    fill: "#334155",
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) => [
                    `${formatNumber(Number(value))} MWh`,
                    "Energy Delivered",
                  ]}
                />

                <Bar
                  dataKey="deliveredMWh"
                  radius={[0, 5, 5, 0]}
                  maxBarSize={30}
                  isAnimationActive={false}
                >
                  {chartData.map((item) => (
                    <Cell
                      key={item.substation}
                      fill={
                        COLORS[
                          sortedSubstations.indexOf(
                            item.substation
                          ) % COLORS.length
                        ]
                      }
                    />
                  ))}

                  <LabelList
                    dataKey="deliveredMWh"
                    position="right"
                    formatter={(value: unknown) =>
                      formatNumber(Number(value))
                    }
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      fill: "#334155",
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <p className="text-xs text-amber-700 mt-4">
        Demonstration data. Values represent synthetic
        energy delivery measurements grouped by substation.
      </p>
    </div>
  );
}