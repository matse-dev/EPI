import DemandForecastChartClient from "./DemandForecastChartClient";

import {
  getDemandForecastData,
} from "@/app/data/demo/services/forecastChartService";

export default async function DemandForecastChart() {
  const data =
    await getDemandForecastData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Demand Forecast
      </h2>

      <DemandForecastChartClient
        data={data}
      />
    </div>
  );
}