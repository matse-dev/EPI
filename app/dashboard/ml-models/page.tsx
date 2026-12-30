import BreadcrumbNavigation from "../components/BreadcrumbNavigation";

import ModelCatalogue from "./components/ModelCatalogue";
import ModelPerformanceComparison from "./components/ModelPerformanceComparison";
import ModelBacktestingResults from "./components/ModelBacktestingResults";
import ModelMetricDefinitions from "./components/ModelMetricDefinitions";

export default function MLModelsPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          ML Models
        </h1>

        <p className="text-slate-800 mt-1">
          Machine learning model catalogue, performance
          monitoring and forecasting intelligence.
        </p>
      </div>

      <ModelCatalogue />

      <ModelPerformanceComparison />

      <ModelBacktestingResults />

      <ModelMetricDefinitions />
    </main>
  );
}