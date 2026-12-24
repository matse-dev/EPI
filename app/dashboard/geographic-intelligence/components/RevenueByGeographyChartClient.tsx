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
  location: string;
  revenue: number;
}

interface Props {
  data: ChartRecord[];
  onSelect?: (location: string) => void;
}

function formatRand(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `R ${(value / 1_000_000).toLocaleString("en-ZA", {
      maximumFractionDigits: 2,
    })}m`;
  }

  if (Math.abs(value) >= 1_000) {
    return `R ${(value / 1_000).toLocaleString("en-ZA", {
      maximumFractionDigits: 1,
    })}k`;
  }

  return `R ${value.toLocaleString("en-ZA", {
    maximumFractionDigits: 2,
  })}`;
}

export default function RevenueByGeographyChartClient({
  data,
  onSelect,
}: Props) {
  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            left: 20,
            bottom: 45,
          }}
        >
          <XAxis
            dataKey="location"
            angle={-45}
            textAnchor="end"
            height={85}
            interval={0}
            tick={{ fontSize: 11 }}
          />

          <YAxis
            tickFormatter={(value) =>
              formatRand(Number(value))
            }
            tick={{ fontSize: 11 }}
            width={85}
          />

          <Tooltip
            formatter={(value) => [
              `R ${Number(value).toLocaleString("en-ZA", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
              "Billed Revenue",
            ]}
          />

          <Bar
            dataKey="revenue"
            fill="#7c3aed"
            radius={[8, 8, 0, 0]}
            cursor={onSelect ? "pointer" : "default"}
            onClick={(entry: any) => {
              if (onSelect && entry?.location) {
                onSelect(entry.location);
              }
            }}
          >
            <LabelList
              dataKey="revenue"
              position="top"
              formatter={(value) =>
                formatRand(Number(value))
              }
              fill="#334155"
              fontSize={10}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}