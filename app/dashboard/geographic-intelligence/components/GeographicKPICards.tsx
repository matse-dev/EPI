"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";

interface CustomerHierarchy {
  region: string;
  zone: string;
  substation: string;
  meter: string;
}

interface NetworkHierarchy {
  region: string;
  zone: string;
  substationID: string;
  feederID: string;
  transformerID: string;
}

interface KPI {
  label: string;
  value: number;
}

const initialKPIs: KPI[] = [
  { label: "Provinces", value: 0 },
  { label: "Towns", value: 0 },
  { label: "Substations", value: 0 },
  { label: "Feeders", value: 0 },
  { label: "Mapped Meters", value: 0 },
];

export default function GeographicKPICards() {
  const { filters } = useFilters();

  const [kpis, setKpis] = useState<KPI[]>(initialKPIs);

  useEffect(() => {
    const controller = new AbortController();

    async function loadKPIs() {
      try {
        const response = await fetch("/api/hierarchy", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load hierarchy");
        }

        const data = await response.json();

        // Existing customer hierarchy
        let hierarchy: CustomerHierarchy[] =
          data.hierarchy ?? [];

        // Network hierarchy
        let networkHierarchy: NetworkHierarchy[] =
          data.networkHierarchy ?? [];

        // Apply Region filter
        if (filters.regions.length > 0) {
          hierarchy = hierarchy.filter((item) =>
            filters.regions.includes(item.region)
          );

          networkHierarchy = networkHierarchy.filter(
            (item) =>
              filters.regions.includes(item.region)
          );
        }

        // Apply Town / Zone filter
        if (filters.zones.length > 0) {
          hierarchy = hierarchy.filter((item) =>
            filters.zones.includes(item.zone)
          );

          networkHierarchy = networkHierarchy.filter(
            (item) =>
              filters.zones.includes(item.zone)
          );
        }

        // Existing Substation filter uses TransformerID
        if (filters.substations.length > 0) {
          hierarchy = hierarchy.filter((item) =>
            filters.substations.includes(item.substation)
          );

          networkHierarchy = networkHierarchy.filter(
            (item) =>
              filters.substations.includes(
                item.transformerID
              )
          );
        }

        const countUnique = (
          values: (string | undefined)[]
        ) =>
          new Set(
            values.filter(
              (value): value is string =>
                Boolean(value && value.trim())
            )
          ).size;

        setKpis([
          {
            label: "Provinces",
            value: countUnique(
              hierarchy.map((item) => item.region)
            ),
          },
          {
            label: "Towns",
            value: countUnique(
              hierarchy.map((item) => item.zone)
            ),
          },
          {
            label: "Substations",
            value: countUnique(
              hierarchy.map((item) => item.substation)
            ),
          },
          {
            label: "Feeders",
            value: countUnique(
              networkHierarchy.map(
                (item) => item.feederID
              )
            ),
          },
          {
            label: "Mapped Meters",
            value: countUnique(
              hierarchy.map((item) => item.meter)
            ),
          },
        ]);
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error(
          "[EPI] Geographic KPI error:",
          error
        );
      }
    }

    loadKPIs();

    return () => controller.abort();
  }, [
    filters.regions,
    filters.zones,
    filters.substations,
  ]);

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
            {kpi.value.toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}