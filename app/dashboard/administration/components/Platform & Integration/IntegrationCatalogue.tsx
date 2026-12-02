export default function IntegrationCatalogue() {
  const integrations = [
    {
      name: "SAP PM",
      status: "Connected",
      colour: "text-green-600",
    },
    {
      name: "AMI Metering",
      status: "Connected",
      colour: "text-green-600",
    },
    {
      name: "Billing System",
      status: "Connected",
      colour: "text-green-600",
    },
    {
      name: "GIS Network",
      status: "Pending",
      colour: "text-amber-600",
    },
    {
      name: "SCADA",
      status: "Pending",
      colour: "text-amber-600",
    },
    {
      name: "API Gateway",
      status: "Available",
      colour: "text-blue-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Integration Catalogue
      </h2>

      <div className="space-y-3">
        {integrations.map((item) => (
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