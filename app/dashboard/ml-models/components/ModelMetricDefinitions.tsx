interface MetricDefinition {
  Metric: string;
  FullName: string;
  Description: string;
  Interpretation: string;
}

const METRICS: MetricDefinition[] = [
  {
    Metric: "MAE",
    FullName: "Mean Absolute Error",
    Description:
      "Average absolute difference between actual and predicted energy values.",
    Interpretation:
      "Lower is better.",
  },
  {
    Metric: "RMSE",
    FullName: "Root Mean Squared Error",
    Description:
      "Measures prediction errors while giving greater weight to larger mistakes.",
    Interpretation:
      "Lower is better.",
  },
  {
    Metric: "WAPE",
    FullName: "Weighted Absolute Percentage Error",
    Description:
      "Total absolute prediction error divided by total actual energy, expressed as a percentage.",
    Interpretation:
      "Lower is better.",
  },
  {
    Metric: "R²",
    FullName: "Coefficient of Determination",
    Description:
      "Measures how well predictions explain variation in actual energy values.",
    Interpretation:
      "Higher is generally better.",
  },
  {
    Metric: "Training Records",
    FullName: "Training Observations",
    Description:
      "Historical records used to train the machine learning model.",
    Interpretation:
      "More representative data can improve learning.",
  },
  {
    Metric: "Validation Records",
    FullName: "Validation Observations",
    Description:
      "Records used to evaluate model performance during development.",
    Interpretation:
      "Used for model comparison and tuning.",
  },
  {
    Metric: "Testing Records",
    FullName: "Testing Observations",
    Description:
      "Previously unseen records used to evaluate model performance.",
    Interpretation:
      "Used to assess generalisation.",
  },
  {
    Metric: "Test WAPE",
    FullName: "Testing Weighted Absolute Percentage Error",
    Description:
      "Prediction error percentage calculated using the testing dataset.",
    Interpretation:
      "Lower is better.",
  },
  {
    Metric: "Coverage",
    FullName: "Geographic Evaluation Coverage",
    Description:
      "Percentage of available geographic locations successfully evaluated.",
    Interpretation:
      "Higher coverage improves representativeness.",
  },
  {
    Metric: "Backtesting",
    FullName: "Historical Model Backtesting",
    Description:
      "Evaluates models across multiple chronological historical periods.",
    Interpretation:
      "Helps assess performance consistency.",
  },
];

export default function ModelMetricDefinitions() {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="bg-slate-800 px-5 py-3">
        <h2 className="text-lg font-semibold text-white">
          ML Metric Definitions
        </h2>
      </div>

      <div className="p-5">
        <p className="mb-4 text-sm text-slate-700">
          Reference guide explaining the evaluation
          metrics used throughout EPI&apos;s machine
          learning reports.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm text-slate-800">
            <thead className="bg-slate-100 text-slate-900">
              <tr>
                <th className="p-3 text-left">
                  Metric
                </th>

                <th className="p-3 text-left">
                  Full Name
                </th>

                <th className="p-3 text-left">
                  Description
                </th>

                <th className="p-3 text-left">
                  Interpretation
                </th>
              </tr>
            </thead>

            <tbody>
              {METRICS.map((metric) => (
                <tr
                  key={metric.Metric}
                  className="border-t border-slate-200 hover:bg-slate-50"
                >
                  <td className="p-3 font-semibold text-slate-900">
                    {metric.Metric}
                  </td>

                  <td className="p-3 font-medium text-slate-900">
                    {metric.FullName}
                  </td>

                  <td className="p-3">
                    {metric.Description}
                  </td>

                  <td className="p-3 font-medium text-slate-700">
                    {metric.Interpretation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}