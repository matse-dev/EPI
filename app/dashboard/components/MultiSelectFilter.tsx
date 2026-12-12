"use client";

import {
  useMemo,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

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
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const containerRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (
      event: MouseEvent
    ) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target as Node
        )
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  const filteredOptions = useMemo(() => {
    return options.filter((option) =>
      option
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [options, search]);

  const toggleOption = useCallback(
    (value: string) => {
      if (selected.includes(value)) {
        onChange(
          selected.filter(
            (item) => item !== value
          )
        );
      } else {
        onChange([
          ...selected,
          value,
        ]);
      }
    },
    [selected, onChange]
  );

  const summary = useMemo(() => {
    if (selected.length === 0) {
      return `All ${title}`;
    }

    if (selected.length <= 2) {
      return selected.join(", ");
    }

    return `${selected.length} selected`;
  }, [selected, title]);

  return (
    <div
      ref={containerRef}
      className="relative"
    >
      <button
        type="button"
        onClick={() =>
          setOpen(!open)
        }
        className="w-full border-2 border-slate-400 rounded-lg px-3 py-2 bg-white text-left hover:border-blue-500 transition"
      >
        <div className="text-xs font-semibold text-slate-700 uppercase">
          {title}
        </div>

        <div className="font-bold text-slate-950 mt-1 truncate">
          {summary}
        </div>
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-full bg-white border-2 border-slate-300 rounded-lg shadow-xl p-3">
          <input
            type="text"
            className="w-full border border-slate-300 rounded-lg p-2 text-sm mb-3 text-slate-950 placeholder:text-slate-500"
            placeholder={`Search ${title}...`}
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
          />

          <div className="flex gap-2 mb-3">
            <button
              type="button"
              className="text-xs px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
              onClick={() =>
                onChange(options)
              }
            >
              Select All
            </button>

            <button
              type="button"
              className="text-xs px-3 py-1 rounded bg-slate-700 text-white hover:bg-slate-800"
              onClick={() =>
                onChange([])
              }
            >
              Clear
            </button>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1">
            {filteredOptions.map(
              (option) => (
                <label
                  key={option}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 cursor-pointer transition border ${
                    selected.includes(
                      option
                    )
                      ? "bg-blue-100 border-blue-500 text-slate-950 font-semibold"
                      : "bg-white border-transparent hover:bg-slate-100 text-slate-950"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-blue-600"
                    checked={selected.includes(
                      option
                    )}
                    onChange={() =>
                      toggleOption(
                        option
                      )
                    }
                  />

                  <span className="flex-1">
                    {option}
                  </span>

                  {selected.includes(
                    option
                  ) && (
                    <span className="text-blue-700 font-bold">
                      ✓
                    </span>
                  )}
                </label>
              )
            )}
          </div>

          <div className="mt-3 text-sm font-semibold text-slate-900 border-t pt-2">
            {selected.length} selected
          </div>
        </div>
      )}
    </div>
  );
}