export default function BusinessImpactPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-6">
        Business Impact
      </h2>

      <div className="space-y-5">

        <div className="flex justify-between items-center border-b pb-3">
          <span className="font-medium text-slate-700">
            Revenue at Risk
          </span>
          <span className="font-bold text-red-600 text-xl">
            R14.6M
          </span>
        </div>

        <div className="flex justify-between items-center border-b pb-3">
          <span className="font-medium text-slate-700">
            Recovery Opportunities
          </span>
          <span className="font-bold text-green-600 text-xl">
            R9.2M
          </span>
        </div>

        <div className="flex justify-between items-center border-b pb-3">
          <span className="font-medium text-slate-700">
            Asset Exposure
          </span>
          <span className="font-bold text-amber-600 text-xl">
            R4.3M
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="font-medium text-slate-700">
            Loss Reduction Potential
          </span>
          <span className="font-bold text-blue-600 text-xl">
            1.8%
          </span>
        </div>

      </div>
    </div>
  );
}
