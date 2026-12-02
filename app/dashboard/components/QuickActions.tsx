export default function QuickActions() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Quick Actions
      </h2>

      <div className="grid grid-cols-2 gap-3">

        <button className="bg-blue-600 text-white rounded-lg p-3 font-semibold hover:bg-blue-700">
          Generate Report
        </button>

        <button className="bg-green-600 text-white rounded-lg p-3 font-semibold hover:bg-green-700">
          Export Data
        </button>

        <button className="bg-amber-500 text-white rounded-lg p-3 font-semibold hover:bg-amber-600">
          Create Investigation
        </button>

        <button className="bg-red-600 text-white rounded-lg p-3 font-semibold hover:bg-red-700">
          View Alerts
        </button>

      </div>
    </div>
  );
}