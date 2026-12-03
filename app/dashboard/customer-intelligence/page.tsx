import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

import CustomerKPICards from "./components/CustomerKPICards";
import CustomerIntelligenceBriefing from "./components/CustomerIntelligenceBriefing";

export default function CustomerIntelligencePage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />

      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Customer Intelligence
        </h1>

        <p className="text-slate-800 mt-1">
          Insights into customer growth,
          consumption patterns, revenue contribution
          and customer-related risk.
        </p>
      </div>

      <CustomerKPICards />

      <CustomerIntelligenceBriefing />
    </main>
  );
}