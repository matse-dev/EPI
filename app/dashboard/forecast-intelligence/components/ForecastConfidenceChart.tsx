import ForecastConfidenceChartClient from "./ForecastConfidenceChartClient";

import {
  getForecastConfidenceData,
} from "@/app/data/demo/services/forecastChartService";

export default async function ForecastConfidenceChart() {
  const data =
    await getForecastConfidenceData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Forecast Confidence
      </h2>

      <ForecastConfidenceChartClient
        data={data}
      />
    </div>
  );
}