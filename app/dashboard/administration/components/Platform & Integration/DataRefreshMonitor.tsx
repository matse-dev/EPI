export default function DataRefreshMonitor() {
  const refreshes = [
    {
      source: "AMI Metering",
      refresh: "5 mins ago",
      colour: "text-green-600",
    },
    {
      source: "Billing System",
      refresh: "1 hour ago",
      colour: "text-green-600",
    },
    {
      source: "SAP PM",
      refresh: "3 hours ago",
      colour: "text-amber-600",
    },
    {
      source: "GIS Network",
      refresh: "Yesterday",
      colour: "text-red-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Data Refresh Monitor
      </h2>

      <div className="space-y-3">
        {refreshes.map((item) => (
          <div
            key={item.source}
            className="flex justify-between items-center border-b pb-2"
          >
            <span className="font-medium text-slate-700">
              {item.source}
            </span>

            <span className={`font-semibold ${item.colour}`}>
              {item.refresh}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}