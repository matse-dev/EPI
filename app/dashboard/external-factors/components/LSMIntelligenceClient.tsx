"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LabelList,
} from "recharts";

interface LSMRecord {
  year: number;
  indicatorCode: string;
  lsmGroup: number | null;
  value: number;
  unit: string;
  geographyLevel: string;
}

interface Props {
  data: LSMRecord[];
}

const colors = [
  "#DC2626",
  "#EA580C",
  "#CA8A04",
  "#65A30D",
  "#16A34A",
  "#0891B2",
  "#2563EB",
  "#7C3AED",
  "#DB2777",
  "#475569",
];

export default function LSMIntelligenceClient({
  data,
}: Props) {
  const latestYear = Math.max(
    ...data.map((row) => row.year)
  );

  const chartData = data
    .filter(
      (row) =>
        row.year === latestYear &&
        row.indicatorCode === "LSM_ADULT_SHARE" &&
        row.lsmGroup !== null &&
        Number.isFinite(row.value)
    )
    .sort(
      (a, b) =>
        (a.lsmGroup ?? 0) - (b.lsmGroup ?? 0)
    )
    .map((row) => ({
      group: `LSM ${row.lsmGroup}`,
      value: row.value,
    }));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <h3 className="text-xl font-bold text-slate-900">
        Living Standards Distribution
      </h3>

      <p className="mt-1 text-sm text-slate-600">
        National adult population distribution by LSM group
        {Number.isFinite(latestYear)
          ? ` | ${latestYear}`
          : ""}
      </p>

      <div className="mt-5 h-[380px]">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-slate-500">
            No LSM distribution data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 30,
                right: 20,
                left: 10,
                bottom: 20,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="group"
                tick={{ fontSize: 11 }}
              />

              <YAxis
                unit="%"
                width={55}
              />

              <Tooltip
                formatter={(value) => [
                  `${Number(value).toFixed(1)}%`,
                  "Population share",
                ]}
              />

              <Bar
                dataKey="value"
                name="Population share"
                radius={[5, 5, 0, 0]}
                maxBarSize={65}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={entry.group}
                    fill={colors[index % colors.length]}
                  />
                ))}

                <LabelList
                  dataKey="value"
                  position="top"
                  formatter={(value: unknown) =>
                    typeof value === "number"
                      ? `${value.toFixed(1)}%`
                      : ""
                  }
                  fill="#334155"
                  fontSize={11}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <p className="mt-3 text-xs text-slate-500">
        National LSM observations only. Provincial LSM
        distribution is not assumed.
      </p>
    </div>
  );
}