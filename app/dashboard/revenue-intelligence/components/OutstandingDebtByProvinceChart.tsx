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

export default function OutstandingDebtByProvinceChart({
  data,
}: {
  data: {
    province: string;
    outstanding: number;
  }[];
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-4">
      <div className="mb-4 border-b border-slate-200 pb-3">
        <h2 className="text-2xl font-bold text-slate-800">
          Outstanding Debt by Province
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Outstanding customer debt exposure by province.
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
            tickFormatter={(value) => `${value}M`}
          />

          <Tooltip
            formatter={(value: any) => [
              `R ${Number(value).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
              "Outstanding Debt",
            ]}
          />

          <Bar
            dataKey="outstanding"
            fill="#ea580c"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="outstanding"
              position="center"
              angle={-90}
              fill="#ffffff"
              fontSize={12}
              fontWeight="bold"
              formatter={(value: any) =>
                `R${Number(value).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}