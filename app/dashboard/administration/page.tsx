import UserManagement from "./components/Security/UserManagement";
import RoleManagement from "./components/Security/RoleManagement";
import AccessControl from "./components/Security/AccessControl";
import AuditLog from "./components/Security/AuditLog";

import ClientOnboardingDashboard from "./components/Client Management/ClientOnboardingDashboard";
import ClientProfilePanel from "./components/Client Management/ClientProfilePanel";
import OnboardingChecklist from "./components/Client Management/OnboardingChecklist";

import DataSourceRegistry from "./components/Data Governance/DataSourceRegistry";
import DataQualityMonitor from "./components/Data Governance/DataQualityMonitor";
import DataValidationPanel from "./components/Data Governance/DataValidationPanel";
import FieldMappingPanel from "./components/Data Governance/FieldMappingPanel";

import IntegrationCatalogue from "./components/Platform & Integration/IntegrationCatalogue";
import DataLineagePanel from "./components/Platform & Integration/DataLineagePanel";
import DataRefreshMonitor from "./components/Platform & Integration/DataRefreshMonitor";
import SystemHealthPanel from "./components/Platform & Integration/SystemHealthPanel";

import HierarchyConfigurationPanel from "./components/Configuration/HierarchyConfigurationPanel";
import CustomerConfigurationPanel from "./components/Configuration/CustomerConfigurationPanel";
import TariffConfigurationPanel from "./components/Configuration/TariffConfigurationPanel";
import ExternalFactorsConfigurationPanel from "./components/Configuration/ExternalFactorsConfigurationPanel";

import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

export default function AdministrationPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />

      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Administration Dashboard
        </h1>

        <p className="text-slate-800 mt-1">
          Client onboarding, configuration,
          governance, integrations, security
          and platform administration.
        </p>
      </div>

      {/* Client Management */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-blue-700 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Client Management
          </h2>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ClientOnboardingDashboard />
            <ClientProfilePanel />
            <OnboardingChecklist />
          </div>
        </div>
      </section>

      {/* Configuration */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-indigo-700 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Configuration
          </h2>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <HierarchyConfigurationPanel />
            <CustomerConfigurationPanel />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TariffConfigurationPanel />
            <ExternalFactorsConfigurationPanel />
          </div>
        </div>
      </section>

      {/* Data Governance */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-green-700 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Data Governance
          </h2>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <DataSourceRegistry />
            <DataQualityMonitor />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DataValidationPanel />
            <FieldMappingPanel />
          </div>
        </div>
      </section>

      {/* Platform & Integration */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-purple-700 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Platform & Integration
          </h2>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <IntegrationCatalogue />
            <DataLineagePanel />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DataRefreshMonitor />
            <SystemHealthPanel />
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Security & Access Management
          </h2>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <UserManagement />
            <RoleManagement />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AccessControl />
            <AuditLog />
          </div>
        </div>
      </section>
    </main>
  );
}