import ExecutiveKPICards from "./components/ExecutiveKPICards";
import ExecutiveIntelligenceBriefing from "./components/ExecutiveIntelligenceBriefing";
import ExecutiveSummaryPanel from "./components/ExecutiveSummaryPanel";
import ForecastIntelligencePanel from "./components/ForecastIntelligencePanel";
import GeographicRiskMap from "./components/GeographicRiskMap";
import RevenueContributionByIndustry from "./components/RevenueContributionByIndustry";
import DemandContributionBySegment from "./components/DemandContributionBySegment";
import ExecutiveTrendSummary from "./components/ExecutiveTrendSummary";
import ExecutiveEnergyDeliveredByProvince from "./components/ExecutiveEnergyDeliveredByProvince";

import DashboardHeader from "../components/DashboardHeader";
import BreadcrumbNavigation from "../components/BreadcrumbNavigation";

export default function ExecutiveDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />

      <DashboardHeader />

      {/* Dashboard Header */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Executive Dashboard
        </h1>

        <p className="text-slate-800 mt-1">
          Strategic overview of energy delivery,
          consumption, revenue performance,
          forecasting and executive intelligence.
        </p>
      </div>

      {/* Executive Overview */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Executive Overview
          </h2>
        </div>

        <div className="p-5">
          <ExecutiveKPICards />
        </div>
      </section>

      {/* Executive Intelligence */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-700 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Executive Intelligence
          </h2>
        </div>

        <div className="p-5">

          {/* Energy Delivered by Province */}
          <div className="mb-6">
            <ExecutiveEnergyDeliveredByProvince />
          </div>

          {/* Revenue and Demand */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <RevenueContributionByIndustry />
            <DemandContributionBySegment />
          </div>

          {/* Executive Summary */}
          <div className="grid grid-cols-1 gap-6 mb-6">
            <ExecutiveSummaryPanel />
          </div>

          {/* Forecast and Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <ForecastIntelligencePanel />
            <ExecutiveTrendSummary />
          </div>

          {/* Geographic and Executive Briefing */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GeographicRiskMap />
            <ExecutiveIntelligenceBriefing />
          </div>

        </div>
      </section>
    </main>
  );
}