import BreadcrumbNavigation from "../../../components/BreadcrumbNavigation";
import DashboardHeader from "../../../components/DashboardHeader";

const qualityMetrics = [
  {
    metric: "Completeness",
    score: "98%",
    status: "Excellent",
  },
  {
    metric: "Accuracy",
    score: "96%",
    status: "Good",
  },
  {
    metric: "Consistency",
    score: "95%",
    status: "Good",
  },
  {
    metric: "Uniqueness",
    score: "99%",
    status: "Excellent",
  },
];

export default function DataQualityPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Data Quality
        </h1>

        <p className="text-slate-700 mt-2">
          Monitor data quality across all EPI source systems.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {qualityMetrics.map((item) => (
          <div
            key={item.metric}
            className="bg-white rounded-xl border border-slate-200 p-5"
          >
            <div className="text-sm text-slate-500">
              {item.metric}
            </div>

            <div className="text-3xl font-bold text-slate-900 mt-2">
              {item.score}
            </div>

            <div className="text-sm text-green-600 mt-1">
              {item.status}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Data Quality Summary
          </h2>
        </div>

        <div className="p-6 space-y-4">
          <div className="border-l-4 border-green-500 bg-slate-50 p-4">
            Customer data quality remains above enterprise targets.
          </div>

          <div className="border-l-4 border-blue-500 bg-slate-50 p-4">
            Revenue data completeness exceeds 95%.
          </div>

          <div className="border-l-4 border-amber-500 bg-slate-50 p-4">
            Minor consistency issues detected in hierarchy mappings.
          </div>

          <div className="border-l-4 border-green-500 bg-slate-50 p-4">
            No significant duplicate records detected.
          </div>
        </div>
      </div>
    </main>
  );
}