"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";

export default function RegionFilter() {
  const [options, setOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/hierarchy")
      .then((response) => response.json())
      .then((data) => {
        setOptions(data.regions ?? []);
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Region"
      options={options}
      selected={selected}
      onChange={setSelected}
    />
  );
}