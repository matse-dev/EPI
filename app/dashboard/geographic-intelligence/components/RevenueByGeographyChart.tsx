"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import RevenueByGeographyChartClient from "./RevenueByGeographyChartClient";

export default function RevenueByGeographyChart() {
  const { filters } = useFilters();

  const [data, setData] = useState<any[]>([]);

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

        const grouped = hierarchy.reduce(
          (
            acc: Record<string, number>,
            item: any
          ) => {
            acc[item.region] =
              (acc[item.region] || 0) + 1;

            return acc;
          },
          {}
        );

        const chartData = Object.entries(
          grouped
        ).map(
          ([location, revenue]) => ({
            location,
            revenue,
          })
        );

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
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Revenue by Geography
      </h2>

      <RevenueByGeographyChartClient
        data={data}
      />
    </div>
  );
}