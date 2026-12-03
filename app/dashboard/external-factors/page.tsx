import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

import ExternalFactorKPICards from "./components/ExternalFactorKPICards";
import ExternalFactorsBriefing from "./components/ExternalFactorsBriefing";

export default function ExternalFactorsPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />

      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          External Factors Intelligence
        </h1>

        <p className="text-slate-800 mt-1">
          External drivers influencing energy demand,
          consumption, revenue and forecasting outcomes.
        </p>
      </div>

      <ExternalFactorKPICards />

      <ExternalFactorsBriefing />
    </main>
  );
}