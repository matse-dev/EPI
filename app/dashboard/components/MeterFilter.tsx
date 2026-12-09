"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";

export default function MeterFilter() {
  const [options, setOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/filter-options")
      .then((response) => response.json())
      .then((data) => {
        setOptions(data.meters ?? []);
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Meter"
      options={options}
      selected={selected}
      onChange={setSelected}
    />
  );
}