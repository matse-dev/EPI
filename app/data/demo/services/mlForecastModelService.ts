import "server-only";

import {
  getMLForecastSplitData,
  MLForecastSplitRecord,
  MLForecastSplitType,
} from "./mlForecastSplitService";

type EnergyType = "DELIVERY" | "CONSUMPTION";

type FeatureName =
  | "Lag1DayKWh"
  | "Lag7DaysKWh"
  | "Lag30DaysKWh"
  | "Rolling7DayAverageKWh"
  | "Rolling30DayAverageKWh";

const FEATURES: FeatureName[] = [
  "Lag1DayKWh",
  "Lag7DaysKWh",
  "Lag30DaysKWh",
  "Rolling7DayAverageKWh",
  "Rolling30DayAverageKWh",
];

const MODEL_NAME = "Ridge Linear Regression";
const MODEL_VERSION = "1.0.0";
const MIN_TRAINING_RECORDS = 20;
const RIDGE_LAMBDA = 0.001;

export interface MLModelMetrics {
  MAE: number;
  RMSE: number;
  WAPE: number | null;
  R2: number | null;
  Records: number;
}

export interface MLModelPrediction {
  Date: string;
  Province: string;
  Town: string;
  EnergyType: EnergyType;
  Split: MLForecastSplitType;
  ActualKWh: number;
  PredictedKWh: number;
  AbsoluteErrorKWh: number;
}

export interface MLForecastModelResult {
  EnergyType: EnergyType;
  ModelName: string;
  ModelVersion: string;

  Features: FeatureName[];

  TrainingRecords: number;
  ValidationRecords: number;
  TestingRecords: number;

  ValidationMetrics: MLModelMetrics;
  TestingMetrics: MLModelMetrics;

  FeatureImportance: {
    Feature: FeatureName;
    Importance: number;
  }[];

  Predictions: MLModelPrediction[];

  Trained: boolean;
}

interface LinearModel {
  intercept: number;
  coefficients: number[];
  means: number[];
  scales: number[];
}

// Public input for future forecasting.
// Actual energy and split are not required.
export interface MLFuturePredictionFeatures {
  Lag1DayKWh: number | null;
  Lag7DaysKWh: number | null;
  Lag30DaysKWh: number | null;
  Rolling7DayAverageKWh: number | null;
  Rolling30DayAverageKWh: number | null;
}

export interface MLTrainedForecastModel {
  EnergyType: EnergyType;
  ModelName: string;
  ModelVersion: string;
  TrainingRecords: number;
  Features: FeatureName[];

  Predict: (
    features: MLFuturePredictionFeatures
  ) => number;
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
        `Invalid ML forecast feature: ${feature}`
      );
    }

    return value;
  });
}

function validateRecord(
  record: MLForecastSplitRecord
): void {
  if (
    !record.Date ||
    !record.Province ||
    !record.Town
  ) {
    throw new Error(
      "ML forecast record contains missing geography or date."
    );
  }

  if (
    !Number.isFinite(record.EnergyKWh) ||
    record.EnergyKWh < 0
  ) {
    throw new Error(
      `Invalid EnergyKWh for ${record.EnergyType} ` +
        `${record.Province}/${record.Town} ` +
        `${record.Date}`
    );
  }

  featureValues(record);
}

function solveLinearSystem(
  matrix: number[][],
  vector: number[]
): number[] {
  const size = vector.length;

  const augmented = matrix.map(
    (row, index) => [...row, vector[index]]
  );

  for (let column = 0; column < size; column++) {
    let pivot = column;

    for (
      let row = column + 1;
      row < size;
      row++
    ) {
      if (
        Math.abs(augmented[row][column]) >
        Math.abs(augmented[pivot][column])
      ) {
        pivot = row;
      }
    }

    if (
      Math.abs(augmented[pivot][column]) < 1e-12
    ) {
      throw new Error(
        "ML forecast model matrix is singular."
      );
    }

    [augmented[column], augmented[pivot]] = [
      augmented[pivot],
      augmented[column],
    ];

    const divisor =
      augmented[column][column];

    for (
      let j = column;
      j <= size;
      j++
    ) {
      augmented[column][j] /= divisor;
    }

    for (
      let row = 0;
      row < size;
      row++
    ) {
      if (row === column) {
        continue;
      }

      const factor =
        augmented[row][column];

      for (
        let j = column;
        j <= size;
        j++
      ) {
        augmented[row][j] -=
          factor * augmented[column][j];
      }
    }
  }

  return augmented.map(
    (row) => row[size]
  );
}

function trainLinearModel(
  records: MLForecastSplitRecord[]
): LinearModel {
  if (
    records.length < MIN_TRAINING_RECORDS
  ) {
    throw new Error(
      `Insufficient ML training records. ` +
        `Required: ${MIN_TRAINING_RECORDS}, ` +
        `available: ${records.length}.`
    );
  }

  records.forEach(validateRecord);

  const featureCount = FEATURES.length;

  const rows = records.map(featureValues);

  const means = Array<number>(
    featureCount
  ).fill(0);

  const scales = Array<number>(
    featureCount
  ).fill(1);

  for (
    let j = 0;
    j < featureCount;
    j++
  ) {
    means[j] =
      rows.reduce(
        (sum, row) => sum + row[j],
        0
      ) / rows.length;

    const variance =
      rows.reduce(
        (sum, row) =>
          sum +
          Math.pow(
            row[j] - means[j],
            2
          ),
        0
      ) / rows.length;

    scales[j] =
      Math.sqrt(variance) || 1;
  }

  const dimension =
    featureCount + 1;

  const matrix = Array.from(
    { length: dimension },
    () =>
      Array<number>(dimension).fill(0)
  );

  const vector = Array<number>(
    dimension
  ).fill(0);

  for (
    let i = 0;
    i < records.length;
    i++
  ) {
    const x = [
      1,
      ...rows[i].map(
        (value, j) =>
          (value - means[j]) /
          scales[j]
      ),
    ];

    const y =
      records[i].EnergyKWh;

    for (
      let j = 0;
      j < dimension;
      j++
    ) {
      vector[j] += x[j] * y;

      for (
        let k = 0;
        k < dimension;
        k++
      ) {
        matrix[j][k] +=
          x[j] * x[k];
      }
    }
  }

  // Ridge regularisation.
  // The intercept is not penalised.
  for (
    let j = 1;
    j < dimension;
    j++
  ) {
    matrix[j][j] += RIDGE_LAMBDA;
  }

  const coefficients =
    solveLinearSystem(
      matrix,
      vector
    );

  return {
    intercept: coefficients[0],
    coefficients:
      coefficients.slice(1),
    means,
    scales,
  };
}

function predict(
  model: LinearModel,
  record: MLFuturePredictionFeatures
): number {
  const values =
    featureValues(record);

  let result = model.intercept;

  for (
    let j = 0;
    j < values.length;
    j++
  ) {
    const standardised =
      (values[j] - model.means[j]) /
      model.scales[j];

    result +=
      model.coefficients[j] *
      standardised;
  }

  if (!Number.isFinite(result)) {
    throw new Error(
      "ML forecast model produced an invalid prediction."
    );
  }

  return Math.max(0, result);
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

  let absoluteError = 0;
  let squaredError = 0;
  let totalActual = 0;
  let totalVariance = 0;

  const meanActual =
    predictions.reduce(
      (sum, row) =>
        sum + row.ActualKWh,
      0
    ) / count;

  for (const row of predictions) {
    const error =
      row.ActualKWh -
      row.PredictedKWh;

    absoluteError +=
      Math.abs(error);

    squaredError +=
      error * error;

    totalActual +=
      Math.abs(row.ActualKWh);

    totalVariance +=
      Math.pow(
        row.ActualKWh - meanActual,
        2
      );
  }

  return {
    MAE:
      absoluteError / count,

    RMSE:
      Math.sqrt(
        squaredError / count
      ),

    WAPE:
      totalActual > 0
        ? (absoluteError /
            totalActual) *
          100
        : null,

    R2:
      totalVariance > 0
        ? 1 -
          squaredError /
            totalVariance
        : null,

    Records: count,
  };
}

function createPredictions(
  model: LinearModel,
  records: MLForecastSplitRecord[]
): MLModelPrediction[] {
  return records.map((record) => {
    validateRecord(record);

    const predicted =
      predict(model, record);

    return {
      Date: record.Date,
      Province: record.Province,
      Town: record.Town,

      EnergyType:
        record.EnergyType,

      Split: record.Split,

      ActualKWh:
        record.EnergyKWh,

      PredictedKWh:
        predicted,

      AbsoluteErrorKWh:
        Math.abs(
          record.EnergyKWh -
            predicted
        ),
    };
  });
}

function calculateFeatureImportance(
  model: LinearModel
): {
  Feature: FeatureName;
  Importance: number;
}[] {
  const importanceValues =
    model.coefficients.map(
      (coefficient) =>
        Math.abs(coefficient)
    );

  const importanceTotal =
    importanceValues.reduce(
      (sum, value) =>
        sum + value,
      0
    );

  return FEATURES.map(
    (feature, index) => ({
      Feature: feature,

      Importance:
        importanceTotal > 0
          ? (importanceValues[index] /
              importanceTotal) *
            100
          : 0,
    })
  ).sort(
    (a, b) =>
      b.Importance -
      a.Importance
  );
}

function getEnergyPartitions(
  records: MLForecastSplitRecord[],
  energyType: EnergyType
) {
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
    training.length === 0 ||
    validation.length === 0 ||
    testing.length === 0
  ) {
    throw new Error(
      `Missing ML forecast partitions ` +
        `for ${energyType}. ` +
        `Training: ${training.length}, ` +
        `Validation: ${validation.length}, ` +
        `Testing: ${testing.length}.`
    );
  }

  return {
    training,
    validation,
    testing,
  };
}

function trainEnergyModel(
  records: MLForecastSplitRecord[],
  energyType: EnergyType
): MLForecastModelResult {
  const {
    training,
    validation,
    testing,
  } = getEnergyPartitions(
    records,
    energyType
  );

  const model =
    trainLinearModel(training);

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

    TrainingRecords:
      training.length,

    ValidationRecords:
      validation.length,

    TestingRecords:
      testing.length,

    ValidationMetrics:
      calculateMetrics(
        validationPredictions
      ),

    TestingMetrics:
      calculateMetrics(
        testingPredictions
      ),

    FeatureImportance:
      calculateFeatureImportance(
        model
      ),

    Predictions: [
      ...validationPredictions,
      ...testingPredictions,
    ],

    Trained: true,
  };
}

// Existing model evaluation functionality.
export async function trainMLForecastModels(): Promise<
  MLForecastModelResult[]
> {
  const split =
    await getMLForecastSplitData();

  if (
    !split ||
    !Array.isArray(split.Records)
  ) {
    throw new Error(
      "ML forecast split service returned invalid data."
    );
  }

  const delivery =
    trainEnergyModel(
      split.Records,
      "DELIVERY"
    );

  const consumption =
    trainEnergyModel(
      split.Records,
      "CONSUMPTION"
    );

  return [
    delivery,
    consumption,
  ];
}

// NEW: Train Ridge Regression models for
// future forecasting using all eligible
// historical records available at the cutoff.
//
// Evaluation metrics remain based on the
// existing chronological train/validation/test
// process above.
export async function getMLTrainedForecastModels(
  cutoffDate?: string
): Promise<MLTrainedForecastModel[]> {
  const split =
    await getMLForecastSplitData();

  if (
    !split ||
    !Array.isArray(split.Records)
  ) {
    throw new Error(
      "ML forecast split service returned invalid data."
    );
  }

  const energyTypes: EnergyType[] = [
    "DELIVERY",
    "CONSUMPTION",
  ];

  return energyTypes.map((energyType) => {
    const trainingRecords =
      split.Records.filter(
        (record) =>
          record.EnergyType === energyType &&
          record.TrainingEligible &&
          (!cutoffDate ||
            record.Date < cutoffDate)
      );

    if (
      trainingRecords.length <
      MIN_TRAINING_RECORDS
    ) {
      throw new Error(
        `Insufficient eligible historical records ` +
          `for ${energyType}.`
      );
    }

    const model =
      trainLinearModel(trainingRecords);

    return {
      EnergyType: energyType,

      ModelName: MODEL_NAME,
      ModelVersion: MODEL_VERSION,

      TrainingRecords:
        trainingRecords.length,

      Features: [...FEATURES],

      Predict: (
        features: MLFuturePredictionFeatures
      ): number => {
        return predict(
          model,
          features
        );
      },
    };
  });
}