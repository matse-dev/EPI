"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
} from "recharts";

export default function RevenueByProvinceChart({
  data,
  title = "Revenue by Province",
  description = "Total revenue contribution by province.",
}: {
  data: {
    province: string;
    revenue: number;
  }[];
  title?: string;
  description?: string;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-4">
      <div className="mb-4 border-b border-slate-200 pb-3">
        <h2 className="text-2xl font-bold text-slate-800">
          {title}
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          {description}
        </p>
      </div>

      <ResponsiveContainer width="100%" height={450}>
        <BarChart data={data}>
          <XAxis
            dataKey="province"
            angle={-90}
            textAnchor="end"
            interval={0}
            height={90}
          />

          <YAxis
            tickFormatter={(value) =>
              `R${value.toFixed(0)}M`
            }
          />

          <Tooltip
            formatter={(value: any) => [
              `R ${Number(value).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })} M`,
              "Revenue",
            ]}
          />

          <Bar
            dataKey="revenue"
            fill="#2563eb"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="revenue"
              position="center"
              angle={-90}
              fill="#ffffff"
              fontSize={12}
              fontWeight="bold"
              formatter={(value: any) =>
                `R${Number(value).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}M`
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}