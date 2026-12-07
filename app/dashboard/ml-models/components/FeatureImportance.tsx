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

const features = [
  {
    feature: "Weather",
    importance: 35,
  },
  {
    feature: "Tariff Changes",
    importance: 25,
  },
  {
    feature: "Population Growth",
    importance: 18,
  },
  {
    feature: "Inflation",
    importance: 12,
  },
  {
    feature: "Customer Growth",
    importance: 10,
  },
];

export default function FeatureImportance() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-800 px-5 py-3">
        <h2 className="text-white text-lg font-semibold">
          Feature Importance
        </h2>
      </div>

      <div className="p-6">
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={features}
            >
              <XAxis type="number" />

              <YAxis
                type="category"
                dataKey="feature"
                width={120}
              />

              <Tooltip />

              <Bar
                dataKey="importance"
                fill="#2563eb"
                radius={[0, 8, 8, 0]}
              >
                <LabelList
                  dataKey="importance"
                  position="right"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}