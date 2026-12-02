export default function DashboardHeader() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

        <select className="border border-slate-300 rounded-lg p-2">
          <option>All Clusters</option>
          <option>Gauteng</option>
          <option>KZN</option>
          <option>Western Cape</option>
          <option>Eastern Cape</option>
        </select>

        <select className="border border-slate-300 rounded-lg p-2">
          <option>All Regions</option>
        </select>

        <select className="border border-slate-300 rounded-lg p-2">
          <option>All Zones</option>
        </select>

        <select className="border border-slate-300 rounded-lg p-2">
          <option>All Substations</option>
        </select>

        <select className="border border-slate-300 rounded-lg p-2">
          <option>Last 30 Days</option>
          <option>Last 90 Days</option>
          <option>YTD</option>
        </select>

      </div>
    </div>
  );
}