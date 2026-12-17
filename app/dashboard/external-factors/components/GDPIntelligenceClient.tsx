"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

import { useFilters } from "../../context/FilterContext";

interface GDPRecord {
  Year: number;
  Province: string;
  GDPGrowthPct: number;
}

interface Props {
  data: GDPRecord[];
}

// Permanent, unique colours for each province
const provinceColors: Record<string, string> = {
  "Eastern Cape": "#DC2626",
  "Western Cape": "#2563EB",
  "Northern Cape": "#CA8A04",
  "Free State": "#9333EA",
  "KwaZulu-Natal": "#16A34A",
  "North West": "#EA580C",
  Gauteng: "#0891B2",
  Mpumalanga: "#DB2777",
  Limpopo: "#475569",
};

export default function GDPIntelligenceClient({
  data,
}: Props) {
  const { filters } = useFilters();

  const selectedRegions = filters.regions;

  const filteredData =
    selectedRegions.length === 0
      ? data
      : data.filter((row) =>
          selectedRegions.includes(row.Province)
        );

  const provinces = Array.from(
    new Set(filteredData.map((row) => row.Province))
  ).sort();

  const years = Array.from(
    new Set(filteredData.map((row) => row.Year))
  ).sort((a, b) => a - b);

  const chartData = years.map((year) => {
    const result: Record<string, number> = {
      year,
    };

    provinces.forEach((province) => {
      const record = filteredData.find(
        (row) =>
          row.Year === year &&
          row.Province === province
      );

      if (record) {
        result[province] = record.GDPGrowthPct;
      }
    });

    return result;
  });

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        GDP Intelligence
      </h2>

      <p className="text-sm text-slate-600 mb-4">
        Provincial GDP Growth (%) |{" "}
        {selectedRegions.length > 0
          ? selectedRegions.join(", ")
          : "All Provinces"}
      </p>

      <div className="h-[370px]">
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500">
            No GDP data available for the selected regions.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 20,
                right: 30,
                left: 10,
                bottom: 20,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="year"
                tick={{ fontSize: 12 }}
              />

              <YAxis
                width={55}
                tickFormatter={(value) => `${value}%`}
                tick={{ fontSize: 12 }}
              />

              <Tooltip
                formatter={(value, name) => [
                  `${Number(value).toFixed(1)}%`,
                  String(name),
                ]}
              />

              <Legend
                align="left"
                verticalAlign="bottom"
              />

              {provinces.map((province) => (
                <Line
                  key={province}
                  type="monotone"
                  dataKey={province}
                  name={province}
                  stroke={
                    provinceColors[province] || "#64748B"
                  }
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}