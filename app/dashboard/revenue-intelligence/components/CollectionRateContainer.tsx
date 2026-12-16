"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import CollectionRateByProvinceChart from "./CollectionRateByProvinceChart";

type CollectionRateData = {
  province: string;
  collectionRate: number;
};

export default function CollectionRateContainer() {
  const { filters } = useFilters();

  const [data, setData] = useState<CollectionRateData[]>([]);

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
            acc: Record<
              string,
              { total: number; count: number }
            >,
            row: any
          ) => {
            const key =
              row[groupField] || "Unknown";

            if (!acc[key]) {
              acc[key] = {
                total: 0,
                count: 0,
              };
            }

            acc[key].total += Number(
              row.CollectionRate || 0
            );

            acc[key].count += 1;

            return acc;
          },
          {}
        );

        const chartData: CollectionRateData[] =
          Object.entries(grouped).map(
            ([location, values]: any) => ({
              province: location,
              collectionRate:
                values.count > 0
                  ? Number(
                      (
                        values.total /
                        values.count
                      ).toFixed(2)
                    )
                  : 0,
            })
          );

        setData(chartData);
      });
  }, [filters]);

  return (
    <CollectionRateByProvinceChart
      data={data}
    />
  );
}