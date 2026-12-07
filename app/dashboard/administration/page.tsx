import RoleManagement from "./Access Management/RoleManagement";
import AccessControl from "./Access Management/AccessControl";
import AdministrationLandingPage from "./components/AdministrationLandingPage";

import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

export default function AdministrationPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Administration
        </h1>

        <p className="text-slate-700 mt-2">
          Configure data connections, manage integrations,
          maintain data quality and control access to
          intelligence across the platform.
        </p>
      </div>

      <AdministrationLandingPage />

      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Access Management
          </h2>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RoleManagement />
            <AccessControl />
          </div>
        </div>
      </section>
    </main>
  );
}