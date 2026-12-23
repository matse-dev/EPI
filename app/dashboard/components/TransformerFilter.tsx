"use client";

import { useEffect, useMemo, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

interface HierarchyRecord {
  region: string;
  zone: string;
  substationID: string;
  feederID: string;
  transformerID: string;
}

export default function TransformerFilter() {
  const { filters, setFilters } = useFilters();

  const [hierarchy, setHierarchy] = useState<HierarchyRecord[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHierarchy() {
      try {
        const response = await fetch("/api/hierarchy", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load transformer hierarchy.");
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setHierarchy(data.completeHierarchy ?? []);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Transformer hierarchy error:", error);
        }
      }
    }

    loadHierarchy();

    return () => controller.abort();
  }, []);

  const transformerOptions = useMemo(() => {
    const matches = (selected: string[], value: string) =>
      selected.length === 0 || selected.includes(value);

    return [
      ...new Set(
        hierarchy
          .filter(
            (row) =>
              matches(filters.regions, row.region) &&
              matches(filters.zones, row.zone) &&
              matches(filters.substations, row.substationID) &&
              matches(
                filters.executiveFeeders ?? [],
                row.feederID
              )
          )
          .map((row) => row.transformerID)
          .filter(Boolean)
      ),
    ].sort();
  }, [
    hierarchy,
    filters.regions,
    filters.zones,
    filters.substations,
    filters.executiveFeeders,
  ]);

  return (
    <MultiSelectFilter
      title="Transformer"
      options={transformerOptions}
      selected={filters.transformers ?? []}
      onChange={(values) =>
        setFilters((previous) => ({
          ...previous,
          transformers: values,
          meters: [],
          deliveryMeters: [],
        }))
      }
    />
  );
}