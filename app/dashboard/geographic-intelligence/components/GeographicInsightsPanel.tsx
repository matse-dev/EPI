import { getGeographicSummary } from "@/app/data/demo/services/geographicService";

export default async function GeographicInsightsPanel() {
  const geo = await getGeographicSummary();

  const insights = [
    {
      title: "Geographic Footprint",
      insight: `${geo.provinces} provinces and ${geo.towns} towns are represented in the network footprint.`,
    },
    {
      title: "Network Coverage",
      insight: `${geo.substations} substations and ${geo.feeders} feeders are currently mapped in the hierarchy.`,
    },
    {
      title: "Meter Visibility",
      insight: `${geo.mappedMeters.toLocaleString()} customer meters have geographic references available.`,
    },
    {
      title: "Operational Coverage",
      insight: "Network visibility is available down to feeder and transformer level across the configured hierarchy.",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          AI Geographic Intelligence
        </h2>
      </div>

      <div className="space-y-4">
        {insights.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-blue-500 bg-slate-50 p-4 rounded-r-lg"
          >
            <h3 className="font-semibold text-slate-900">
              {item.title}
            </h3>

            <p className="text-slate-700 mt-1">
              {item.insight}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}