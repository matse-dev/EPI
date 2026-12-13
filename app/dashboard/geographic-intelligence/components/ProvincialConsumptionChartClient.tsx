"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#7c3aed",
  "#ea580c",
  "#0891b2",
  "#dc2626",
  "#f59e0b",
];

export default function ProvincialConsumptionChartClient({
  data,
}: {
  data: {
    province: string;
    consumption: number;
  }[];
}) {
  const totalConsumption = data.reduce(
    (sum, item) => sum + item.consumption,
    0
  );

  return (
    <div className="h-[380px]">
      <div className="mb-4 text-sm font-semibold text-slate-700">
        Total Consumption:{" "}
        {totalConsumption.toLocaleString()}
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="consumption"
            nameKey="province"
            cx="50%"
            cy="50%"
            outerRadius={130}
            label={({ value, percent }: any) =>
              `${((percent ?? 0) * 100).toFixed(
                1
              )}%\n(${Number(
                value
              ).toLocaleString()})`
            }
          >
            {data.map((_, index) => (
              <Cell
                key={index}
                fill={
                  COLORS[index % COLORS.length]
                }
              />
            ))}
          </Pie>

          <Tooltip
            formatter={(value) => [
              Number(value).toLocaleString(),
              "Consumption",
            ]}
          />

          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="left"
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}