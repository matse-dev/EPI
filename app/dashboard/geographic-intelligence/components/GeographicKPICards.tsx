"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";

export default function GeographicKPICards() {
  const { filters } = useFilters();

  const [kpis, setKpis] = useState([
    { label: "Provinces", value: 0 },
    { label: "Towns", value: 0 },
    { label: "Substations", value: 0 },
    { label: "Feeders", value: 0 },
    { label: "Mapped Meters", value: 0 },
  ]);

  useEffect(() => {
    fetch("/api/hierarchy")
      .then((response) => response.json())
      .then((data) => {
        let hierarchy = data.hierarchy ?? [];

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

        setKpis([
          {
            label: "Provinces",
            value: new Set(
              hierarchy.map(
                (x: any) => x.region
              )
            ).size,
          },
          {
            label: "Towns",
            value: new Set(
              hierarchy.map(
                (x: any) => x.zone
              )
            ).size,
          },
          {
            label: "Substations",
            value: new Set(
              hierarchy.map(
                (x: any) => x.substation
              )
            ).size,
          },
          {
            label: "Feeders",
            value: 0,
          },
          {
            label: "Mapped Meters",
            value: new Set(
              hierarchy.map(
                (x: any) => x.meter
              )
            ).size,
          },
        ]);
      });
  }, [filters]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-sm text-slate-600">
            {kpi.label}
          </p>

          <p className="text-3xl font-bold text-slate-900 mt-2">
            {kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}