"use client";

export default function ExecutiveSummaryPanel() {
  const summary = [
    {
      title: "Revenue Outlook",
      description:
        "Revenue projections remain positive due to expected demand growth and tariff recovery.",
    },
    {
      title: "Energy Balance",
      description:
        "Current losses remain manageable, although selected hotspots continue to contribute to revenue exposure.",
    },
    {
      title: "Customer Growth",
      description:
        "Growth remains strongest in high-density and economically active regions.",
    },
    {
      title: "Forecast Confidence",
      description:
        "Forecast confidence remains above enterprise targets across demand and revenue models.",
    },
    {
      title: "Recommended Action",
      description:
        "Focus on high-loss locations while supporting growth areas identified through forecasting and customer intelligence.",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Executive Summary
      </h2>

      <div className="space-y-3">
        {summary.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-indigo-500 bg-slate-50 p-3"
          >
            <div className="font-semibold">
              {item.title}
            </div>

            <div className="text-sm text-slate-700">
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}