import { getEnergyDeliveredForecastVsActual } from "@/app/data/demo/services/forecastVsActualService";

import EnergyDeliveredVsActualClient from "./EnergyDeliveredVsActualClient";

export default async function EnergyDeliveredVsActualChart() {
  const result = await getEnergyDeliveredForecastVsActual();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Delivered: Forecast vs Actual
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Historical comparison using the seven-day moving average.
      </p>

      <EnergyDeliveredVsActualClient data={result.data} />

      <p className="text-xs text-slate-500 mt-3">
        Variance compares actual delivered energy against
        historical forecasts for matching reporting dates.
      </p>
    </div>
  );
}