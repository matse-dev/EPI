"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";

interface MonthlyDelivery {
  month: number;
  deliveredKWh: number;
  deliveredMWh: number;
  meterCount: number;
  recordCount: number;
}

interface Props {
  data: MonthlyDelivery[];
}

export default function MonthlyEnergyDeliveryChart({
  data,
}: Props) {
  const formatNumber = (value: number) =>
    value.toLocaleString("en-ZA", {
      maximumFractionDigits: 0,
    });

  const chartData = data
    .filter((row) => {
      const year = Math.floor(row.month / 100);
      const month = row.month % 100;

      return (
        Number.isInteger(row.month) &&
        year >= 1900 &&
        year <= 9999 &&
        month >= 1 &&
        month <= 12 &&
        Number.isFinite(row.deliveredMWh)
      );
    })
    .map((row) => {
      const year = Math.floor(row.month / 100);
      const month = row.month % 100;

      const label = new Date(
        Date.UTC(year, month - 1, 1)
      ).toLocaleDateString("en-ZA", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });

      return {
        month: label,
        deliveredMWh: row.deliveredMWh,
        meterCount: row.meterCount,
        recordCount: row.recordCount,
      };
    });

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Monthly Energy Delivery
      </h2>

      <p className="text-sm text-slate-600 mb-5">
        Energy delivered per reporting month (MWh)
      </p>

      {chartData.length === 0 ? (
        <div className="h-[380px] flex items-center justify-center text-slate-500">
          No delivery data available for the selected period.
        </div>
      ) : (
        <div className="h-[420px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 35,
                right: 20,
                left: 25,
                bottom: 80,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              {/* Month labels rotated vertically */}
              <XAxis
                dataKey="month"
                tick={{
                  fontSize: 12,
                  fill: "#334155",
                }}
                angle={-90}
                textAnchor="end"
                height={100}
                interval={0}
              />

              <YAxis
                tickFormatter={formatNumber}
                tick={{ fontSize: 12 }}
                width={85}
              />

              <Tooltip
                formatter={(value) => [
                  `${Number(value).toLocaleString("en-ZA", {
                    maximumFractionDigits: 2,
                  })} MWh`,
                  "Energy Delivered",
                ]}
              />

              <Bar
                dataKey="deliveredMWh"
                fill="#2563EB"
                radius={[5, 5, 0, 0]}
                maxBarSize={55}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey="deliveredMWh"
                  position="top"
                  formatter={(value: unknown) =>
                    formatNumber(Number(value))
                  }
                  style={{
                    fontSize: 11,
                    fill: "#334155",
                    fontWeight: 600,
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="mt-4 text-xs text-amber-700">
        Demonstration data. Monthly totals represent
        available synthetic readings within the selected
        reporting period and may be incomplete.
      </p>
    </div>
  );
}