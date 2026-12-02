export default function FieldMappingPanel() {
  const mappings = [
    {
      source: "Meter_ID",
      target: "MeterNumber",
    },
    {
      source: "Feeder_No",
      target: "FeederCode",
    },
    {
      source: "ZoneName",
      target: "Zone",
    },
    {
      source: "Substation_ID",
      target: "SubstationCode",
    },
    {
      source: "Customer_No",
      target: "CustomerNumber",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Field Mapping
      </h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left pb-2">Client Field</th>
            <th className="text-center pb-2"></th>
            <th className="text-left pb-2">EPI Standard</th>
          </tr>
        </thead>

        <tbody>
          {mappings.map((mapping) => (
            <tr key={mapping.source} className="border-b">
              <td className="py-3 font-medium">
                {mapping.source}
              </td>

              <td className="text-center">
                →
              </td>

              <td className="font-semibold text-blue-600">
                {mapping.target}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
