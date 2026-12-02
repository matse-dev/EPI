export default function NotificationCentre() {
  const notifications = [
    {
      priority: "High",
      colour: "bg-red-100 border-red-300 text-red-700",
      title: "High Loss Alert",
      description: "Feeder 17 losses exceeded 18%",
    },
    {
      priority: "Medium",
      colour: "bg-amber-100 border-amber-300 text-amber-700",
      title: "Revenue Opportunity",
      description: "Potential recovery value R2.4M",
    },
    {
      priority: "Medium",
      colour: "bg-amber-100 border-amber-300 text-amber-700",
      title: "Asset Health Warning",
      description: "Transformer TX-114 health score below 70%",
    },
    {
      priority: "Low",
      colour: "bg-green-100 border-green-300 text-green-700",
      title: "Data Quality",
      description: "98% completeness achieved",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Notification Centre
      </h2>

      <div className="space-y-3">
        {notifications.map((item, index) => (
          <div
            key={index}
            className={`border rounded-lg p-3 ${item.colour}`}
          >
            <div className="flex justify-between mb-1">
              <span className="font-bold">
                {item.title}
              </span>

              <span className="text-xs font-semibold">
                {item.priority}
              </span>
            </div>

            <div className="text-sm">
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}