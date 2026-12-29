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

type FeatureName =
  keyof MLFuturePredictionFeatures;

const FEATURES: FeatureName[] = [
  "Lag1DayKWh",
  "Lag7DaysKWh",
  "Lag30DaysKWh",
  "Rolling7DayAverageKWh",
  "Rolling30DayAverageKWh",
];

const MODEL_NAME = "Random Forest Regression";
const MODEL_VERSION = "1.0.0";

const TREE_COUNT = 50;
const MAX_DEPTH = 8;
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

interface RandomForestModel {
  trees: TreeNode[];
  importance: number[];
}

function createRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state =
      (Math.imul(1664525, state) +
        1013904223) >>> 0;

    return state / 4294967296;
  };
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
        `Invalid Random Forest feature: ${feature}`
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
        "Invalid Random Forest training target."
      );
    }

    return {
      x: featureValues(record),
      y: record.EnergyKWh,
    };
  });
}

function mean(rows: TrainingRow[]): number {
  return (
    rows.reduce(
      (sum, row) => sum + row.y,
      0
    ) / rows.length
  );
}

function squaredError(
  rows: TrainingRow[]
): number {
  if (rows.length === 0) {
    return 0;
  }

  const average = mean(rows);

  return rows.reduce(
    (sum, row) =>
      sum + Math.pow(row.y - average, 2),
    0
  );
}

function sampleFeatures(
  random: () => number
): number[] {
  const indices = FEATURES.map(
    (_, index) => index
  );

  for (
    let i = indices.length - 1;
    i > 0;
    i--
  ) {
    const j = Math.floor(
      random() * (i + 1)
    );

    [indices[i], indices[j]] = [
      indices[j],
      indices[i],
    ];
  }

  return indices.slice(
    0,
    Math.max(
      1,
      Math.floor(Math.sqrt(FEATURES.length))
    )
  );
}

function buildTree(
  rows: TrainingRow[],
  depth: number,
  random: () => number,
  importance: number[]
): TreeNode {
  const value = mean(rows);

  if (
    depth >= MAX_DEPTH ||
    rows.length < MIN_LEAF_SIZE * 2 ||
    squaredError(rows) < 1e-10
  ) {
    return { value };
  }

  const parentError = squaredError(rows);

  let bestFeature = -1;
  let bestThreshold = 0;
  let bestGain = 0;

  let bestLeft: TrainingRow[] = [];
  let bestRight: TrainingRow[] = [];

  const candidateFeatures =
    sampleFeatures(random);

  for (const feature of candidateFeatures) {
    const values = [
      ...new Set(
        rows.map((row) => row.x[feature])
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

    for (const threshold of new Set(thresholds)) {
      const left: TrainingRow[] = [];
      const right: TrainingRow[] = [];

      for (const row of rows) {
        if (row.x[feature] <= threshold) {
          left.push(row);
        } else {
          right.push(row);
        }
      }

      if (
        left.length < MIN_LEAF_SIZE ||
        right.length < MIN_LEAF_SIZE
      ) {
        continue;
      }

      const gain =
        parentError -
        squaredError(left) -
        squaredError(right);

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
      bestLeft,
      depth + 1,
      random,
      importance
    ),

    right: buildTree(
      bestRight,
      depth + 1,
      random,
      importance
    ),
  };
}

function trainForest(
  records: MLForecastSplitRecord[],
  seed = 42
): RandomForestModel {
  if (records.length < MIN_TRAINING_RECORDS) {
    throw new Error(
      `Insufficient Random Forest training records: ${records.length}.`
    );
  }

  const rows = prepareRows(records);

  const random = createRandom(seed);

  const importance = Array<number>(
    FEATURES.length
  ).fill(0);

  const trees: TreeNode[] = [];

  for (let tree = 0; tree < TREE_COUNT; tree++) {
    const sample: TrainingRow[] = [];

    for (let i = 0; i < rows.length; i++) {
      sample.push(
        rows[Math.floor(random() * rows.length)]
      );
    }

    trees.push(
      buildTree(
        sample,
        0,
        random,
        importance
      )
    );
  }

  return {
    trees,
    importance,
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

function predictForest(
  model: RandomForestModel,
  features: MLFuturePredictionFeatures
): number {
  const values = featureValues(features);

  const total = model.trees.reduce(
    (sum, tree) =>
      sum + predictTree(tree, values),
    0
  );

  const prediction =
    total / model.trees.length;

  if (!Number.isFinite(prediction)) {
    throw new Error(
      "Random Forest produced an invalid prediction."
    );
  }

  return Math.max(0, prediction);
}

function createPredictions(
  model: RandomForestModel,
  records: MLForecastSplitRecord[]
): MLModelPrediction[] {
  return records.map((record) => {
    const predicted = predictForest(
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
      (sum, row) => sum + row.ActualKWh,
      0
    ) / count;

  let absoluteError = 0;
  let squaredErrorTotal = 0;
  let totalActual = 0;
  let totalVariance = 0;

  for (const row of predictions) {
    const error =
      row.ActualKWh - row.PredictedKWh;

    absoluteError += Math.abs(error);
    squaredErrorTotal += error * error;
    totalActual += Math.abs(row.ActualKWh);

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
          squaredErrorTotal / totalVariance
        : null,

    Records: count,
  };
}

function featureImportance(
  model: RandomForestModel
) {
  const total = model.importance.reduce(
    (sum, value) => sum + value,
    0
  );

  return FEATURES.map((feature, index) => ({
    Feature: feature,

    Importance:
      total > 0
        ? (model.importance[index] / total) * 100
        : 0,
  })).sort(
    (a, b) => b.Importance - a.Importance
  );
}

function trainEnergyForest(
  records: MLForecastSplitRecord[],
  energyType: EnergyType
): MLForecastModelResult {
  const filtered = records.filter(
    (record) => record.EnergyType === energyType
  );

  const training = filtered.filter(
    (record) => record.Split === "TRAIN"
  );

  const validation = filtered.filter(
    (record) => record.Split === "VALIDATION"
  );

  const testing = filtered.filter(
    (record) => record.Split === "TEST"
  );

  if (
    training.length < MIN_TRAINING_RECORDS ||
    validation.length === 0 ||
    testing.length === 0
  ) {
    throw new Error(
      `Missing Random Forest training, validation or testing data for ${energyType}.`
    );
  }

  const model = trainForest(
    training,
    energyType === "DELIVERY" ? 42 : 84
  );

  const validationPredictions =
    createPredictions(model, validation);

  const testingPredictions =
    createPredictions(model, testing);

  return {
    EnergyType: energyType,

    ModelName: MODEL_NAME,
    ModelVersion: MODEL_VERSION,

    Features: [...FEATURES],

    TrainingRecords: training.length,
    ValidationRecords: validation.length,
    TestingRecords: testing.length,

    ValidationMetrics:
      calculateMetrics(validationPredictions),

    TestingMetrics:
      calculateMetrics(testingPredictions),

    FeatureImportance:
      featureImportance(model),

    Predictions: [
      ...validationPredictions,
      ...testingPredictions,
    ],

    Trained: true,
  };
}

// Evaluate Random Forest independently of Ridge.
export async function trainMLRandomForestModels():
  Promise<MLForecastModelResult[]> {
  const split = await getMLForecastSplitData();

  if (
    !split ||
    !Array.isArray(split.Records)
  ) {
    throw new Error(
      "Invalid ML forecast split data."
    );
  }

  return [
    trainEnergyForest(
      split.Records,
      "DELIVERY"
    ),

    trainEnergyForest(
      split.Records,
      "CONSUMPTION"
    ),
  ];
}

// Train Random Forest for future predictions.
// Ridge remains the active forecasting model.
export async function getMLTrainedRandomForestModels(
  cutoffDate?: string
): Promise<MLTrainedForecastModel[]> {
  const split = await getMLForecastSplitData();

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

  return energyTypes.map((energyType) => {
    const records = split.Records.filter(
      (record) =>
        record.EnergyType === energyType &&
        record.TrainingEligible &&
        (!cutoffDate ||
          record.Date < cutoffDate)
    );

    const model = trainForest(
      records,
      energyType === "DELIVERY" ? 42 : 84
    );

    return {
      EnergyType: energyType,

      ModelName: MODEL_NAME,
      ModelVersion: MODEL_VERSION,

      TrainingRecords: records.length,
      Features: [...FEATURES],

      Predict: (
        features: MLFuturePredictionFeatures
      ) => predictForest(model, features),
    };
  });
}