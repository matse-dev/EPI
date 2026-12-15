"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import RevenueByProvinceChart from "./RevenueByProvinceChart";

export default function RevenueByProvinceContainer() {
  const { filters } = useFilters();

  const [data, setData] = useState<any[]>([]);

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
          (acc: Record<string, number>, row: any) => {
            const key =
              row[groupField] || "Unknown";

            acc[key] =
              (acc[key] || 0) +
              Number(row.RevenueAmount || 0);

            return acc;
          },
          {}
        );

        const chartData = Object.entries(grouped).map(
          ([province, revenue]) => ({
            province,
            revenue,
          })
        );

        setData(chartData);
      });
  }, [filters]);

  return (
    <RevenueByProvinceChart
      data={data}
    />
  );
}