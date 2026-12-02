import { assetManagementData } from "../data/assetManagementData";

export default function AssetKPICards() {
  const kpis = [
    {
      label: "Total Assets",
      value: assetManagementData.totalAssets.toLocaleString(),
    },
    {
      label: "Critical Assets",
      value: assetManagementData.criticalAssets.toLocaleString(),
    },
    {
      label: "Healthy Assets",
      value: assetManagementData.healthyAssets.toLocaleString(),
    },
    {
      label: "At Risk Assets",
      value: assetManagementData.atRiskAssets.toLocaleString(),
    },
    {
      label: "Failed This Month",
      value: assetManagementData.failedThisMonth.toLocaleString(),
    },
    {
      label: "Asset Health Index",
      value: `${assetManagementData.assetHealthIndex}%`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-sm font-medium text-slate-600">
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