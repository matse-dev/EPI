import AssetKPICards from "./components/AssetKPICards";
import AssetHealthRanking from "./components/AssetHealthRanking";
import CriticalAssetsPanel from "./components/CriticalAssetsPanel";
import AssetTypeDistributionChart from "./components/AssetTypeDistributionChart";
import AssetRiskHeatmap from "./components/AssetRiskHeatmap";
import AssetRiskMatrix from "./components/AssetRiskMatrix";
import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

export default function AssetManagementPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Asset Management Dashboard
        </h1>

        <p className="text-slate-800 mt-1">
          Asset health, risk, criticality and lifecycle management
        </p>
      </div>

      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Asset Overview
          </h2>
        </div>

        <div className="p-5">
          <AssetKPICards />
        </div>
      </section>

      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-700 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Asset Health & Risk
          </h2>
        </div>

        <div className="p-5">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <AssetHealthRanking />
            <CriticalAssetsPanel />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <AssetTypeDistributionChart />
            <AssetRiskHeatmap />
          </div>

          <div className="grid grid-cols-1 gap-6">
            <AssetRiskMatrix />
          </div>

        </div>
      </section>

    </main>
  );
}