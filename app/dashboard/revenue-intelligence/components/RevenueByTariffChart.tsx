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
  "#ea580c",
  "#9333ea",
  "#dc2626",
  "#0891b2",
];

export default function RevenueByTariffChart({
  data,
}: {
  data: {
    tariff: string;
    revenue: number;
  }[];
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-4">
      <div className="mb-4 border-b border-slate-200 pb-3">
        <h2 className="text-2xl font-bold text-slate-800">
          Revenue by Tariff
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Revenue contribution by tariff category.
        </p>
      </div>

      <ResponsiveContainer width="100%" height={450}>
        <PieChart>
          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="left"
            wrapperStyle={{
              paddingRight: "20px",
            }}
          />

          <Pie
            data={data}
            dataKey="revenue"
            nameKey="tariff"
            cx="65%"
            cy="50%"
            outerRadius={130}
            label={({ percent }: any) =>
              `${((percent ?? 0) * 100).toFixed(1)}%`
            }
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>

          <Tooltip
            formatter={(value: any) => [
              `R ${Number(value).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
              "Revenue",
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}