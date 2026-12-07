"use client";

import { useFilters } from "../../context/FilterContext";

export default function RevenueImpactPanel() {
  const { filters } = useFilters();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Revenue Impact
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1}
      </p>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Energy Variance
          </p>

          <p className="text-2xl font-bold text-slate-900">
            732 768 kWh
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Revenue Impact
          </p>

          <p className="text-2xl font-bold text-red-600">
            R7.33M
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Recoverable Revenue
          </p>

          <p className="text-2xl font-bold text-green-600">
            R4.40M
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Revenue at Risk
          </p>

          <p className="text-2xl font-bold text-amber-600">
            R2.93M
          </p>
        </div>
      </div>
    </div>
  );
}