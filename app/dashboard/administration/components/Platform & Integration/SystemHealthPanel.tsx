export default function SystemHealthPanel() {
  const systems = [
    {
      name: "Application",
      status: "Healthy",
      colour: "text-green-600",
    },
    {
      name: "Database",
      status: "Healthy",
      colour: "text-green-600",
    },
    {
      name: "API Gateway",
      status: "Healthy",
      colour: "text-green-600",
    },
    {
      name: "Data Pipelines",
      status: "Warning",
      colour: "text-amber-600",
    },
    {
      name: "Storage Usage",
      status: "68%",
      colour: "text-blue-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        System Health
      </h2>

      <div className="space-y-3">
        {systems.map((item) => (
          <div
            key={item.name}
            className="flex justify-between items-center border-b pb-2"
          >
            <span className="font-medium text-slate-700">
              {item.name}
            </span>

            <span className={`font-semibold ${item.colour}`}>
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}