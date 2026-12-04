export default function DemandOutlookPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Demand Outlook
      </h2>

      <div className="space-y-4">
        <div>
          <div className="text-sm text-slate-600">
            Projected Demand Growth
          </div>

          <div className="text-3xl font-bold text-blue-600">
            +4.8%
          </div>
        </div>

        <div>
          <div className="text-sm text-slate-600">
            Forecast Confidence
          </div>

          <div className="text-3xl font-bold text-green-600">
            91%
          </div>
        </div>

        <div>
          <div className="text-sm text-slate-600">
            Demand Outlook
          </div>

          <div className="font-semibold text-slate-900">
            Positive
          </div>
        </div>
      </div>
    </div>
  );
}