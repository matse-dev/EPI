import { getGeographicSummary } from "@/app/data/demo/services/geographicService";

export default async function GeographicKPICards() {
  const geo = await getGeographicSummary();

  const kpis = [
    {
      label: "Provinces",
      value: geo.provinces,
    },
    {
      label: "Towns",
      value: geo.towns,
    },
    {
      label: "Substations",
      value: geo.substations,
    },
    {
      label: "Feeders",
      value: geo.feeders,
    },
    {
      label: "Mapped Meters",
      value: geo.mappedMeters.toLocaleString(),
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