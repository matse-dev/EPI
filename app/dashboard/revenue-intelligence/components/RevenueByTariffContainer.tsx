"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import RevenueByTariffChart from "./RevenueByTariffChart";

type TariffData = {
  tariff: string;
  revenue: number;
};

export default function RevenueByTariffContainer() {
  const { filters } = useFilters();

  const [data, setData] = useState<TariffData[]>([]);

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

        const grouped = filtered.reduce(
          (
            acc: Record<string, number>,
            row: any
          ) => {
            const tariff =
              row.TariffCode || "Unknown";

            acc[tariff] =
              (acc[tariff] || 0) +
              Number(row.RevenueAmount || 0);

            return acc;
          },
          {}
        );

        const chartData: TariffData[] =
          Object.entries(grouped).map(
            ([tariff, revenue]) => ({
              tariff,
              revenue: Number(revenue),
            })
          );

        setData(chartData);
      });
  }, [filters]);

  return (
    <RevenueByTariffChart
      data={data}
    />
  );
}