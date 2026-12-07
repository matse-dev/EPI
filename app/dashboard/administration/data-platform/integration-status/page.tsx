import BreadcrumbNavigation from "../../../components/BreadcrumbNavigation";
import DashboardHeader from "../../../components/DashboardHeader";

const integrations = [
  {
    source: "Customer Billing System",
    method: "API",
    status: "Connected",
  },
  {
    source: "AMI Platform",
    method: "Database",
    status: "Connected",
  },
  {
    source: "GIS Platform",
    method: "API",
    status: "Connected",
  },
  {
    source: "Weather Service",
    method: "API",
    status: "Warning",
  },
];

export default function IntegrationStatusPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Integration Status
        </h1>

        <p className="text-slate-700 mt-2">
          Monitor connectivity and status of external integrations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Integrations</div>
          <div className="text-3xl font-bold text-slate-900">8</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Connected</div>
          <div className="text-3xl font-bold text-green-600">7</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Warnings</div>
          <div className="text-3xl font-bold text-amber-600">1</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Disconnected</div>
          <div className="text-3xl font-bold text-red-600">0</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Integration Status
          </h2>
        </div>

        <table className="w-full">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4 text-left">Source</th>
              <th className="p-4 text-left">Method</th>
              <th className="p-4 text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            {integrations.map((item) => (
              <tr
                key={item.source}
                className="border-t border-slate-200"
              >
                <td className="p-4">{item.source}</td>
                <td className="p-4">{item.method}</td>

                <td className="p-4">
                  <span
                    className={`px-2 py-1 rounded ${
                      item.status === "Connected"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}