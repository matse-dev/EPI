import {
  getEnergyConsumptionForecastVsActual,
} from "@/app/data/demo/services/forecastVsActualService";

import EnergyConsumptionVsActualClient from "./EnergyConsumptionVsActualClient";

export default async function EnergyConsumptionVsActualChart() {
  const result = await getEnergyConsumptionForecastVsActual();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Consumption: Forecast vs Actual
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Historical energy consumption comparison using
        machine-learning validation and testing predictions.
      </p>

      <EnergyConsumptionVsActualClient data={result.data} />

      <p className="text-xs text-slate-500 mt-3">
        Actual consumption is compared with historical
        ML predictions for matching reporting dates.
      </p>
    </div>
  );
}