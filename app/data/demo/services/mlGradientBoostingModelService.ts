import "server-only";

import {
  getMLForecastSplitData,
  MLForecastSplitRecord,
} from "./mlForecastSplitService";

import type {
  MLForecastModelResult,
  MLModelPrediction,
  MLModelMetrics,
  MLFuturePredictionFeatures,
  MLTrainedForecastModel,
} from "./mlForecastModelService";

type EnergyType = "DELIVERY" | "CONSUMPTION";
type FeatureName = keyof MLFuturePredictionFeatures;

const FEATURES: FeatureName[] = [
  "Lag1DayKWh",
  "Lag7DaysKWh",
  "Lag30DaysKWh",
  "Rolling7DayAverageKWh",
  "Rolling30DayAverageKWh",
];

const MODEL_NAME = "Gradient Boosting Regression";
const MODEL_VERSION = "1.0.0";

const TREE_COUNT = 100;
const LEARNING_RATE = 0.05;
const MAX_DEPTH = 3;
const MIN_LEAF_SIZE = 5;
const MIN_TRAINING_RECORDS = 20;
const MAX_THRESHOLDS = 12;

interface TrainingRow {
  x: number[];
  y: number;
}

interface TreeNode {
  value: number;
  feature?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
}

interface GradientBoostingModel {
  initialPrediction: number;
  trees: TreeNode[];
  importance: number[];
}

function featureValues(
  record: MLFuturePredictionFeatures
): number[] {
  return FEATURES.map((feature) => {
    const value = record[feature];

    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      throw new Error(
        `Invalid Gradient Boosting feature: ${feature}`
      );
    }

    return value;
  });
}

function prepareRows(
  records: MLForecastSplitRecord[]
): TrainingRow[] {
  return records.map((record) => {
    if (
      !Number.isFinite(record.EnergyKWh) ||
      record.EnergyKWh < 0
    ) {
      throw new Error(
        "Invalid Gradient Boosting training target."
      );
    }

    return {
      x: featureValues(record),
      y: record.EnergyKWh,
    };
  });
}

function mean(values: number[]): number {
  return values.reduce(
    (sum, value) => sum + value,
    0
  ) / values.length;
}

function squaredError(
  values: number[]
): number {
  if (values.length === 0) {
    return 0;
  }

  const average = mean(values);

  return values.reduce(
    (sum, value) =>
      sum + Math.pow(value - average, 2),
    0
  );
}

function buildTree(
  rows: TrainingRow[],
  targets: number[],
  indices: number[],
  depth: number,
  importance: number[]
): TreeNode {
  const currentTargets = indices.map(
    (index) => targets[index]
  );

  const value = mean(currentTargets);

  if (
    depth >= MAX_DEPTH ||
    indices.length < MIN_LEAF_SIZE * 2 ||
    squaredError(currentTargets) < 1e-10
  ) {
    return { value };
  }

  const parentError =
    squaredError(currentTargets);

  let bestFeature = -1;
  let bestThreshold = 0;
  let bestGain = 0;

  let bestLeft: number[] = [];
  let bestRight: number[] = [];

  for (
    let feature = 0;
    feature < FEATURES.length;
    feature++
  ) {
    const values = [
      ...new Set(
        indices.map(
          (index) => rows[index].x[feature]
        )
      ),
    ].sort((a, b) => a - b);

    if (values.length < 2) {
      continue;
    }

    const thresholds: number[] = [];

    const steps = Math.min(
      MAX_THRESHOLDS,
      values.length - 1
    );

    for (let i = 1; i <= steps; i++) {
      const index = Math.min(
        values.length - 2,
        Math.floor(
          (i * (values.length - 1)) /
            (steps + 1)
        )
      );

      thresholds.push(
        (values[index] + values[index + 1]) / 2
      );
    }

    for (
      const threshold of new Set(thresholds)
    ) {
      const left: number[] = [];
      const right: number[] = [];

      for (const index of indices) {
        if (
          rows[index].x[feature] <= threshold
        ) {
          left.push(index);
        } else {
          right.push(index);
        }
      }

      if (
        left.length < MIN_LEAF_SIZE ||
        right.length < MIN_LEAF_SIZE
      ) {
        continue;
      }

      const leftError = squaredError(
        left.map((index) => targets[index])
      );

      const rightError = squaredError(
        right.map((index) => targets[index])
      );

      const gain =
        parentError -
        leftError -
        rightError;

      if (gain > bestGain) {
        bestGain = gain;
        bestFeature = feature;
        bestThreshold = threshold;
        bestLeft = left;
        bestRight = right;
      }
    }
  }

  if (bestFeature === -1) {
    return { value };
  }

  importance[bestFeature] += bestGain;

  return {
    value,
    feature: bestFeature,
    threshold: bestThreshold,

    left: buildTree(
      rows,
      targets,
      bestLeft,
      depth + 1,
      importance
    ),

    right: buildTree(
      rows,
      targets,
      bestRight,
      depth + 1,
      importance
    ),
  };
}

function predictTree(
  node: TreeNode,
  features: number[]
): number {
  let current = node;

  while (
    current.feature !== undefined &&
    current.threshold !== undefined &&
    current.left &&
    current.right
  ) {
    current =
      features[current.feature] <=
      current.threshold
        ? current.left
        : current.right;
  }

  return current.value;
}

function trainGradientBoosting(
  records: MLForecastSplitRecord[]
): GradientBoostingModel {
  if (
    records.length < MIN_TRAINING_RECORDS
  ) {
    throw new Error(
      `Insufficient Gradient Boosting training records: ${records.length}.`
    );
  }

  const rows = prepareRows(records);

  const initialPrediction = mean(
    rows.map((row) => row.y)
  );

  const predictions = rows.map(
    () => initialPrediction
  );

  const indices = rows.map(
    (_, index) => index
  );

  const importance = Array<number>(
    FEATURES.length
  ).fill(0);

  const trees: TreeNode[] = [];

  for (
    let iteration = 0;
    iteration < TREE_COUNT;
    iteration++
  ) {
    const residuals = rows.map(
      (row, index) =>
        row.y - predictions[index]
    );

    const tree = buildTree(
      rows,
      residuals,
      indices,
      0,
      importance
    );

    trees.push(tree);

    for (
      let index = 0;
      index < rows.length;
      index++
    ) {
      predictions[index] +=
        LEARNING_RATE *
        predictTree(
          tree,
          rows[index].x
        );
    }
  }

  return {
    initialPrediction,
    trees,
    importance,
  };
}

function predictGradientBoosting(
  model: GradientBoostingModel,
  features: MLFuturePredictionFeatures
): number {
  const values = featureValues(features);

  let prediction =
    model.initialPrediction;

  for (const tree of model.trees) {
    prediction +=
      LEARNING_RATE *
      predictTree(tree, values);
  }

  if (!Number.isFinite(prediction)) {
    throw new Error(
      "Gradient Boosting produced an invalid prediction."
    );
  }

  return Math.max(0, prediction);
}

function createPredictions(
  model: GradientBoostingModel,
  records: MLForecastSplitRecord[]
): MLModelPrediction[] {
  return records.map((record) => {
    const predicted =
      predictGradientBoosting(
        model,
        record
      );

    return {
      Date: record.Date,
      Province: record.Province,
      Town: record.Town,

      EnergyType: record.EnergyType,
      Split: record.Split,

      ActualKWh: record.EnergyKWh,
      PredictedKWh: predicted,

      AbsoluteErrorKWh: Math.abs(
        record.EnergyKWh - predicted
      ),
    };
  });
}

function calculateMetrics(
  predictions: MLModelPrediction[]
): MLModelMetrics {
  const count = predictions.length;

  if (count === 0) {
    return {
      MAE: 0,
      RMSE: 0,
      WAPE: null,
      R2: null,
      Records: 0,
    };
  }

  const meanActual =
    predictions.reduce(
      (sum, row) =>
        sum + row.ActualKWh,
      0
    ) / count;

  let absoluteError = 0;
  let squaredErrorTotal = 0;
  let totalActual = 0;
  let totalVariance = 0;

  for (const row of predictions) {
    const error =
      row.ActualKWh -
      row.PredictedKWh;

    absoluteError += Math.abs(error);
    squaredErrorTotal += error * error;
    totalActual += Math.abs(
      row.ActualKWh
    );

    totalVariance += Math.pow(
      row.ActualKWh - meanActual,
      2
    );
  }

  return {
    MAE: absoluteError / count,

    RMSE: Math.sqrt(
      squaredErrorTotal / count
    ),

    WAPE:
      totalActual > 0
        ? (absoluteError / totalActual) * 100
        : null,

    R2:
      totalVariance > 0
        ? 1 -
          squaredErrorTotal /
            totalVariance
        : null,

    Records: count,
  };
}

function featureImportance(
  model: GradientBoostingModel
) {
  const total =
    model.importance.reduce(
      (sum, value) => sum + value,
      0
    );

  return FEATURES.map(
    (feature, index) => ({
      Feature: feature,

      Importance:
        total > 0
          ? (model.importance[index] /
              total) *
            100
          : 0,
    })
  ).sort(
    (a, b) =>
      b.Importance - a.Importance
  );
}

function trainEnergyGradientBoosting(
  records: MLForecastSplitRecord[],
  energyType: EnergyType
): MLForecastModelResult {
  const filtered = records.filter(
    (record) =>
      record.EnergyType === energyType
  );

  const training = filtered.filter(
    (record) =>
      record.Split === "TRAIN"
  );

  const validation = filtered.filter(
    (record) =>
      record.Split === "VALIDATION"
  );

  const testing = filtered.filter(
    (record) =>
      record.Split === "TEST"
  );

  if (
    training.length <
      MIN_TRAINING_RECORDS ||
    validation.length === 0 ||
    testing.length === 0
  ) {
    throw new Error(
      `Missing Gradient Boosting training, validation or testing data for ${energyType}.`
    );
  }

  const model = trainGradientBoosting(
    training
  );

  const validationPredictions =
    createPredictions(
      model,
      validation
    );

  const testingPredictions =
    createPredictions(
      model,
      testing
    );

  return {
    EnergyType: energyType,

    ModelName: MODEL_NAME,
    ModelVersion: MODEL_VERSION,

    Features: [...FEATURES],

    TrainingRecords: training.length,
    ValidationRecords: validation.length,
    TestingRecords: testing.length,

    ValidationMetrics:
      calculateMetrics(
        validationPredictions
      ),

    TestingMetrics:
      calculateMetrics(
        testingPredictions
      ),

    FeatureImportance:
      featureImportance(model),

    Predictions: [
      ...validationPredictions,
      ...testingPredictions,
    ],

    Trained: true,
  };
}

// Evaluate Gradient Boosting independently.
export async function trainMLGradientBoostingModels():
  Promise<MLForecastModelResult[]> {
  const split =
    await getMLForecastSplitData();

  if (
    !split ||
    !Array.isArray(split.Records)
  ) {
    throw new Error(
      "Invalid ML forecast split data."
    );
  }

  return [
    trainEnergyGradientBoosting(
      split.Records,
      "DELIVERY"
    ),

    trainEnergyGradientBoosting(
      split.Records,
      "CONSUMPTION"
    ),
  ];
}

// Train Gradient Boosting for future predictions.
// Ridge remains the active forecasting model.
export async function getMLTrainedGradientBoostingModels(
  cutoffDate?: string
): Promise<MLTrainedForecastModel[]> {
  const split =
    await getMLForecastSplitData();

  if (
    !split ||
    !Array.isArray(split.Records)
  ) {
    throw new Error(
      "Invalid ML forecast split data."
    );
  }

  const energyTypes: EnergyType[] = [
    "DELIVERY",
    "CONSUMPTION",
  ];

  return energyTypes.map(
    (energyType) => {
      const records =
        split.Records.filter(
          (record) =>
            record.EnergyType ===
              energyType &&
            record.TrainingEligible &&
            (!cutoffDate ||
              record.Date < cutoffDate)
        );

      const model =
        trainGradientBoosting(
          records
        );

      return {
        EnergyType: energyType,

        ModelName: MODEL_NAME,
        ModelVersion: MODEL_VERSION,

        TrainingRecords:
          records.length,

        Features: [...FEATURES],

        Predict: (
          features: MLFuturePredictionFeatures
        ) =>
          predictGradientBoosting(
            model,
            features
          ),
      };
    }
  );
}