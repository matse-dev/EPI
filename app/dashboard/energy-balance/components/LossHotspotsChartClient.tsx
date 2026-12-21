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

export default function LossHotspotsChartClient({
  data,
}: {
  data: {
    region: string;
    loss: number;
  }[];
}) {
  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{
            top: 10,
            right: 20,
            bottom: 10,
            left: 10,
          }}
        >
          <XAxis
            type="number"
            hide
            domain={[0, "dataMax"]}
          />

          <YAxis
            type="category"
            dataKey="region"
            width={120}
            tickLine={false}
            axisLine={false}
          />

          <Tooltip
            formatter={(value) => [
              `${Number(value).toFixed(2)}%`,
              "Energy Variance",
            ]}
          />

          <Bar
            dataKey="loss"
            fill="#2563eb"
            radius={[0, 8, 8, 0]}
            barSize={28}
          >
            <LabelList
              dataKey="loss"
              position="insideRight"
              fill="#ffffff"
              fontSize={12}
              fontWeight={600}
              formatter={(value: unknown) =>
                `${Number(value).toFixed(2)}%`
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}