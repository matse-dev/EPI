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

export default function RevenueByTownChart({
  data,
}: {
  data: {
    town: string;
    revenue: number;
  }[];
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-4">
      <div className="mb-4 border-b border-slate-200 pb-3">
        <h2 className="text-2xl font-bold text-slate-800">
          Revenue by Town
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Top towns ranked by revenue contribution.
        </p>
      </div>

      <ResponsiveContainer width="100%" height={500}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{
            left: 60,
            right: 20,
            top: 20,
            bottom: 20,
          }}
        >
          <XAxis
            type="number"
            hide
          />

          <YAxis
            type="category"
            dataKey="town"
            width={120}
          />

          <Tooltip
            formatter={(value: any) => [
              `R ${Number(value).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
              "Revenue",
            ]}
          />

          <Bar
            dataKey="revenue"
            fill="#7c3aed"
            radius={[0, 8, 8, 0]}
          >
            <LabelList
              dataKey="revenue"
              position="insideRight"
              fill="#ffffff"
              fontSize={11}
              formatter={(value: any) =>
                `R${Number(value).toLocaleString(undefined, {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                })}`
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}