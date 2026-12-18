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
  const chartData = data.map((row) => {
    const year = Math.floor(row.month / 100);
    const month = row.month % 100;

    const label = new Date(
      year,
      month - 1,
      1
    ).toLocaleDateString("en-ZA", {
      month: "short",
    });

    return {
      month: label,
      deliveredMWh: Number(
        row.deliveredMWh.toFixed(0)
      ),
    };
  });

  const formatNumber = (value: number) =>
    value.toLocaleString("en-ZA", {
      maximumFractionDigits: 0,
    });

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Monthly Energy Delivery
      </h2>

      <p className="text-sm text-slate-600 mb-5">
        Energy delivered per reporting month (MWh)
      </p>

      <div className="h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{
              top: 35,
              right: 20,
              left: 25,
              bottom: 15,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              tick={{ fontSize: 12 }}
            />

            <YAxis
              tickFormatter={formatNumber}
              tick={{ fontSize: 12 }}
              width={85}
            />

            <Tooltip
              formatter={(value) => [
                `${formatNumber(Number(value))} MWh`,
                "Energy Delivered",
              ]}
            />

            <Bar
              dataKey="deliveredMWh"
              fill="#2563EB"
              radius={[5, 5, 0, 0]}
              maxBarSize={55}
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

      <p className="mt-4 text-xs text-amber-700">
        Demonstration data. Energy delivery values are synthetic.
      </p>
    </div>
  );
}