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

export default function RevenueByGeographyChartClient({
  data,
}: {
  data: {
    location: string;
    revenue: number;
  }[];
}) {
  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis
            dataKey="location"
            angle={-45}
            textAnchor="end"
            height={80}
          />

          <YAxis unit=" M" />

          <Tooltip
            formatter={(value) => [
              `R${value}M`,
              "Revenue",
            ]}
          />

          <Bar
            dataKey="revenue"
            fill="#7c3aed"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="revenue"
              position="top"
              formatter={(value) =>
                `R${value}M`
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}