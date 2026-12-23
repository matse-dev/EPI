import { getPeakDemandForecast } from "@/app/data/demo/services/peakDemandForecastService";
import DemandForecastChartClient from "./DemandForecastChartClient";

export default async function DemandForecastChart() {
  const data = await getPeakDemandForecast(30);

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px] flex flex-col overflow-hidden">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Peak Demand Forecast (MW)
      </h2>

      <p className="text-sm text-slate-500 mb-3">
        Estimated daily peak demand using recorded
        simultaneous customer readings.
      </p>

      <div className="flex-1 min-h-0">
        <DemandForecastChartClient data={data} />
      </div>

      <p className="text-xs text-slate-500 mt-3">
        Note: Limited data coverage may underestimate actual peak demand.
      </p>
    </div>
  );
}