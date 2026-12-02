export default function DataSourceRegistry() {
  const sources = [
    {
      name: "AMI Metering",
      type: "Metering",
      status: "Connected",
      records: "2.4M",
    },
    {
      name: "SAP PM",
      type: "Asset Management",
      status: "Connected",
      records: "185K",
    },
    {
      name: "Billing System",
      type: "Revenue",
      status: "Connected",
      records: "1.1M",
    },
    {
      name: "GIS Network",
      type: "Geospatial",
      status: "Pending",
      records: "-",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Data Source Registry
      </h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left pb-2">Source</th>
            <th className="text-left pb-2">Type</th>
            <th className="text-left pb-2">Status</th>
            <th className="text-right pb-2">Records</th>
          </tr>
        </thead>

        <tbody>
          {sources.map((source) => (
            <tr key={source.name} className="border-b">
              <td className="py-3">{source.name}</td>
              <td>{source.type}</td>
              <td>
                <span
                  className={
                    source.status === "Connected"
                      ? "text-green-600 font-semibold"
                      : "text-amber-600 font-semibold"
                  }
                >
                  {source.status}
                </span>
              </td>
              <td className="text-right font-semibold">
                {source.records}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}