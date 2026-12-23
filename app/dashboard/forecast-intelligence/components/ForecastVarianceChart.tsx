import ForecastVarianceChartClient from "./ForecastVarianceChartClient";

export default function ForecastVarianceChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Forecast Variance by Hierarchy
      </h2>

      <ForecastVarianceChartClient />
    </div>
  );
}