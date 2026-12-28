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

export default function ForecastIntelligencePage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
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

      {/* ML FORECAST GENERATION CONTROLS */}
      <ForecastGenerationControls />

      {/* FORECAST KPIs */}
      <ForecastKPICards />

      {/* ENERGY FORECASTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EnergyDeliveredForecastChart />
        <EnergyConsumptionForecastChart />
      </div>

      {/* FORECAST VARIANCE - FULL WIDTH */}
      <ForecastVarianceChart />

      {/* REVENUE FORECAST AND PEAK DEMAND */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueForecastChart />
        <DemandForecastChart />
      </div>

      {/* FORECAST VS ACTUAL */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Forecast vs Actual Performance
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EnergyDeliveredVsActualChart />
          <EnergyConsumptionVsActualChart />
        </div>
      </section>

      {/* FORECAST INTELLIGENCE BRIEFING */}
      <ForecastIntelligenceBriefing />
    </main>
  );
}