"use client";

export default function DrilldownSelector() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <h2 className="text-lg font-bold text-slate-900 mb-4">
        Future Drill-Down Hierarchy
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <div className="border rounded-lg p-3 text-center">
          Industry
        </div>

        <div className="border rounded-lg p-3 text-center">
          Region
        </div>

        <div className="border rounded-lg p-3 text-center">
          Zone
        </div>

        <div className="border rounded-lg p-3 text-center">
          Substation
        </div>

        <div className="border rounded-lg p-3 text-center">
          Meter
        </div>

        <div className="border rounded-lg p-3 text-center">
          Asset Status
        </div>
      </div>
    </div>
  );
}