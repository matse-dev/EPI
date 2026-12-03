import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

import InvestigationQueue from "./components/InvestigationQueue";
import CasePriorityMatrix from "./components/CasePriorityMatrix";
import CaseLifecycleTracker from "./components/CaseLifecycleTracker";
import RecoveryTracker from "./components/RecoveryTracker";

export default function InvestigationsPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Investigations Dashboard
        </h1>

        <p className="text-slate-800 mt-1">
          Investigation management, case assignment,
          recovery tracking and operational accountability.
        </p>
      </div>

      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Investigation Operations
          </h2>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <InvestigationQueue />
            <CasePriorityMatrix />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CaseLifecycleTracker />
            <RecoveryTracker />
          </div>
        </div>
      </section>
    </main>
  );
}
