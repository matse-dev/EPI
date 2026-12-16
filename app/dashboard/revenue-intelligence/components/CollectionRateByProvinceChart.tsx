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

export default function CollectionRateByProvinceChart({
  data,
}: {
  data: {
    province: string;
    collectionRate: number;
  }[];
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-4">
      <div className="mb-4 border-b border-slate-200 pb-3">
        <h2 className="text-2xl font-bold text-slate-800">
          Collection Rate by Province
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Average revenue collection performance by province.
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
            domain={[0, "auto"]}
            tickFormatter={(value) => `${value}%`}
          />

          <Tooltip
            formatter={(value: any) => [
              `${Number(value).toFixed(2)}%`,
              "Collection Rate",
            ]}
          />

          <Bar
            dataKey="collectionRate"
            fill="#16a34a"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="collectionRate"
              position="center"
              angle={-90}
              fill="#ffffff"
              fontSize={12}
              fontWeight="bold"
              formatter={(value: any) =>
                `${Number(value).toFixed(2)}%`
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}