"use client";

import { useMemo, useState } from "react";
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
  MeterID: string;
  EnergyDeliveredKWh: number;
  HierarchyMatched: boolean;
}

interface Props {
  data: DeliveryRecord[];
}

const PAGE_SIZE = 25;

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

function getMeterColour(meterID: string) {
  let hash = 0;

  for (let i = 0; i < meterID.length; i++) {
    hash =
      (hash * 31 + meterID.charCodeAt(i)) >>> 0;
  }

  return COLORS[hash % COLORS.length];
}

export default function DeliveryByMeterChart({
  data,
}: Props) {
  const [page, setPage] = useState(0);

  const chartData = useMemo(() => {
    const meterMap = new Map<string, number>();

    for (const row of data) {
      if (
        !row.HierarchyMatched ||
        !row.MeterID ||
        !Number.isFinite(row.EnergyDeliveredKWh) ||
        row.EnergyDeliveredKWh < 0
      ) {
        continue;
      }

      meterMap.set(
        row.MeterID,
        (meterMap.get(row.MeterID) ?? 0) +
          row.EnergyDeliveredKWh
      );
    }

    return Array.from(meterMap.entries())
      .map(([meter, deliveredKWh]) => ({
        meter,
        deliveredMWh: deliveredKWh / 1000,
        colour: getMeterColour(meter),
      }))
      .sort(
        (a, b) =>
          b.deliveredMWh - a.deliveredMWh ||
          a.meter.localeCompare(b.meter)
      );
  }, [data]);

  const totalPages = Math.max(
    1,
    Math.ceil(chartData.length / PAGE_SIZE)
  );

  const currentPage = Math.min(
    page,
    totalPages - 1
  );

  const pageData = chartData.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE
  );

  const chartHeight = Math.max(
    350,
    pageData.length * 42 + 70
  );

  const firstMeter =
    currentPage * PAGE_SIZE + 1;

  const lastMeter = Math.min(
    (currentPage + 1) * PAGE_SIZE,
    chartData.length
  );

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Energy Delivered by Meter
          </h2>

          <p className="text-sm text-slate-600">
            Energy delivered across individual delivery
            meters (MWh)
          </p>
        </div>

        <div className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">
            {chartData.length.toLocaleString("en-ZA")}
          </span>{" "}
          delivery meters
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="h-[300px] flex items-center justify-center text-slate-500">
          No meter delivery data available for the selected filters.
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-600 mb-3">
            Showing meters {firstMeter}–{lastMeter} of{" "}
            {chartData.length}
          </p>

          <div className="max-h-[600px] overflow-y-auto">
            <div
              className="w-full min-w-0"
              style={{ height: chartHeight }}
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={pageData}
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
                    dataKey="meter"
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
                    maxBarSize={28}
                    isAnimationActive={false}
                  >
                    {pageData.map((item) => (
                      <Cell
                        key={item.meter}
                        fill={item.colour}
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

          <div className="flex flex-wrap items-center justify-between gap-3 mt-5 border-t border-slate-200 pt-4">
            <button
              type="button"
              disabled={currentPage === 0}
              onClick={() =>
                setPage((previous) =>
                  Math.max(0, currentPage - 1)
                )
              }
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <span className="text-sm font-medium text-slate-700">
              Page {currentPage + 1} of {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages - 1}
              onClick={() =>
                setPage((previous) =>
                  Math.min(totalPages - 1, currentPage + 1)
                )
              }
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </>
      )}

      <p className="text-xs text-amber-700 mt-4">
        Demonstration data. Values represent synthetic
        energy delivery measurements grouped by MeterID.
      </p>
    </div>
  );
}