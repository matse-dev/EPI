export default function CustomerGrowthPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Customer Growth
      </h2>

      <div className="space-y-3">
        <div className="flex justify-between">
          <span>Residential</span>
          <span className="font-semibold text-green-600">
            +4.2%
          </span>
        </div>

        <div className="flex justify-between">
          <span>Commercial</span>
          <span className="font-semibold text-blue-600">
            +2.8%
          </span>
        </div>

        <div className="flex justify-between">
          <span>Industrial</span>
          <span className="font-semibold text-amber-600">
            +1.7%
          </span>
        </div>

        <div className="flex justify-between">
          <span>Government</span>
          <span className="font-semibold text-indigo-600">
            +2.1%
          </span>
        </div>
      </div>
    </div>
  );
}