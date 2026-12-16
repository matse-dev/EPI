import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

import RevenueKPICards from "./components/RevenueKPICards";
import RevenueByProvinceContainer from "./components/RevenueByProvinceContainer";
import CollectionRateContainer from "./components/CollectionRateContainer";
import OutstandingDebtContainer from "./components/OutstandingDebtContainer";
import RevenueByTariffContainer from "./components/RevenueByTariffContainer";
import RevenueByPaymentStatusContainer from "./components/RevenueByPaymentStatusContainer";
import RevenueByInvoiceStatusContainer from "./components/RevenueByInvoiceStatusContainer";
import TopRevenueCustomersChart from "./components/TopRevenueCustomersChart";
import RevenueByTownChart from "./components/RevenueByTownChart";
import RevenueByTransformerChart from "./components/RevenueByTransformerChart";

import {
  getTopRevenueCustomersData,
  getRevenueByTownData,
  getRevenueByTransformerData,
} from "@/app/data/demo/services/revenueService";

export default async function RevenueIntelligencePage() {
  const topRevenueCustomers =
    await getTopRevenueCustomersData();

  const revenueByTown =
    await getRevenueByTownData();

  const revenueByTransformer =
    await getRevenueByTransformerData();

  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Revenue Intelligence
        </h1>

        <p className="text-slate-800 mt-2">
          Revenue performance, collections, debt exposure,
          losses and recovery insights.
        </p>
      </div>

      <RevenueKPICards />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RevenueByProvinceContainer />
        <CollectionRateContainer />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <OutstandingDebtContainer />
        <RevenueByTariffContainer />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RevenueByPaymentStatusContainer />
        <RevenueByInvoiceStatusContainer />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <TopRevenueCustomersChart
          data={topRevenueCustomers}
        />

        <RevenueByTownChart
          data={revenueByTown}
        />
      </div>

      <RevenueByTransformerChart
        data={revenueByTransformer}
      />
    </main>
  );
}