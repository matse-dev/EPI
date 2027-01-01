import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

import ForecastKPICards from "./components/ForecastKPICards";
import DemandForecastChart from "./components/DemandForecastChart";
import ForecastVarianceChart from "./components/ForecastVarianceChart";
import ForecastIntelligenceBriefing from "./components/ForecastIntelligenceBriefing";

import EnergyDeliveredForecastChart from "./components/EnergyDeliveredForecastChart";
import EnergyConsumptionForecastChart from "./components/EnergyConsumptionForecastChart";
import RevenueForecastChart from "./components/RevenueForecastChart";

import EnergyDeliveredVsActualChart from "./components/EnergyDeliveredVsActualChart";
import EnergyConsumptionVsActualChart from "./components/EnergyConsumptionVsActualChart";

import ForecastGenerationControls from "./components/ForecastGenerationControls";
import HistoricalForecastPerformance from "./components/HistoricalForecastPerformance";

export default function ForecastIntelligencePage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-8">
      <BreadcrumbNavigation />

      <DashboardHeader />

      {/* PAGE HEADER */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Forecast Intelligence
        </h1>

        <p className="text-slate-800 mt-1">
          Forecasting insights for energy delivery,
          consumption, demand, revenue growth,
          confidence and forecast variance.
        </p>
      </div>

      {/* FUTURE FORECASTS */}
      <section className="space-y-6">
        <div className="border-b border-slate-300 pb-3">
          <h2 className="text-2xl font-bold text-slate-900">
            Future Forecasts (1–5 Years)
          </h2>

          <p className="text-sm text-slate-600 mt-1">
            Annual ML forecasting for energy delivery,
            consumption and revenue. Forecast periods
            are selected using the generation controls.
          </p>
        </div>

        <ForecastGenerationControls />

        <ForecastKPICards />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EnergyDeliveredForecastChart />
          <EnergyConsumptionForecastChart />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RevenueForecastChart />
          <DemandForecastChart />
        </div>

        <ForecastIntelligenceBriefing />
      </section>

      {/* HISTORICAL FORECAST PERFORMANCE */}
      <HistoricalForecastPerformance>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EnergyDeliveredVsActualChart />
          <EnergyConsumptionVsActualChart />
        </div>

        <ForecastVarianceChart />
      </HistoricalForecastPerformance>
    </main>
  );
}