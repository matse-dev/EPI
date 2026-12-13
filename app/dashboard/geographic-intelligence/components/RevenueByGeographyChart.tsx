"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import RevenueByGeographyChartClient from "./RevenueByGeographyChartClient";

export default function RevenueByGeographyChart() {
  const { filters } = useFilters();

  const [title, setTitle] = useState(
    "Revenue by Province"
  );

  const [data, setData] = useState<any[]>([]);

  const [transformerCount, setTransformerCount] =
    useState(0);

  const [meterCount, setMeterCount] =
    useState(0);

  useEffect(() => {
    fetch("/api/hierarchy")
      .then((response) => response.json())
      .then((result) => {
        let hierarchy = result.hierarchy ?? [];

        if (filters.regions.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.regions.includes(item.region)
          );
        }

        if (filters.zones.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.zones.includes(item.zone)
          );
        }

        if (filters.substations.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.substations.includes(
              item.substation
            )
          );
        }

        if (filters.meters.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.meters.includes(item.meter)
          );
        }

        setTransformerCount(
          new Set(
            hierarchy.map(
              (x: any) => x.substation
            )
          ).size
        );

        setMeterCount(
          new Set(
            hierarchy.map(
              (x: any) => x.meter
            )
          ).size
        );

        let groupField = "region";
        let chartTitle =
          "Revenue by Province";

        if (
          filters.regions.length > 0
        ) {
          groupField = "zone";
          chartTitle =
            "Revenue by Zone";
        }

        const grouped =
          hierarchy.reduce(
            (
              acc: Record<
                string,
                number
              >,
              item: any
            ) => {
              const key =
                item[groupField] ??
                "Unknown";

              acc[key] =
                (acc[key] || 0) + 1;

              return acc;
            },
            {}
          );

        const chartData =
          Object.entries(
            grouped
          ).map(
            ([location, revenue]) => ({
              location,
              revenue,
            })
          );

        setTitle(chartTitle);
        setData(chartData);
      });
  }, [
    filters.regions,
    filters.zones,
    filters.substations,
    filters.meters,
  ]);

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-900">
          {title}
        </h2>

        <div className="flex gap-6 text-sm">
          <div>
            <span className="text-slate-500">
              Transformers:
            </span>{" "}
            <span className="font-semibold">
              {transformerCount}
            </span>
          </div>

          <div>
            <span className="text-slate-500">
              Meters:
            </span>{" "}
            <span className="font-semibold">
              {meterCount}
            </span>
          </div>
        </div>
      </div>

      <RevenueByGeographyChartClient
        data={data}
      />
    </div>
  );
}