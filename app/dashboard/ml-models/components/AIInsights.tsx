export default function AIInsights() {
  const insights = [
    {
      title: "Revenue Forecast",
      description:
        "Revenue is projected to increase by 4.2% over the next reporting period, driven by growth in commercial demand and stable tariff conditions.",
    },
    {
      title: "Demand Forecast",
      description:
        "Demand growth remains strongest in high-density urban regions, with Gauteng continuing to outperform other service areas.",
    },
    {
      title: "Customer Growth",
      description:
        "Customer growth is expected to remain positive, largely supported by population growth and urbanisation trends.",
    },
    {
      title: "Weather Impact",
      description:
        "Above-normal temperatures are expected to contribute to increased cooling demand during the upcoming forecast cycle.",
    },
    {
      title: "Recommended Action",
      description:
        "Focus revenue optimisation efforts on high-growth customer segments and high-demand geographic regions.",
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-800 px-5 py-3">
        <h2 className="text-white text-lg font-semibold">
          AI Insights
        </h2>
      </div>

      <div className="p-6 space-y-4">
        {insights.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-indigo-500 bg-slate-50 p-4"
          >
            <div className="font-semibold text-slate-900">
              {item.title}
            </div>

            <div className="text-sm text-slate-700 mt-1">
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}