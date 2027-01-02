import {
  getMLForecastTrainingData,
  type MLForecastTrainingRecord,
} from "./mlForecastTrainingService";

export type MLForecastEnergyType =
  | "DELIVERY"
  | "CONSUMPTION";

export type MLForecastSplitType =
  | "TRAIN"
  | "VALIDATION"
  | "TEST";

export interface MLForecastSplitRecord
  extends MLForecastTrainingRecord {
  Split: MLForecastSplitType;
}

export interface MLForecastSplitSummary {
  EnergyType: MLForecastEnergyType;
  TotalEligibleRecords: number;

  TrainingRecords: number;
  ValidationRecords: number;
  TestingRecords: number;

  TrainingPercentage: number;
  ValidationPercentage: number;
  TestingPercentage: number;

  TrainingDateRange: {
    Start: string | null;
    End: string | null;
  };

  ValidationDateRange: {
    Start: string | null;
    End: string | null;
  };

  TestingDateRange: {
    Start: string | null;
    End: string | null;
  };

  ChronologicalSplitVerified: boolean;
}

export interface MLForecastSplitResult {
  Records: MLForecastSplitRecord[];
  Summary: MLForecastSplitSummary[];
}

function percentage(
  value: number,
  total: number
): number {
  return total > 0
    ? Number(((value / total) * 100).toFixed(2))
    : 0;
}

function dateRange(
  records: MLForecastSplitRecord[]
): {
  Start: string | null;
  End: string | null;
} {
  if (records.length === 0) {
    return {
      Start: null,
      End: null,
    };
  }

  const dates = records
    .map((record) => record.Date)
    .sort();

  return {
    Start: dates[0],
    End: dates[dates.length - 1],
  };
}

function splitEnergyType(
  records: MLForecastTrainingRecord[],
  energyType: MLForecastEnergyType
): {
  Records: MLForecastSplitRecord[];
  Summary: MLForecastSplitSummary;
} {
  const eligible = records
    .filter(
      (record) =>
        record.EnergyType === energyType &&
        record.TrainingEligible
    )
    .sort((a, b) =>
      a.Date.localeCompare(b.Date)
    );

  const total = eligible.length;

  if (total === 0) {
    return {
      Records: [],
      Summary: {
        EnergyType: energyType,
        TotalEligibleRecords: 0,

        TrainingRecords: 0,
        ValidationRecords: 0,
        TestingRecords: 0,

        TrainingPercentage: 0,
        ValidationPercentage: 0,
        TestingPercentage: 0,

        TrainingDateRange: {
          Start: null,
          End: null,
        },

        ValidationDateRange: {
          Start: null,
          End: null,
        },

        TestingDateRange: {
          Start: null,
          End: null,
        },

        ChronologicalSplitVerified: false,
      },
    };
  }

  // Split by distinct dates, not record counts.
  // All locations on the same date share a split.

  const uniqueDates = Array.from(
    new Set(
      eligible.map((record) => record.Date)
    )
  ).sort();

  const totalDates = uniqueDates.length;

  const trainEndIndex = Math.floor(
    totalDates * 0.7
  );

  const validationEndIndex = Math.floor(
    totalDates * 0.85
  );

  const trainEndDate =
    uniqueDates[trainEndIndex - 1] ?? null;

  const validationEndDate =
    uniqueDates[validationEndIndex - 1] ?? null;

  const splitRecords: MLForecastSplitRecord[] =
    eligible.map((record) => {
      let split: MLForecastSplitType = "TEST";

      if (
        trainEndDate &&
        record.Date <= trainEndDate
      ) {
        split = "TRAIN";
      } else if (
        validationEndDate &&
        record.Date <= validationEndDate
      ) {
        split = "VALIDATION";
      }

      return {
        ...record,
        Split: split,
      };
    });

  const training = splitRecords.filter(
    (record) => record.Split === "TRAIN"
  );

  const validation = splitRecords.filter(
    (record) => record.Split === "VALIDATION"
  );

  const testing = splitRecords.filter(
    (record) => record.Split === "TEST"
  );

  const trainingRange = dateRange(training);
  const validationRange = dateRange(validation);
  const testingRange = dateRange(testing);

  const chronologicalVerified =
    training.length > 0 &&
    validation.length > 0 &&
    testing.length > 0 &&
    trainingRange.End !== null &&
    validationRange.Start !== null &&
    validationRange.End !== null &&
    testingRange.Start !== null &&
    trainingRange.End < validationRange.Start &&
    validationRange.End < testingRange.Start;

  return {
    Records: splitRecords,

    Summary: {
      EnergyType: energyType,
      TotalEligibleRecords: total,

      TrainingRecords: training.length,
      ValidationRecords: validation.length,
      TestingRecords: testing.length,

      TrainingPercentage: percentage(
        training.length,
        total
      ),

      ValidationPercentage: percentage(
        validation.length,
        total
      ),

      TestingPercentage: percentage(
        testing.length,
        total
      ),

      TrainingDateRange: trainingRange,
      ValidationDateRange: validationRange,
      TestingDateRange: testingRange,

      ChronologicalSplitVerified:
        chronologicalVerified,
    },
  };
}

// Existing callers use live historical data.
// A supplied snapshot is used only for an
// explicitly requested evaluation.

export async function getMLForecastSplitData(
  trainingSnapshot?: MLForecastTrainingRecord[]
): Promise<MLForecastSplitResult> {
  const records =
    trainingSnapshot ??
    (await getMLForecastTrainingData());

  if (!Array.isArray(records)) {
    throw new Error(
      "Invalid ML forecast training snapshot."
    );
  }

  const delivery = splitEnergyType(
    records,
    "DELIVERY"
  );

  const consumption = splitEnergyType(
    records,
    "CONSUMPTION"
  );

  return {
    Records: [
      ...delivery.Records,
      ...consumption.Records,
    ],

    Summary: [
      delivery.Summary,
      consumption.Summary,
    ],
  };
}