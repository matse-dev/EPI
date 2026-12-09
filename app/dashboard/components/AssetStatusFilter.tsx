"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";

export default function AssetStatusFilter() {
  const [options, setOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/filter-options")
      .then((response) => response.json())
      .then((data) => {
        setOptions(data.assetStatuses ?? []);
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Asset Status"
      options={options}
      selected={selected}
      onChange={setSelected}
    />
  );
}