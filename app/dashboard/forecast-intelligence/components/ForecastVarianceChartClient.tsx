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

export default function ForecastVarianceChartClient({
  data,
}: {
  data: {
    area: string;
    variance: number;
  }[];
}) {
  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis
            dataKey="area"
            angle={-45}
            textAnchor="end"
            height={70}
          />

          <YAxis unit=" %" />

          <Tooltip
            formatter={(value) => [
              `${Number(value).toFixed(1)}%`,
              "Forecast Variance",
            ]}
          />

          <Bar
            dataKey="variance"
            fill="#dc2626"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="variance"
              position="top"
formatter={(value) =>
  `${Number(value).toFixed(1)}%`
}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}