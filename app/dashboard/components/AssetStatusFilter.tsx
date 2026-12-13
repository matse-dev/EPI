"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

export default function AssetStatusFilter() {
  const { filters, setFilters } = useFilters();

  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/filter-options")
      .then((response) => response.json())
      .then((data) => {
        console.log(
          "Asset Status Options:",
          data.assetStatuses
        );

        setOptions(
          data.assetStatuses ?? []
        );
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Asset Status"
      options={options}
      selected={filters.assetStatuses}
      onChange={(values) =>
        setFilters({
          ...filters,
          assetStatuses: values,
        })
      }
    />
  );
}