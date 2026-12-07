import BreadcrumbNavigation from "../../../components/BreadcrumbNavigation";
import DashboardHeader from "../../../components/DashboardHeader";

const validations = [
  {
    rule: "Customer ID Required",
    category: "Completeness",
    severity: "Critical",
    status: "Active",
  },
  {
    rule: "Valid Date Format",
    category: "Accuracy",
    severity: "High",
    status: "Active",
  },
  {
    rule: "Duplicate Customer Check",
    category: "Uniqueness",
    severity: "Medium",
    status: "Active",
  },
  {
    rule: "Tariff Mapping Validation",
    category: "Consistency",
    severity: "High",
    status: "Active",
  },
  {
    rule: "Hierarchy Mapping Validation",
    category: "Consistency",
    severity: "High",
    status: "Active",
  },
];

export default function ValidationEnginePage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Validation Engine
        </h1>

        <p className="text-slate-700 mt-2">
          Manage data quality and validation rules across the platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Rules</div>
          <div className="text-3xl font-bold text-slate-900">28</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Passed</div>
          <div className="text-3xl font-bold text-green-600">96%</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Warnings</div>
          <div className="text-3xl font-bold text-amber-600">3%</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Failed</div>
          <div className="text-3xl font-bold text-red-600">1%</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Validation Rules
          </h2>
        </div>

        <table className="w-full">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4 text-left">Rule</th>
              <th className="p-4 text-left">Category</th>
              <th className="p-4 text-left">Severity</th>
              <th className="p-4 text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            {validations.map((item, index) => (
              <tr
                key={index}
                className="border-t border-slate-200"
              >
                <td className="p-4">{item.rule}</td>
                <td className="p-4">{item.category}</td>
                <td className="p-4">{item.severity}</td>
                <td className="p-4">
                  <span className="px-2 py-1 rounded bg-green-100 text-green-700">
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