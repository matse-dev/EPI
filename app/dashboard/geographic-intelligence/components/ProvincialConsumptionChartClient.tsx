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

interface ChartRecord {
  province: string;
  consumption: number;
}

interface Props {
  data: ChartRecord[];
  onSelect?: (name: string) => void;
}

function formatMWh(value: number): string {
  return `${value.toLocaleString("en-ZA", {
    maximumFractionDigits: 2,
  })} MWh`;
}

export default function ProvincialConsumptionChartClient({
  data,
  onSelect,
}: Props) {
  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 60,
            right: 20,
            left: 20,
            bottom: 45,
          }}
        >
          <XAxis
            dataKey="province"
            angle={-45}
            textAnchor="end"
            height={85}
            interval={0}
            tick={{ fontSize: 11 }}
          />

          <YAxis
            tickFormatter={(value) =>
              Number(value).toLocaleString("en-ZA", {
                maximumFractionDigits: 1,
              })
            }
            tick={{ fontSize: 11 }}
            width={75}
          />

          <Tooltip
            formatter={(value) => [
              formatMWh(Number(value)),
              "Energy Consumption",
            ]}
          />

          <Bar
            dataKey="consumption"
            fill="#0891b2"
            radius={[8, 8, 0, 0]}
            cursor={onSelect ? "pointer" : "default"}
            onClick={(entry: any) => {
              if (onSelect && entry?.province) {
                onSelect(entry.province);
              }
            }}
          >
            <LabelList
              dataKey="consumption"
              position="top"
              angle={-90}
              fill="#334155"
              fontSize={11}
              offset={15}
              formatter={(value) =>
                Number(value).toLocaleString("en-ZA", {
                  maximumFractionDigits: 1,
                })
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}