import { geographicKpiData } from "../data/geographicKpiData";

export default function GeographicKPICards() {
  const kpis = [
    {
      label: "Provinces",
      value: geographicKpiData.provinces,
    },
    {
      label: "Towns",
      value: geographicKpiData.towns,
    },
    {
      label: "Substations",
      value: geographicKpiData.substations,
    },
    {
      label: "Feeders",
      value: geographicKpiData.feeders,
    },
    {
      label: "Mapped Meters",
      value:
        geographicKpiData.mappedMeters.toLocaleString(),
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-sm text-slate-600">
            {kpi.label}
          </p>

          <p className="text-3xl font-bold text-slate-900 mt-2">
            {kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}