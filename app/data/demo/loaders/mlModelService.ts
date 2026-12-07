import { loadMlModels } from "./mlModelsLoader";

export async function getMlModelSummary() {
  const models: any[] = await loadMlModels();

  const activeModels = models.filter(
    (m) => m.Status === "Active"
  ).length;

  const averageAccuracy =
    models.reduce(
      (sum, model) =>
        sum + Number(model.Accuracy || 0),
      0
    ) / models.length;

  const averageConfidence =
    models.reduce(
      (sum, model) =>
        sum + Number(model.ConfidenceScore || 0),
      0
    ) / models.length;

  return {
    modelCount: models.length,
    activeModels,
    averageAccuracy,
    averageConfidence,
    models,
  };
}