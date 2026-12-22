import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

import ForecastKPICards from "./components/ForecastKPICards";
import DemandForecastChart from "./components/DemandForecastChart";
import ForecastVarianceChart from "./components/ForecastVarianceChart";
import ForecastConfidenceChart from "./components/ForecastConfidenceChart";
import ForecastIntelligenceBriefing from "./components/ForecastIntelligenceBriefing";
import EnergyDeliveredForecastChart from "./components/EnergyDeliveredForecastChart";

export default function ForecastIntelligencePage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />

      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Forecast Intelligence
        </h1>

        <p className="text-slate-800 mt-1">
          Forecasting insights for energy delivery,
          demand, consumption, revenue growth,
          confidence and forecast variance.
        </p>
      </div>

      <ForecastKPICards />

      {/* Energy Delivered Forecast */}
      <EnergyDeliveredForecastChart />

      {/* Existing Forecast Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DemandForecastChart />
        <ForecastVarianceChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ForecastConfidenceChart />
        <ForecastIntelligenceBriefing />
      </div>
    </main>
  );
}