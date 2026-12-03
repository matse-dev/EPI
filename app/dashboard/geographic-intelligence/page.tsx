import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

import GeographicKPICards from "./components/GeographicKPICards";
import ProvincialConsumptionChart from "./components/ProvincialConsumptionChart";
import RevenueByGeographyChart from "./components/RevenueByGeographyChart";
import DeliveryConsumptionVariance from "./components/DeliveryConsumptionVariance";
import NetworkCoverageFootprint from "./components/NetworkCoverageFootprint";
import GeographicInsightsPanel from "./components/GeographicInsightsPanel";

export default function GeographicIntelligencePage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Geographic Intelligence
        </h1>

        <p className="text-slate-800 mt-2">
          Location-based visibility into energy delivery,
          consumption, revenue performance, customer
          distribution and network coverage.
        </p>
      </div>

      <GeographicKPICards />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProvincialConsumptionChart />
        <RevenueByGeographyChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DeliveryConsumptionVariance />
        <NetworkCoverageFootprint />
      </div>

      <GeographicInsightsPanel />
    </main>
  );
}