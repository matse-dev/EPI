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

interface ForecastConfidenceRecord {
  model: string;
  confidence: number | null;
}

export default function ForecastConfidenceChartClient({
  data,
}: {
  data: ForecastConfidenceRecord[];
}) {
  const validData = data.filter(
    (row) =>
      row.confidence !== null &&
      Number.isFinite(row.confidence)
  );

  if (validData.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-600">
          No validated forecast confidence scores are
          currently available.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={validData}>
          <XAxis dataKey="model" />

          <YAxis />

          <Tooltip />

          <Bar
            dataKey="confidence"
            fill="#16a34a"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="confidence"
              position="top"
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}