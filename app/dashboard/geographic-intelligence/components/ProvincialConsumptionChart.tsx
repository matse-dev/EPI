import ProvincialConsumptionChartClient from "./ProvincialConsumptionChartClient";

import {
  getProvincialConsumptionData,
} from "@/app/data/demo/services/geographicChartService";

export default async function ProvincialConsumptionChart() {
  const data =
    await getProvincialConsumptionData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Consumption Distribution by Province
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Percentage contribution to total energy consumption.
      </p>

      <ProvincialConsumptionChartClient
        data={data}
      />
    </div>
  );
}