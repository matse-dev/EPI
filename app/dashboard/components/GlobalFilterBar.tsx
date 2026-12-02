export default function GlobalFilterBar() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

        <select className="border rounded-lg p-2">
          <option>All Clusters</option>
        </select>

        <select className="border rounded-lg p-2">
          <option>All Regions</option>
        </select>

        <select className="border rounded-lg p-2">
          <option>All Zones</option>
        </select>

        <select className="border rounded-lg p-2">
          <option>All Substations</option>
        </select>

        <select className="border rounded-lg p-2">
          <option>Last 30 Days</option>
        </select>

      </div>
    </div>
  );
}