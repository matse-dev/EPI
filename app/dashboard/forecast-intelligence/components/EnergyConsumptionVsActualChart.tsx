import { getEnergyConsumptionForecastVsActual } from "@/app/data/demo/services/forecastVsActualService";

import EnergyConsumptionVsActualClient from "./EnergyConsumptionVsActualClient";

export default async function EnergyConsumptionVsActualChart() {
  const result = await getEnergyConsumptionForecastVsActual();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Consumption: Forecast vs Actual
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Historical comparison using recorded daily consumption.
      </p>

      <EnergyConsumptionVsActualClient data={result.data} />

      <p className="text-xs text-slate-500 mt-3">
        Note: Consumption comparison uses recorded readings only.
        Incomplete meter coverage may affect the results.
      </p>
    </div>
  );
}