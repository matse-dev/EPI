"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import OutstandingDebtByProvinceChart from "./OutstandingDebtByProvinceChart";

type OutstandingDebtData = {
  province: string;
  outstanding: number;
};

export default function OutstandingDebtContainer() {
  const { filters } = useFilters();

  const [data, setData] = useState<OutstandingDebtData[]>([]);

  useEffect(() => {
    fetch("/api/revenue")
      .then((response) => response.json())
      .then((revenue) => {
        let filtered = [...revenue];

        if (filters.regions.length > 0) {
          filtered = filtered.filter((row: any) =>
            filters.regions.includes(row.Province)
          );
        }

        if (filters.zones.length > 0) {
          filtered = filtered.filter((row: any) =>
            filters.zones.includes(row.Town)
          );
        }

        if (filters.substations.length > 0) {
          filtered = filtered.filter((row: any) =>
            filters.substations.includes(
              String(row.TransformerID)
            )
          );
        }

        if (filters.meters.length > 0) {
          filtered = filtered.filter((row: any) =>
            filters.meters.includes(
              String(row.MeterID)
            )
          );
        }

        let groupField = "Province";

        if (filters.regions.length > 0) {
          groupField = "Town";
        }

        const grouped = filtered.reduce(
          (
            acc: Record<string, number>,
            row: any
          ) => {
            const key =
              row[groupField] || "Unknown";

            acc[key] =
              (acc[key] || 0) +
              Number(
                row.OutstandingAmount || 0
              );

            return acc;
          },
          {}
        );

        const chartData: OutstandingDebtData[] =
          Object.entries(grouped).map(
            ([location, outstanding]) => ({
              province: location,
              outstanding: Number(outstanding),
            })
          );

        setData(chartData);
      });
  }, [filters]);

  return (
    <OutstandingDebtByProvinceChart
      data={data}
    />
  );
}