import AIInsightCards from "./components/AIInsightCards";
import PredictiveAlerts from "./components/PredictiveAlerts";
import RevenueRecoveryOpportunities from "./components/RevenueRecoveryOpportunities";
import AnomalyDetectionPanel from "./components/AnomalyDetectionPanel";
import RecommendationsPanel from "./components/RecommendationsPanel";
import AnomalyTrendChart from "./components/AnomalyTrendChart";
import RevenueRecoveryTrendChart from "./components/RevenueRecoveryTrendChart";
import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";



export default function AIInsightsPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
<BreadcrumbNavigation />
<DashboardHeader />


      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Statistics & Intelligence Dashboard
        </h1>

        <p className="text-slate-800 mt-1">
          Statistical analysis, anomaly detection, asset risk indicators
          and revenue recovery opportunities.
        </p>
      </div>

      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Intelligence Overview
          </h2>
        </div>

        <div className="p-5">
          <AIInsightCards />
        </div>

      </section>

      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        <div className="bg-slate-700 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Network Intelligence
          </h2>
        </div>

        <div className="p-5">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <PredictiveAlerts />
            <RevenueRecoveryOpportunities />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <AnomalyTrendChart />
            <RevenueRecoveryTrendChart />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnomalyDetectionPanel />
            <RecommendationsPanel />
          </div>

        </div>

      </section>

    </main>
  );
}