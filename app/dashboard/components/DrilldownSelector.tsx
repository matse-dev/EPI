export default function DrilldownSelector() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <h2 className="text-lg font-bold text-slate-900 mb-4">
        Drill-Down Selection
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

        <select className="border border-slate-300 rounded-lg p-2">
          <option>Cluster</option>
          <option>Gauteng</option>
          <option>KZN</option>
          <option>Western Cape</option>
        </select>

        <select className="border border-slate-300 rounded-lg p-2">
          <option>Region</option>
        </select>

        <select className="border border-slate-300 rounded-lg p-2">
          <option>Zone</option>
        </select>

        <select className="border border-slate-300 rounded-lg p-2">
          <option>Substation</option>
        </select>

        <select className="border border-slate-300 rounded-lg p-2">
          <option>Feeder</option>
        </select>

      </div>
    </div>
  );
}