"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";

export default function SubstationFilter() {
  const [options, setOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/hierarchy")
      .then((response) => response.json())
      .then((data) => {
        setOptions(data.substations ?? []);
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Substation"
      options={options}
      selected={selected}
      onChange={setSelected}
    />
  );
}