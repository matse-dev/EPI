"use client";

import { useEffect, useMemo, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

interface NetworkHierarchyRecord {
  region: string;
  zone: string;
  substationID: string;
  feederID: string;
}

export default function FeederFilter() {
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
          throw new Error("Failed to load feeder hierarchy.");
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setHierarchy(data.networkHierarchy ?? []);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Feeder hierarchy error:", error);
        }
      }
    }

    loadHierarchy();

    return () => controller.abort();
  }, []);

  const selectedFeeders = filters.executiveFeeders ?? [];

  const feederOptions = useMemo(() => {
    const matches = (selected: string[], value: string) =>
      selected.length === 0 || selected.includes(value);

    return [
      ...new Set(
        hierarchy
          .filter(
            (row) =>
              matches(filters.regions, row.region) &&
              matches(filters.zones, row.zone) &&
              matches(filters.substations, row.substationID)
          )
          .map((row) => row.feederID)
          .filter(Boolean)
      ),
    ].sort();
  }, [
    hierarchy,
    filters.regions,
    filters.zones,
    filters.substations,
  ]);

  return (
    <MultiSelectFilter
      title="Feeder"
      options={feederOptions}
      selected={selectedFeeders}
      onChange={(values) =>
        setFilters((previous) => ({
          ...previous,

          executiveFeeders: values,
          deliveryFeeders: values,

          // Clear downstream meter selections
          meters: [],
          deliveryMeters: [],
        }))
      }
    />
  );
}