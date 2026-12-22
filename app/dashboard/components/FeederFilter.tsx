"use client";

import { useEffect, useState } from "react";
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
    fetch("/api/hierarchy")
      .then((response) => response.json())
      .then((data) => {
        setHierarchy(data.networkHierarchy ?? []);
      })
      .catch((error) => {
        console.error(
          "Failed to load feeder hierarchy:",
          error
        );
      });
  }, []);

  const selectedFeeders =
    filters.executiveFeeders ?? [];

  const matches = (
    selected: string[],
    value: string
  ) =>
    selected.length === 0 ||
    selected.includes(value);

  const feederOptions = [
    ...new Set(
      hierarchy
        .filter(
          (row) =>
            matches(filters.regions, row.region) &&
            matches(filters.zones, row.zone)
        )
        .map((row) => row.feederID)
        .filter(Boolean)
    ),
  ].sort();

  return (
    <MultiSelectFilter
      title="Feeder"
      options={feederOptions}
      selected={selectedFeeders}
      onChange={(values) =>
        setFilters((previous) => ({
          ...previous,
          executiveFeeders: values,
        }))
      }
    />
  );
}