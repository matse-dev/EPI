import BalanceKPICards from "./components/BalanceKPICards";
import SubstationRanking from "./components/SubstationRanking";
import FeederRanking from "./components/FeederRanking";
import LossBreakdownPanel from "./components/LossBreakdownPanel";
import EnergyFlowSankey from "./components/EnergyFlowSankey";
import LossTrendChart from "./components/LossTrendChart";
import LossHotspotsChart from "./components/LossHotspotsChart";
import RevenueImpactPanel from "./components/RevenueImpactPanel";
import EnergyBalanceIntelligenceBriefing from "./components/EnergyBalanceIntelligenceBriefing";

import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

export default function EnergyBalancePage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Energy Balance Dashboard
        </h1>

        <p className="text-slate-800 mt-1">
          Network energy flow, losses and performance monitoring.
        </p>
      </div>

      {/* System Overview */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            System Overview
          </h2>
        </div>

        <div className="p-5">
          <BalanceKPICards />
        </div>
      </section>

      {/* Energy Flow Analysis */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-700 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Energy Flow Analysis
          </h2>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <EnergyFlowSankey />
            <LossTrendChart />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LossHotspotsChart />
            <RevenueImpactPanel />
          </div>
        </div>
      </section>

      {/* Loss & Performance Analysis */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Loss & Performance Analysis
          </h2>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <SubstationRanking />
            <FeederRanking />
            <LossBreakdownPanel />
          </div>

          <div className="grid grid-cols-1 gap-6">
            <EnergyBalanceIntelligenceBriefing />
          </div>
        </div>
      </section>
    </main>
  );
}
