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

export default function TariffImpactIntelligenceClient({
  data,
}: {
  data: {
    category: string;
    impact: number;
  }[];
}) {
  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="category" />

          <YAxis unit=" R/kWh" />

          <Tooltip
            formatter={(value) => [
              `R${Number(value).toFixed(2)}/kWh`,
              "Average Tariff",
            ]}
          />

          <Bar
            dataKey="impact"
            fill="#7c3aed"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="impact"
              position="top"
              formatter={(value) =>
                `R${Number(value).toFixed(2)}`
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}