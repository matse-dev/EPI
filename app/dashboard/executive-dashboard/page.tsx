import ExecutiveKPICards from "./components/ExecutiveKPICards";
import StrategicAlerts from "./components/StrategicAlerts";
import RevenueRiskChart from "./components/RevenueRiskChart";
import AssetHealthChart from "./components/AssetHealthChart";
import TopInsightsPanel from "./components/TopInsightsPanel";
import NetworkHealthIndex from "./components/NetworkHealthIndex";
import GeographicRiskMap from "./components/GeographicRiskMap";
import DashboardHeader from "../components/DashboardHeader";
import BreadcrumbNavigation from "../components/BreadcrumbNavigation";





export default function ExecutiveDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
    <BreadcrumbNavigation />
<DashboardHeader />

<DashboardHeader />
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Executive Dashboard
        </h1>

        <p className="text-slate-800 mt-1">
          Strategic overview of energy performance, asset health,
          revenue risk and intelligence insights.
        </p>
      </div>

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

      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-700 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Strategic Intelligence
          </h2>
        </div>

        <div className="p-5">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <StrategicAlerts />
            <RevenueRiskChart />
          </div>
        
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
  <AssetHealthChart />
  <NetworkHealthIndex />
</div>

<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  <GeographicRiskMap />
  <TopInsightsPanel />
</div>

        </div>
      </section>

    </main>
  );
}