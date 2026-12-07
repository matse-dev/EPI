import ForecastVarianceChartClient from "./ForecastVarianceChartClient";

import {
  getForecastVarianceData,
} from "@/app/data/demo/services/forecastChartService";

export default async function ForecastVarianceChart() {
  const data =
    await getForecastVarianceData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Forecast Variance
      </h2>

      <ForecastVarianceChartClient
        data={data}
      />
    </div>
  );
}