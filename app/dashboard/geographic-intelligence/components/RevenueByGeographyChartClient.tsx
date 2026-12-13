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
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            left: 20,
            bottom: 40,
          }}
        >
          <XAxis
            dataKey="location"
            angle={-45}
            textAnchor="end"
            height={80}
          />

          <YAxis
            tickFormatter={(value) =>
              `${Number(value).toLocaleString()}m`
            }
          />

          <Tooltip
            formatter={(value) => [
              `R ${Number(value).toLocaleString()}m`,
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
              position="center"
              angle={-90}
              fill="#ffffff"
              formatter={(value) =>
                `R ${Number(value).toLocaleString(
                  undefined,
                  {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  }
                )}`
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}