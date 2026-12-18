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
  Province: string;
  EnergyDeliveredKWh: number;
  HierarchyMatched: boolean;
}

interface Props {
  data: DeliveryRecord[];
}

const PROVINCE_COLORS: Record<string, string> = {
  Gauteng: "#2563EB",
  "Western Cape": "#16A34A",
  "Eastern Cape": "#DC2626",
  "KwaZulu-Natal": "#9333EA",
  Limpopo: "#EA580C",
  Mpumalanga: "#0891B2",
  "North West": "#CA8A04",
  "Free State": "#DB2777",
  "Northern Cape": "#0F766E",
};

const formatNumber = (value: number) =>
  value.toLocaleString("en-ZA", {
    maximumFractionDigits: 0,
  });

export default function DeliveryByProvinceChart({
  data,
}: Props) {
  const chartData = useMemo(() => {
    const provinceMap = new Map<string, number>();

    for (const row of data) {
      if (
        !row.HierarchyMatched ||
        !row.Province ||
        !Number.isFinite(row.EnergyDeliveredKWh) ||
        row.EnergyDeliveredKWh < 0
      ) {
        continue;
      }

      provinceMap.set(
        row.Province,
        (provinceMap.get(row.Province) ?? 0) +
          row.EnergyDeliveredKWh
      );
    }

    return Array.from(provinceMap.entries())
      .map(([province, deliveredKWh]) => ({
        province,
        deliveredMWh: Number(
          (deliveredKWh / 1000).toFixed(2)
        ),
        colour:
          PROVINCE_COLORS[province] ?? "#64748B",
      }))
      .sort(
        (a, b) => b.deliveredMWh - a.deliveredMWh
      );
  }, [data]);

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">

      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Delivered by Province
      </h2>

      <p className="text-sm text-slate-600 mb-5">
        Geographic distribution of energy delivered (MWh)
      </p>

      {chartData.length === 0 ? (
        <div className="h-[300px] flex items-center justify-center text-slate-500">
          No delivery data available for the selected filters.
        </div>
      ) : (
        <div className="w-full h-[440px]">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={chartData}
              layout="vertical"
              margin={{
                top: 15,
                right: 115,
                left: 15,
                bottom: 25,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
              />

              {/* X-axis numbers hidden */}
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

              {/* Province names remain visible */}
              <YAxis
                type="category"
                dataKey="province"
                width={115}
                tick={{ fontSize: 12 }}
                interval={0}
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
                maxBarSize={32}
                isAnimationActive={false}
              >

                {chartData.map((item) => (
                  <Cell
                    key={item.province}
                    fill={item.colour}
                  />
                ))}

                {/* Values remain visible at bar ends */}
                <LabelList
                  dataKey="deliveredMWh"
                  position="right"
                  formatter={(value: unknown) =>
                    formatNumber(Number(value))
                  }
                  style={{
                    fontSize: 11,
                    fill: "#334155",
                    fontWeight: 600,
                  }}
                />

              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>
      )}

      <p className="text-xs text-amber-700 mt-4">
        Demonstration data. Values are synthetic and
        represent available delivery measurements.
      </p>

    </div>
  );
}