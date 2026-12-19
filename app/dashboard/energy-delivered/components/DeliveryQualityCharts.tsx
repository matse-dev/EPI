"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LabelList,
} from "recharts";

interface MonthlyCoverage {
  reportingMonths: number[];
  expectedReadings: number;
  availableReadings: number;
  missingReadings: number;
  coveragePercent: number;
  missingReadingsByMonth: {
    month: number;
    missing: number;
  }[];
}

interface QualityIndicators {
  qualityFlags: Record<string, number>;
  readingStatuses: Record<string, number>;
  readingTypes: Record<string, number>;
  dataOrigins: Record<string, number>;
}

interface Props {
  monthlyCoverage: MonthlyCoverage;
  qualityIndicators: QualityIndicators;
}

const COLORS = [
  "#2563EB",
  "#16A34A",
  "#9333EA",
  "#EA580C",
  "#0891B2",
  "#DC2626",
  "#CA8A04",
  "#DB2777",
];

const formatNumber = (value: number) =>
  value.toLocaleString("en-ZA", {
    maximumFractionDigits: 0,
  });

function formatMonth(month: number) {
  const year = Math.floor(month / 100);
  const monthNumber = month % 100;

  if (
    !Number.isInteger(month) ||
    monthNumber < 1 ||
    monthNumber > 12
  ) {
    return String(month);
  }

  return new Date(
    Date.UTC(year, monthNumber - 1, 1)
  ).toLocaleDateString("en-ZA", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function QualityDistributionChart({
  title,
  data,
}: {
  title: string;
  data: Record<string, number>;
}) {
  const chartData = useMemo(
    () =>
      Object.entries(data)
        .map(([name, count]) => ({
          name,
          count,
        }))
        .sort((a, b) => b.count - a.count),
    [data]
  );

  const chartHeight = Math.max(
    260,
    chartData.length * 48 + 70
  );

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">
        {title}
      </h3>

      {chartData.length === 0 ? (
        <p className="text-sm text-slate-500">
          No data available.
        </p>
      ) : (
        <div className="max-h-[450px] overflow-y-auto">
          <div style={{ height: chartHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{
                  top: 10,
                  right: 85,
                  left: 10,
                  bottom: 25,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  tick={false}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  interval={0}
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) => [
                    formatNumber(Number(value)),
                    "Records",
                  ]}
                />

                <Bar
                  dataKey="count"
                  maxBarSize={28}
                  radius={[0, 5, 5, 0]}
                  isAnimationActive={false}
                >
                  {chartData.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}

                  <LabelList
                    dataKey="count"
                    position="right"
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
        </div>
      )}
    </div>
  );
}

export default function DeliveryQualityCharts({
  monthlyCoverage,
  qualityIndicators,
}: Props) {
  const monthlyData = useMemo(() => {
    const monthCount =
      monthlyCoverage.reportingMonths.length;

    const expectedPerMonth =
      monthCount > 0
        ? monthlyCoverage.expectedReadings / monthCount
        : 0;

    return monthlyCoverage.missingReadingsByMonth.map(
      (row) => ({
        month: formatMonth(row.month),
        available: Math.max(
          0,
          expectedPerMonth - row.missing
        ),
        missing: row.missing,
      })
    );
  }, [monthlyCoverage]);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <h2 className="text-xl font-bold text-slate-900">
          Delivery Data Quality Visualisations
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Reading completeness and quality distribution
          for the selected geographic area.
        </p>
      </div>

      {/* Monthly completeness chart */}
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <h3 className="mb-2 text-lg font-semibold text-slate-900">
          Monthly Reading Completeness
        </h3>

        <p className="mb-4 text-sm text-slate-600">
          Available versus missing meter-month readings
        </p>

        {monthlyData.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center text-slate-500">
            No monthly data available.
          </div>
        ) : (
          <div className="h-[380px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{
                  top: 20,
                  right: 25,
                  left: 10,
                  bottom: 25,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  tick={false}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) =>
                    formatNumber(Number(value))
                  }
                />

                <Legend
                  align="left"
                  verticalAlign="top"
                  height={35}
                />

                <Bar
                  dataKey="available"
                  name="Available Readings"
                  stackId="readings"
                  fill="#16A34A"
                  isAnimationActive={false}
                />

                <Bar
                  dataKey="missing"
                  name="Missing Readings"
                  stackId="readings"
                  fill="#DC2626"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Quality distributions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <QualityDistributionChart
          title="Reading Quality Flags"
          data={qualityIndicators.qualityFlags}
        />

        <QualityDistributionChart
          title="Reading Status Distribution"
          data={qualityIndicators.readingStatuses}
        />

        <QualityDistributionChart
          title="Reading Type Distribution"
          data={qualityIndicators.readingTypes}
        />

        <QualityDistributionChart
          title="Data Origin Distribution"
          data={qualityIndicators.dataOrigins}
        />
      </div>

      <p className="text-xs text-amber-700">
        Demonstration data. Monthly completeness assumes
        one reading per delivery meter per reporting month.
        Quality categories reflect the source data labels.
      </p>
    </div>
  );
}