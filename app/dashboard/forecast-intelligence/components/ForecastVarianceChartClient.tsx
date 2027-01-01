"use client";

import { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LabelList,
  ReferenceLine,
} from "recharts";

import { useFilters } from "../../context/FilterContext";
import { useHistoricalDateRange } from "./HistoricalForecastPerformance";

interface MetricVariance {
  variance: number;
  actual: number;
  forecast: number;
  observations: number;
}

interface VarianceRecord {
  area: string;
  delivered: MetricVariance | null;
  consumption: MetricVariance | null;
  revenue: MetricVariance | null;
}

interface VarianceResponse {
  status: string;
  level: string;
  data: VarianceRecord[];
  total: number;
  message?: string;
}

interface ChartRecord {
  area: string;
  delivered: number | null;
  consumption: number | null;
  revenue: number | null;
  details: VarianceRecord;
}

const PAGE_SIZE = 15;
const LABEL_GAP = 4;

const METRICS = [
  {
    key: "delivered",
    name: "Energy Delivered",
    colour: "#2563eb",
  },
  {
    key: "consumption",
    name: "Energy Consumption",
    colour: "#16a34a",
  },
  {
    key: "revenue",
    name: "Revenue",
    colour: "#9333ea",
  },
] as const;

type MetricKey = (typeof METRICS)[number]["key"];

function formatPercent(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function getBarColour(metric: MetricKey) {
  return METRICS.find(
    (item) => item.key === metric
  )!.colour;
}

function VarianceLabel(props: any) {
  const { x, y, width, height, value, metric } = props;

  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return null;
  }

  const numericValue = Number(value);
  const text = formatPercent(numericValue);

  const centreX = x + width / 2;

  const backgroundWidth = 18;
  const backgroundHeight = Math.max(
    54,
    text.length * 7
  );

  const barTop = Math.min(y, y + height);
  const barBottom = Math.max(y, y + height);

  const labelY =
    numericValue >= 0
      ? barTop - LABEL_GAP - backgroundHeight / 2
      : barBottom + LABEL_GAP + backgroundHeight / 2;

  return (
    <g
      transform={`translate(${centreX}, ${labelY}) rotate(-90)`}
    >
      <rect
        x={-backgroundHeight / 2}
        y={-backgroundWidth / 2}
        width={backgroundHeight}
        height={backgroundWidth}
        rx={4}
        fill="rgba(255,255,255,0.5)"
      />

      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={11}
        fontWeight={700}
        fill={getBarColour(metric)}
      >
        {text}
      </text>
    </g>
  );
}

export default function ForecastVarianceChartClient() {
  const { filters } = useFilters();
  const { fromDate, toDate } = useHistoricalDateRange();

  const [records, setRecords] =
    useState<VarianceRecord[]>([]);

  const [level, setLevel] = useState("region");
  const [message, setMessage] = useState("");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const regionKey = JSON.stringify(filters.regions ?? []);
  const zoneKey = JSON.stringify(filters.zones ?? []);
  const substationKey = JSON.stringify(
    filters.substations ?? []
  );

  const feederKey = JSON.stringify(
    filters.deliveryFeeders?.length
      ? filters.deliveryFeeders
      : filters.executiveFeeders ?? []
  );

  const transformerKey = JSON.stringify(
    filters.transformers ?? []
  );

  const meterKey = JSON.stringify(
    filters.deliveryMeters?.length
      ? filters.deliveryMeters
      : filters.meters ?? []
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadVariance() {
      setLoading(true);
      setError("");
      setPage(1);

      try {
        const params = new URLSearchParams();

        const appendValues = (
          key: string,
          values: string[]
        ) => {
          values.forEach((value) => {
            params.append(key, value);
          });
        };

        appendValues("region", JSON.parse(regionKey));
        appendValues("zone", JSON.parse(zoneKey));
        appendValues(
          "substation",
          JSON.parse(substationKey)
        );
        appendValues("feeder", JSON.parse(feederKey));
        appendValues(
          "transformer",
          JSON.parse(transformerKey)
        );
        appendValues("meter", JSON.parse(meterKey));

        if (fromDate) {
          params.set("fromDate", fromDate);
        }

        if (toDate) {
          params.set("toDate", toDate);
        }

        const response = await fetch(
          `/api/forecast-variance?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Failed to load forecast variance."
          );
        }

        const result: VarianceResponse =
          await response.json();

        if (result.status !== "success") {
          throw new Error(
            result.message ??
              "Forecast variance request failed."
          );
        }

        if (!controller.signal.aborted) {
          setRecords(result.data ?? []);
          setLevel(result.level ?? "region");
          setMessage(result.message ?? "");
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error(
          "Forecast variance error:",
          err
        );

        setRecords([]);
        setError(
          "Unable to load forecast variance."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadVariance();

    return () => controller.abort();
  }, [
    regionKey,
    zoneKey,
    substationKey,
    feederKey,
    transformerKey,
    meterKey,
    fromDate,
    toDate,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(records.length / PAGE_SIZE)
  );

  const chartData = useMemo<ChartRecord[]>(() => {
    const start = (page - 1) * PAGE_SIZE;

    return records
      .slice(start, start + PAGE_SIZE)
      .map((row) => ({
        area: row.area,
        delivered: row.delivered?.variance ?? null,
        consumption: row.consumption?.variance ?? null,
        revenue: row.revenue?.variance ?? null,
        details: row,
      }));
  }, [records, page]);

  return (
    <div className="w-full">
      <p className="text-sm text-slate-700 mb-4">
        Forecast variance by{" "}
        <span className="font-semibold capitalize">
          {level}
        </span>
        . Variance = (Actual − Forecast) ÷ Forecast × 100.
      </p>

      {loading ? (
        <div className="h-[420px] flex items-center justify-center text-slate-600">
          Calculating forecast variance...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="h-[420px] flex items-center justify-center text-red-600"
        >
          {error}
        </div>
      ) : records.length === 0 ? (
        <div className="h-[420px] flex items-center justify-center text-slate-600 text-center">
          {message ||
            "No matching forecast and actual data available."}
        </div>
      ) : (
        <>
          {/* Legend separated from the chart */}
          <div className="mb-8 flex flex-wrap items-center justify-center gap-6">
            {METRICS.map((metric) => (
              <div
                key={metric.key}
                className="flex items-center gap-2"
              >
                <span
                  className="inline-block h-3 w-3 rounded-sm"
                  style={{
                    backgroundColor: metric.colour,
                  }}
                />

                <span
                  className="text-sm font-semibold"
                  style={{
                    color: metric.colour,
                  }}
                >
                  {metric.name}
                </span>
              </div>
            ))}
          </div>

          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{
                  top: 75,
                  right: 30,
                  left: 15,
                  bottom: 25,
                }}
                barGap={4}
                barCategoryGap="20%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="area"
                  angle={-35}
                  textAnchor="end"
                  height={95}
                  tick={{
                    fontSize: 12,
                    fill: "#334155",
                  }}
                  interval={0}
                />

                <YAxis
                  unit="%"
                  tick={{
                    fontSize: 12,
                    fill: "#334155",
                  }}
                  width={65}
                  domain={["auto", "auto"]}
                />

                <ReferenceLine
                  y={0}
                  stroke="#64748b"
                  strokeWidth={1.5}
                />

                <Tooltip
                  content={({ active, payload }) => {
                    if (
                      !active ||
                      !payload ||
                      payload.length === 0
                    ) {
                      return null;
                    }

                    const row = payload[0]
                      .payload as ChartRecord;

                    return (
                      <div className="bg-white border border-slate-300 rounded-lg shadow-lg p-4 text-sm">
                        <p className="font-bold text-slate-900 mb-3">
                          {row.area}
                        </p>

                        {METRICS.map((metric) => {
                          const detail =
                            row.details[metric.key];

                          return (
                            <div
                              key={metric.key}
                              className="mb-3"
                            >
                              <p
                                className="font-semibold"
                                style={{
                                  color: metric.colour,
                                }}
                              >
                                {metric.name}
                              </p>

                              {detail ? (
                                <>
                                  <p className="text-slate-700">
                                    Actual:{" "}
                                    {detail.actual.toLocaleString(
                                      "en-ZA"
                                    )}
                                  </p>

                                  <p className="text-slate-700">
                                    Forecast:{" "}
                                    {detail.forecast.toLocaleString(
                                      "en-ZA"
                                    )}
                                  </p>

                                  <p
                                    className="font-bold"
                                    style={{
                                      color: metric.colour,
                                    }}
                                  >
                                    Variance:{" "}
                                    {formatPercent(
                                      detail.variance
                                    )}
                                  </p>
                                </>
                              ) : (
                                <p className="text-slate-500">
                                  N/A
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  }}
                />

                {METRICS.map((metric) => (
                  <Bar
                    key={metric.key}
                    dataKey={metric.key}
                    name={metric.name}
                    fill={metric.colour}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  >
                    {chartData.map((row) => (
                      <Cell
                        key={`${metric.key}-${row.area}`}
                        fill={metric.colour}
                      />
                    ))}

                    <LabelList
                      dataKey={metric.key}
                      content={(props) => (
                        <VarianceLabel
                          {...props}
                          metric={metric.key}
                        />
                      )}
                    />
                  </Bar>
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <button
                type="button"
                disabled={page === 1}
                onClick={() =>
                  setPage((current) =>
                    Math.max(1, current - 1)
                  )
                }
                className="px-3 py-2 bg-slate-800 text-white rounded-lg disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-slate-700">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page === totalPages}
                onClick={() =>
                  setPage((current) =>
                    Math.min(totalPages, current + 1)
                  )
                }
                className="px-3 py-2 bg-slate-800 text-white rounded-lg disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}