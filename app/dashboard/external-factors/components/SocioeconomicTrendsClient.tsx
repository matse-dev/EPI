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

interface SocioeconomicRecord {
  province: string;
  municipality: string;
  year: number;
  quarter: string;
  indicatorCode: string;
  lsmGroup: number | null;
  value: number;
  unit: string;
  geographyLevel: string;
}

interface Props {
  data: SocioeconomicRecord[];
}

const provinceColors: Record<string, string> = {
  "Eastern Cape": "#E00000",
  "Western Cape": "#0047FF",
  "Northern Cape": "#B8860B",
  "Free State": "#7600B5",
  "KwaZulu-Natal": "#008000",
  "North West": "#E66A00",
  Gauteng: "#008CA8",
  Mpumalanga: "#D00083",
  Limpopo: "#111111",
};

export default function SocioeconomicTrendsClient({
  data,
}: Props) {
  const { filters } = useFilters();

  const selectedProvinces = filters.regions;

  const unemployment = data.filter(
    (row) =>
      row.indicatorCode === "UNEMPLOYMENT_RATE" &&
      row.geographyLevel === "Province" &&
      Number.isFinite(row.value) &&
      (selectedProvinces.length === 0 ||
        selectedProvinces.includes(row.province))
  );

  const provinces = Array.from(
    new Set(unemployment.map((row) => row.province))
  ).sort();

  const periods = Array.from(
    new Set(
      unemployment.map(
        (row) => `${row.year}-${row.quarter}`
      )
    )
  ).sort();

  const chartData = periods.map((period) => {
    const result: Record<string, string | number | null> = {
      period,
    };

    provinces.forEach((province) => {
      const records = unemployment.filter(
        (row) =>
          row.province === province &&
          `${row.year}-${row.quarter}` === period
      );

      result[province] =
        records.length > 0
          ? records.reduce(
              (sum, row) => sum + row.value,
              0
            ) / records.length
          : null;
    });

    return result;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-xl font-bold text-slate-900 mb-2">
        Provincial Unemployment Trends
      </h3>

      <p className="text-sm text-slate-600 mb-4">
        Historical unemployment rates (%) by province
      </p>

      <div className="h-[430px]">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-slate-500">
            No provincial unemployment data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 20,
                right: 30,
                left: 10,
                bottom: 45,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="period"
                tick={{ fontSize: 11 }}
              />

              <YAxis
                width={55}
                domain={[0, "auto"]}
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
                wrapperStyle={{
                  fontSize: "12px",
                  paddingTop: "20px",
                  color: "#0f172a",
                }}
              />

              {provinces.map((province) => (
                <Line
                  key={province}
                  type="monotone"
                  dataKey={province}
                  name={province}
                  stroke={
                    provinceColors[province] ?? "#64748B"
                  }
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 6 }}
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