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

export default function EmploymentIntelligenceClient({
  data,
}: Props) {
  const { filters } = useFilters();

  const selectedProvinces = filters.regions;

  const employment = data.filter(
    (row) =>
      row.indicatorCode === "EMPLOYED_PERSONS" &&
      row.geographyLevel === "Province" &&
      Number.isFinite(row.value) &&
      (selectedProvinces.length === 0 ||
        selectedProvinces.includes(row.province))
  );

  const provinces = Array.from(
    new Set(employment.map((row) => row.province))
  ).sort();

  const periods = Array.from(
    new Set(
      employment.map(
        (row) => `${row.year}-${row.quarter}`
      )
    )
  ).sort();

  const chartData = periods.map((period) => {
    const result: Record<string, string | number | null> = {
      period,
    };

    provinces.forEach((province) => {
      const records = employment.filter(
        (row) =>
          row.province === province &&
          `${row.year}-${row.quarter}` === period
      );

      result[province] =
        records.length === 1
          ? records[0].value
          : null;
    });

    return result;
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <h3 className="text-xl font-bold text-slate-900">
        Provincial Employment Trends
      </h3>

      <p className="mt-1 text-sm text-slate-600">
        Historical employment levels by province
        (thousand persons)
      </p>

      <div className="mt-4 h-[430px]">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-slate-500">
            No provincial employment data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 20,
                right: 30,
                left: 15,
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
                width={70}
                domain={[0, "auto"]}
                tick={{ fontSize: 12 }}
                tickFormatter={(value) =>
                  Number(value).toLocaleString()
                }
              />

              <Tooltip
                formatter={(value, name) => [
                  `${Number(value).toLocaleString()} thousand persons`,
                  String(name),
                ]}
              />

              <Legend
                align="left"
                verticalAlign="bottom"
                wrapperStyle={{
                  fontSize: "12px",
                  paddingTop: "20px",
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
                  dot={{ r: 4 }}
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