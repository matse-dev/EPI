"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const data = [
  { name: "Technical", value: 30 },
  { name: "Non-Technical", value: 70 },
];

const COLORS = ["#3b82f6", "#ef4444"];

export default function LossDistributionChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Loss Distribution
      </h2>

      <div className="flex items-center justify-between h-[300px]">

        <div className="space-y-5 pl-4 min-w-[160px]">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-500"></span>
            <span className="font-medium text-slate-700">
              Technical
            </span>
            <span className="font-bold text-slate-900">
              30%
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500"></span>
            <span className="font-medium text-slate-700">
              Non-Technical
            </span>
            <span className="font-bold text-slate-900">
              70%
            </span>
          </div>
        </div>

        <div className="flex-1 h-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={130}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}