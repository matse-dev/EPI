import { getExecutiveSummary } from "@/app/data/demo/services/executiveService";

export default async function ExecutiveKPICards() {
  const executive = await getExecutiveSummary();

  const kpis = [
    {
      label: "Energy Delivered",
      value: `${executive.energyDeliveredGWh} GWh`,
    },
    {
      label: "Energy Consumed",
      value: `${executive.energyConsumedGWh} GWh`,
    },
    {
      label: "Total Revenue",
      value: `R${executive.revenueMillion}M`,
    },
    {
      label: "Outstanding Revenue",
      value: `R${executive.outstandingMillion}M`,
    },
    {
      label: "Forecast Accuracy",
      value: `${executive.forecastAccuracy}%`,
    },
    {
      label: "Data Confidence",
      value: `${executive.dataConfidence}%`,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-lg shadow border border-slate-200 p-4"
          >
            <p className="text-sm text-slate-600">
              {kpi.label}
            </p>

            <p className="text-2xl font-bold text-slate-900 mt-2">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-500">
        Revenue figures are based on recorded billing data.
        Energy consumption reflects matched Energy Balance
        readings and may cover a different reporting period.
      </p>
    </div>
  );
}