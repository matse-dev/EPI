export default function ExecutiveScorecard() {
  const scorecard = [
    {
      metric: "Energy Loss",
      status: "Below Target",
      colour: "bg-red-500",
    },
    {
      metric: "Revenue Risk",
      status: "High",
      colour: "bg-red-500",
    },
    {
      metric: "Asset Health",
      status: "Moderate",
      colour: "bg-amber-500",
    },
    {
      metric: "Network Reliability",
      status: "Good",
      colour: "bg-green-500",
    },
    {
      metric: "Data Quality",
      status: "Excellent",
      colour: "bg-green-500",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Executive Scorecard
      </h2>

      <div className="space-y-3">
        {scorecard.map((item) => (
          <div
            key={item.metric}
            className="flex justify-between items-center border-b pb-2"
          >
            <span className="font-medium text-slate-700">
              {item.metric}
            </span>

            <div className="flex items-center gap-2">
              <span
                className={`w-3 h-3 rounded-full ${item.colour}`}
              ></span>

              <span className="font-semibold text-slate-900">
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}