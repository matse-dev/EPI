"use client";

import { useEffect, useMemo, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

interface NetworkHierarchyRecord {
  region: string;
  zone: string;
  substationID: string;
}

export default function SubstationFilter() {
  const { filters, setFilters } = useFilters();

  const [hierarchy, setHierarchy] = useState<
    NetworkHierarchyRecord[]
  >([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHierarchy() {
      try {
        const response = await fetch("/api/hierarchy", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load hierarchy.");
        }

        const data = await response.json();

        setHierarchy(data.networkHierarchy ?? []);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Substation hierarchy error:", error);
        }
      }
    }

    loadHierarchy();

    return () => controller.abort();
  }, []);

  const substationOptions = useMemo(() => {
    const matches = (selected: string[], value: string) =>
      selected.length === 0 || selected.includes(value);

    return [
      ...new Set(
        hierarchy
          .filter(
            (row) =>
              matches(filters.regions, row.region) &&
              matches(filters.zones, row.zone)
          )
          .map((row) => row.substationID)
          .filter(Boolean)
      ),
    ].sort();
  }, [hierarchy, filters.regions, filters.zones]);

  return (
    <MultiSelectFilter
      title="Substation"
      options={substationOptions}
      selected={filters.substations}
      onChange={(values) =>
        setFilters((previous) => ({
          ...previous,

          // Main dashboard
          substations: values,

          // Energy Delivered dashboard
          deliverySubstations: values,

          // Clear downstream hierarchy selections
          executiveFeeders: [],
          deliveryFeeders: [],
          meters: [],
          deliveryMeters: [],
        }))
      }
    />
  );
}
