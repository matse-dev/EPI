import BreadcrumbNavigation from "../../../components/BreadcrumbNavigation";
import DashboardHeader from "../../../components/DashboardHeader";

const sources = [
  {
    name: "Customer Billing System",
    type: "Billing",
    method: "API",
    frequency: "Daily",
    status: "Active",
  },
  {
    name: "AMI Platform",
    type: "Metering",
    method: "Database",
    frequency: "Hourly",
    status: "Active",
  },
  {
    name: "GIS Platform",
    type: "Geographic",
    method: "API",
    frequency: "Daily",
    status: "Active",
  },
  {
    name: "Weather Service",
    type: "External",
    method: "API",
    frequency: "Daily",
    status: "Active",
  },
];

export default function SourceRegistryPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Source Registry
        </h1>

        <p className="text-slate-700 mt-2">
          Register and manage all source systems used by EPI.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Registered Sources
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="text-left p-4">Source</th>
                <th className="text-left p-4">Type</th>
                <th className="text-left p-4">Method</th>
                <th className="text-left p-4">Frequency</th>
                <th className="text-left p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {sources.map((source) => (
                <tr
                  key={source.name}
                  className="border-t border-slate-200"
                >
                  <td className="p-4">{source.name}</td>
                  <td className="p-4">{source.type}</td>
                  <td className="p-4">{source.method}</td>
                  <td className="p-4">{source.frequency}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded bg-green-100 text-green-700">
                      {source.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}