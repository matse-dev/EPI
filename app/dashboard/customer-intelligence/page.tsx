import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

import CustomerKPICards from "./components/CustomerKPICards";
import CustomerSegmentDistribution from "./components/CustomerSegmentDistribution";
import IndustryDistribution from "./components/IndustryDistribution";
import TariffIntelligence from "./components/TariffIntelligence";
import AccountStatusIntelligence from "./components/AccountStatusIntelligence";
import CustomerIntelligenceBriefing from "./components/CustomerIntelligenceBriefing";

import ConsumptionQualityClient from "./components/ConsumptionQualityClient";

import { getConsumptionQuality } from "@/app/data/demo/services/consumptionQualityService";

export default async function CustomerIntelligencePage() {
  const consumptionQuality = await getConsumptionQuality();

  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />

      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Customer Intelligence
        </h1>

        <p className="text-slate-800 mt-1">
          Insights into customer segmentation,
          industry distribution, tariff structures,
          account status and customer-related revenue drivers.
        </p>
      </div>

      <CustomerKPICards />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CustomerSegmentDistribution />
        <IndustryDistribution />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TariffIntelligence />
        <AccountStatusIntelligence />
      </div>

      {/* CONSUMPTION DATA QUALITY */}
      <ConsumptionQualityClient quality={consumptionQuality} />

      <CustomerIntelligenceBriefing />
    </main>
  );
}