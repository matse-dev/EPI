import BreadcrumbNavigation from "../../../components/BreadcrumbNavigation";
import DashboardHeader from "../../../components/DashboardHeader";

const pipelines = [
  {
    name: "Customer Pipeline",
    status: "Healthy",
    lastRun: "15 mins ago",
  },
  {
    name: "Consumption Pipeline",
    status: "Healthy",
    lastRun: "5 mins ago",
  },
  {
    name: "Revenue Pipeline",
    status: "Healthy",
    lastRun: "10 mins ago",
  },
  {
    name: "External Factors Pipeline",
    status: "Warning",
    lastRun: "2 hours ago",
  },
];

export default function PipelineHealthPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Pipeline Health
        </h1>

        <p className="text-slate-700 mt-2">
          Monitor ingestion pipelines and processing status.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Total Pipelines</div>
          <div className="text-3xl font-bold text-slate-900">12</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Healthy</div>
          <div className="text-3xl font-bold text-green-600">11</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Warnings</div>
          <div className="text-3xl font-bold text-amber-600">1</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Failed</div>
          <div className="text-3xl font-bold text-red-600">0</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Pipeline Status
          </h2>
        </div>

        <table className="w-full">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4 text-left">Pipeline</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Last Run</th>
            </tr>
          </thead>

          <tbody>
            {pipelines.map((pipeline) => (
              <tr
                key={pipeline.name}
                className="border-t border-slate-200"
              >
                <td className="p-4">{pipeline.name}</td>

                <td className="p-4">
                  <span
                    className={`px-2 py-1 rounded ${
                      pipeline.status === "Healthy"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {pipeline.status}
                  </span>
                </td>

                <td className="p-4">{pipeline.lastRun}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}