"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import RevenueByInvoiceStatusChart from "./RevenueByInvoiceStatusChart";

type InvoiceStatusData = {
  status: string;
  revenue: number;
};

export default function RevenueByInvoiceStatusContainer() {
  const { filters } = useFilters();

  const [data, setData] = useState<InvoiceStatusData[]>([]);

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
            const status =
              row.InvoiceStatus || "Unknown";

            acc[status] =
              (acc[status] || 0) +
              Number(row.RevenueAmount || 0);

            return acc;
          },
          {}
        );

        const chartData: InvoiceStatusData[] =
          Object.entries(grouped).map(
            ([status, revenue]) => ({
              status,
              revenue: Number(revenue),
            })
          );

        setData(chartData);
      });
  }, [filters]);

  return (
    <RevenueByInvoiceStatusChart
      data={data}
    />
  );
}