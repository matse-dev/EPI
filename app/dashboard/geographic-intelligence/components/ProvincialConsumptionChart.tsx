"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import ProvincialConsumptionChartClient from "./ProvincialConsumptionChartClient";

export default function ProvincialConsumptionChart() {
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

        const total =
          Object.values(grouped).reduce(
            (a: number, b: any) =>
              a + Number(b),
            0
          );

        const chartData = Object.entries(
          grouped
        ).map(
          ([province, consumption]) => ({
            province,
            consumption,
            total,
          })
        );

        setData(chartData);
      });
  }, [filters]);

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Consumption Distribution by Province
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Percentage contribution to total energy consumption.
      </p>

      <ProvincialConsumptionChartClient
        data={data}
      />
    </div>
  );
}