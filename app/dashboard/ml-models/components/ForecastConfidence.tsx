const confidenceScores = [
  {
    forecast: "Revenue Forecast",
    confidence: 91,
  },
  {
    forecast: "Consumption Forecast",
    confidence: 89,
  },
  {
    forecast: "Demand Forecast",
    confidence: 93,
  },
  {
    forecast: "Customer Growth Forecast",
    confidence: 84,
  },
];

export default function ForecastConfidence() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-800 px-5 py-3">
        <h2 className="text-white text-lg font-semibold">
          Forecast Confidence
        </h2>
      </div>

      <div className="p-6 space-y-4">
        {confidenceScores.map((item) => (
          <div key={item.forecast}>
            <div className="flex justify-between mb-1">
              <span className="text-slate-700">
                {item.forecast}
              </span>

              <span className="font-semibold text-slate-900">
                {item.confidence}%
              </span>
            </div>

            <div className="w-full bg-slate-200 rounded-full h-3">
              <div
                className="bg-green-600 h-3 rounded-full"
                style={{ width: `${item.confidence}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}