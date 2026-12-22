"use client";

import { useFilters } from "../context/FilterContext";

export default function DateRangeFilter() {
  const { filters, setFilters } = useFilters();

  const fromDate = filters.deliveryFromDate ?? "";
  const toDate = filters.deliveryToDate ?? "";

  const clearDates = () => {
    setFilters((previous) => ({
      ...previous,
      deliveryFromDate: "",
      deliveryToDate: "",
    }));
  };

  return (
    <div className="col-span-full rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Reporting Period
        </h3>

        <button
          type="button"
          onClick={clearDates}
          disabled={!fromDate && !toDate}
          className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Clear Dates
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="global-from-date"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            From Date
          </label>

          <input
            id="global-from-date"
            type="date"
            value={fromDate}
            max={toDate || undefined}
            onChange={(event) =>
              setFilters((previous) => ({
                ...previous,
                deliveryFromDate: event.target.value,
              }))
            }
            className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="global-to-date"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            To Date
          </label>

          <input
            id="global-to-date"
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(event) =>
              setFilters((previous) => ({
                ...previous,
                deliveryToDate: event.target.value,
              }))
            }
            className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
          />
        </div>
      </div>
    </div>
  );
}