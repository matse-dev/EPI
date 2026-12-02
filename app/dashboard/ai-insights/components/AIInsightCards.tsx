import { aiInsightsData } from "../data/aiInsightsData";

export default function AIInsightCards() {
  const kpis = [
    {
      label: "High Risk Assets",
      value: aiInsightsData.highRiskAssets.toString(),
    },
    {
      label: "Predicted Failures",
      value: aiInsightsData.predictedFailures.toString(),
    },
    {
      label: "Detected Anomalies",
      value: aiInsightsData.detectedAnomalies.toString(),
    },
    {
      label: "Revenue Recovery",
      value: aiInsightsData.revenueRecovery,
    },
    {
      label: "AI Confidence",
      value: `${aiInsightsData.aiConfidence}%`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-sm text-slate-600">
            {kpi.label}
          </p>

          <p className="text-3xl font-bold text-slate-900 mt-2">
            {kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}
