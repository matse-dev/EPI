"use client";

import { useMemo, useState } from "react";

interface MultiSelectFilterProps {
  title: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}

export default function MultiSelectFilter({
  title,
  options,
  selected,
  onChange,
}: MultiSelectFilterProps) {
  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    return options.filter((option) =>
      option.toLowerCase().includes(search.toLowerCase())
    );
  }, [options, search]);

  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(
        selected.filter((item) => item !== value)
      );
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <div className="border border-slate-300 rounded-lg p-3 bg-white">
      <div className="font-semibold text-slate-900 mb-2">
        {title}
      </div>

      <input
        type="text"
        className="w-full border border-slate-300 rounded-lg p-2 text-sm mb-2"
        placeholder={`Search ${title}...`}
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
      />

      <div className="flex gap-2 mb-2">
        <button
          type="button"
          className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700"
          onClick={() => onChange(options)}
        >
          Select All
        </button>

        <button
          type="button"
          className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-700"
          onClick={() => onChange([])}
        >
          Clear
        </button>
      </div>

      <div className="max-h-48 overflow-y-auto space-y-1">
        {filteredOptions.map((option) => (
          <label
            key={option}
            className="flex items-center gap-2 text-sm"
          >
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() =>
                toggleOption(option)
              }
            />

            <span>{option}</span>
          </label>
        ))}
      </div>

      <div className="mt-2 text-xs text-slate-500">
        {selected.length} selected
      </div>
    </div>
  );
}