import json
import warnings
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import xgboost as xgb
import lightgbm as lgb

from statsmodels.tsa.statespace.sarimax import SARIMAX


warnings.filterwarnings(
    "ignore",
    category=UserWarning,
)


# ============================================================
# CONFIGURATION
# ============================================================

OUTPUT_DIRECTORY = Path(
    r"C:\Users\matse\OneDrive\Monamodi_AI_Projects\DemoDS\MLOutputs"
)

INPUT_FILE = (
    OUTPUT_DIRECTORY / "ml_python_training_data.xlsx"
)

MODEL_VERSION = "1.0.0"

MIN_SARIMA_TRAINING_RECORDS = 45

FEATURES = [
    "Lag1DayKWh",
    "Lag7DaysKWh",
    "Lag30DaysKWh",
    "Rolling7DayAverageKWh",
    "Rolling30DayAverageKWh",
]

ENERGY_TYPES = [
    "DELIVERY",
    "CONSUMPTION",
]

SPLITS = [
    "TRAIN",
    "VALIDATION",
    "TEST",
]

MODEL_NAMES = [
    "XGBoost Regression",
    "LightGBM Regression",
    "SARIMA",
]

GENERATED_AT = datetime.now(
    timezone.utc
).isoformat()


# ============================================================
# LOAD TRAINING DATA
# ============================================================

def load_training_data():

    if not INPUT_FILE.exists():
        raise FileNotFoundError(
            f"Training file not found: {INPUT_FILE}"
        )

    data = pd.read_excel(
        INPUT_FILE,
        sheet_name="TrainingData",
        engine="openpyxl",
    )

    required = [
        "Date",
        "Province",
        "Town",
        "EnergyType",
        "Split",
        "EnergyKWh",
        *FEATURES,
    ]

    missing = [
        column
        for column in required
        if column not in data.columns
    ]

    if missing:
        raise ValueError(
            f"Missing training columns: {missing}"
        )

    data["Date"] = pd.to_datetime(
        data["Date"],
        errors="coerce",
    )

    for column in ["EnergyKWh", *FEATURES]:
        data[column] = pd.to_numeric(
            data[column],
            errors="coerce",
        )

    data = data.dropna(
        subset=required
    ).copy()

    data = data[
        data["EnergyType"].isin(ENERGY_TYPES)
        & data["Split"].isin(SPLITS)
        & (data["EnergyKWh"] >= 0)
    ].copy()

    if "TrainingEligible" in data.columns:
        data = data[
            data["TrainingEligible"]
            .astype(str)
            .str.lower()
            .isin(["true", "1"])
        ].copy()

    if data.empty:
        raise ValueError(
            "No valid ML training records found."
        )

    for energy_type in ENERGY_TYPES:

        subset = data[
            data["EnergyType"] == energy_type
        ]

        for split in SPLITS:

            if subset[
                subset["Split"] == split
            ].empty:
                raise ValueError(
                    f"Missing {split} data for {energy_type}"
                )

        train_end = subset.loc[
            subset["Split"] == "TRAIN",
            "Date",
        ].max()

        validation_start = subset.loc[
            subset["Split"] == "VALIDATION",
            "Date",
        ].min()

        validation_end = subset.loc[
            subset["Split"] == "VALIDATION",
            "Date",
        ].max()

        test_start = subset.loc[
            subset["Split"] == "TEST",
            "Date",
        ].min()

        if not (
            train_end < validation_start
            and validation_end < test_start
        ):
            raise ValueError(
                f"Chronological split invalid for {energy_type}"
            )

    duplicates = data.duplicated(
        subset=[
            "EnergyType",
            "Province",
            "Town",
            "Date",
        ]
    )

    if duplicates.any():
        raise ValueError(
            "Duplicate location/date records detected."
        )

    return data.sort_values(
        [
            "EnergyType",
            "Date",
            "Province",
            "Town",
        ]
    ).reset_index(drop=True)


# ============================================================
# MODEL METRICS
# ============================================================

def calculate_metrics(actual, predicted):

    actual = np.asarray(
        actual,
        dtype=float,
    )

    predicted = np.asarray(
        predicted,
        dtype=float,
    )

    if len(actual) == 0:
        return {
            "MAE": None,
            "RMSE": None,
            "WAPE": None,
            "R2": None,
            "Records": 0,
        }

    if (
        len(actual) != len(predicted)
        or not np.isfinite(actual).all()
        or not np.isfinite(predicted).all()
    ):
        raise ValueError(
            "Invalid model evaluation predictions."
        )

    error = actual - predicted

    absolute_error = np.abs(error)

    mae = float(
        np.mean(absolute_error)
    )

    rmse = float(
        np.sqrt(
            np.mean(error ** 2)
        )
    )

    total_actual = float(
        np.sum(np.abs(actual))
    )

    wape = (
        float(
            np.sum(absolute_error)
            / total_actual
            * 100
        )
        if total_actual > 0
        else None
    )

    variance = float(
        np.sum(
            (
                actual
                - np.mean(actual)
            ) ** 2
        )
    )

    r2 = (
        float(
            1
            - np.sum(error ** 2)
            / variance
        )
        if variance > 0
        else None
    )

    return {
        "MAE": mae,
        "RMSE": rmse,
        "WAPE": wape,
        "R2": r2,
        "Records": len(actual),
    }


# ============================================================
# XGBOOST AND LIGHTGBM
# ============================================================

def create_model(model_name):

    if model_name == "XGBoost Regression":

        return xgb.XGBRegressor(
            n_estimators=200,
            max_depth=5,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            objective="reg:squarederror",
            random_state=42,
            n_jobs=-1,
        )

    if model_name == "LightGBM Regression":

        return lgb.LGBMRegressor(
            n_estimators=200,
            max_depth=5,
            learning_rate=0.05,
            num_leaves=20,
            random_state=42,
            verbosity=-1,
            n_jobs=-1,
        )

    raise ValueError(
        f"Unsupported model: {model_name}"
    )


def train_regression_model(
    data,
    energy_type,
    model_name,
):

    subset = data[
        data["EnergyType"] == energy_type
    ].copy()

    training = subset[
        subset["Split"] == "TRAIN"
    ]

    model = create_model(
        model_name
    )

    model.fit(
        training[FEATURES],
        training["EnergyKWh"],
    )

    predictions = []
    metrics = []

    for split in [
        "VALIDATION",
        "TEST",
    ]:

        evaluation = subset[
            subset["Split"] == split
        ].copy()

        predicted = np.maximum(
            0,
            model.predict(
                evaluation[FEATURES]
            ),
        )

        result = evaluation[
            [
                "Date",
                "Province",
                "Town",
                "EnergyType",
            ]
        ].copy()

        result["Dataset"] = split

        result["ActualKWh"] = (
            evaluation["EnergyKWh"].to_numpy()
        )

        result["PredictedKWh"] = predicted

        result["AbsoluteErrorKWh"] = np.abs(
            result["ActualKWh"]
            - result["PredictedKWh"]
        )

        result["ModelName"] = model_name
        result["ModelVersion"] = MODEL_VERSION

        predictions.append(
            result
        )

        metric = calculate_metrics(
            result["ActualKWh"],
            result["PredictedKWh"],
        )

        metrics.append({
            "EnergyType": energy_type,
            "ModelName": model_name,
            "ModelVersion": MODEL_VERSION,
            "Dataset": split,
            **metric,
        })

    raw_importance = np.asarray(
        model.feature_importances_,
        dtype=float,
    )

    total_importance = float(
        np.sum(raw_importance)
    )

    importance = [
        {
            "EnergyType": energy_type,
            "ModelName": model_name,
            "ModelVersion": MODEL_VERSION,
            "Feature": feature,
            "ImportancePercentage": (
                float(
                    value
                    / total_importance
                    * 100
                )
                if total_importance > 0
                else 0.0
            ),
        }
        for feature, value in zip(
            FEATURES,
            raw_importance,
        )
    ]

    metadata = {
        "EnergyType": energy_type,
        "ModelName": model_name,
        "ModelVersion": MODEL_VERSION,
        "GeneratedAt": GENERATED_AT,
        "TrainingRecords": len(training),
        "ValidationRecords": len(
            subset[
                subset["Split"] == "VALIDATION"
            ]
        ),
        "TestingRecords": len(
            subset[
                subset["Split"] == "TEST"
            ]
        ),
        "Features": ", ".join(FEATURES),
        "Trained": True,
        "DataOrigin": "SYNTHETIC DEMO",
        "Status": "Evaluation Model",
    }

    return (
        predictions,
        metrics,
        importance,
        metadata,
    )


# ============================================================
# SARIMA TRAINING DATA PREPARATION
# ============================================================

def prepare_sarima_training_series(
    training,
    province,
    town,
):

    training = training.sort_values(
        "Date"
    ).copy()

    if training["Date"].duplicated().any():
        raise ValueError(
            f"Duplicate SARIMA training dates: "
            f"{province}/{town}"
        )

    original = training.set_index(
        "Date"
    )["EnergyKWh"]

    complete_dates = pd.date_range(
        start=original.index.min(),
        end=original.index.max(),
        freq="D",
    )

    series = original.reindex(
        complete_dates
    )

    missing_dates = series.isna()

    series = series.ffill()

    if series.isna().any():
        raise ValueError(
            f"Unable to fill SARIMA training dates: "
            f"{province}/{town}"
        )

    series.index.name = "Date"

    series = series.asfreq("D")

    imputation_records = [
        {
            "EnergyType": training[
                "EnergyType"
            ].iloc[0],
            "Province": province,
            "Town": town,
            "Date": date.strftime(
                "%Y-%m-%d"
            ),
            "Imputed": True,
            "Method": (
                "Past observation forward fill"
            ),
            "ImputedEnergyKWh": float(
                series.loc[date]
            ),
        }
        for date in series.index[
            missing_dates
        ]
    ]

    return (
        series,
        imputation_records,
    )


# ============================================================
# SARIMA TRAINING
# ============================================================

def train_sarima_model(
    data,
    energy_type,
):

    subset = data[
        data["EnergyType"] == energy_type
    ].copy()

    all_predictions = []
    all_imputations = []
    excluded_locations = []

    groups = subset.groupby(
        ["Province", "Town"],
        dropna=False,
    )

    total_locations = len(groups)

    evaluated_locations = 0

    for (
        province,
        town,
    ), group in groups:

        group = group.sort_values(
            "Date"
        ).copy()

        training = group[
            group["Split"] == "TRAIN"
        ].copy()

        future = group[
            group["Split"].isin(
                [
                    "VALIDATION",
                    "TEST",
                ]
            )
        ].copy()

        reason = None

        if (
            len(training)
            < MIN_SARIMA_TRAINING_RECORDS
        ):
            reason = (
                "Insufficient training history"
            )

        elif future.empty:
            reason = (
                "No validation or testing records"
            )

        elif group["Date"].duplicated().any():
            reason = (
                "Duplicate historical dates"
            )

        elif not all(
            (
                future["Split"] == split
            ).any()
            for split in [
                "VALIDATION",
                "TEST",
            ]
        ):
            reason = (
                "Missing validation or testing split"
            )

        if reason:

            excluded_locations.append({
                "EnergyType": energy_type,
                "Province": province,
                "Town": town,
                "TrainingRecords": len(
                    training
                ),
                "ValidationRecords": int(
                    (
                        future["Split"]
                        == "VALIDATION"
                    ).sum()
                ),
                "TestingRecords": int(
                    (
                        future["Split"]
                        == "TEST"
                    ).sum()
                ),
                "Reason": reason,
            })

            print(
                f"[SARIMA] Skipped "
                f"{energy_type} / "
                f"{province} / {town}: "
                f"{reason}"
            )

            continue

        try:

            (
                series,
                imputation_records,
            ) = prepare_sarima_training_series(
                training,
                province,
                town,
            )

            model = SARIMAX(
                series,
                order=(1, 1, 1),
                seasonal_order=(1, 0, 0, 7),
                enforce_stationarity=False,
                enforce_invertibility=False,
            )

            fitted = model.fit(
                disp=False,
                maxiter=100,
            )

            forecast_start = (
                series.index.max()
                + pd.Timedelta(days=1)
            )

            forecast_end = (
                future["Date"].max()
            )

            forecast_dates = pd.date_range(
                start=forecast_start,
                end=forecast_end,
                freq="D",
            )

            if len(forecast_dates) == 0:
                raise ValueError(
                    "Invalid forecast date range"
                )

            forecast_values = fitted.forecast(
                steps=len(
                    forecast_dates
                )
            )

            forecast_values = np.asarray(
                forecast_values,
                dtype=float,
            )

            if not np.isfinite(
                forecast_values
            ).all():
                raise ValueError(
                    "Non-finite SARIMA predictions"
                )

            forecast_series = pd.Series(
                np.maximum(
                    0,
                    forecast_values,
                ),
                index=forecast_dates,
            )

            future["PredictedKWh"] = (
                future["Date"].map(
                    forecast_series
                )
            )

            if future[
                "PredictedKWh"
            ].isna().any():
                raise ValueError(
                    "Missing forecast predictions"
                )

            future["ActualKWh"] = (
                future["EnergyKWh"]
            )

            future["AbsoluteErrorKWh"] = (
                np.abs(
                    future["ActualKWh"]
                    - future["PredictedKWh"]
                )
            )

            future["Dataset"] = (
                future["Split"]
            )

            future["ModelName"] = "SARIMA"

            future["ModelVersion"] = (
                MODEL_VERSION
            )

            all_predictions.append(
                future[
                    [
                        "Date",
                        "Province",
                        "Town",
                        "EnergyType",
                        "Dataset",
                        "ActualKWh",
                        "PredictedKWh",
                        "AbsoluteErrorKWh",
                        "ModelName",
                        "ModelVersion",
                    ]
                ]
            )

            all_imputations.extend(
                imputation_records
            )

            evaluated_locations += 1

        except Exception as error:

            excluded_locations.append({
                "EnergyType": energy_type,
                "Province": province,
                "Town": town,
                "TrainingRecords": len(
                    training
                ),
                "ValidationRecords": int(
                    (
                        future["Split"]
                        == "VALIDATION"
                    ).sum()
                ),
                "TestingRecords": int(
                    (
                        future["Split"]
                        == "TEST"
                    ).sum()
                ),
                "Reason": str(error),
            })

            print(
                f"[SARIMA] Skipped "
                f"{energy_type} / "
                f"{province} / {town}: "
                f"{error}"
            )

    if all_predictions:

        combined = pd.concat(
            all_predictions,
            ignore_index=True,
        )

    else:

        combined = pd.DataFrame(
            columns=[
                "Date",
                "Province",
                "Town",
                "EnergyType",
                "Dataset",
                "ActualKWh",
                "PredictedKWh",
                "AbsoluteErrorKWh",
                "ModelName",
                "ModelVersion",
            ]
        )

    metrics = []

    for split in [
        "VALIDATION",
        "TEST",
    ]:

        evaluation = combined[
            combined["Dataset"] == split
        ]

        metric = calculate_metrics(
            evaluation["ActualKWh"],
            evaluation["PredictedKWh"],
        )

        metrics.append({
            "EnergyType": energy_type,
            "ModelName": "SARIMA",
            "ModelVersion": MODEL_VERSION,
            "Dataset": split,
            **metric,
        })

    coverage = (
        evaluated_locations
        / total_locations
        * 100
        if total_locations > 0
        else 0
    )

    trained = (
        evaluated_locations > 0
    )

    metadata = {
        "EnergyType": energy_type,
        "ModelName": "SARIMA",
        "ModelVersion": MODEL_VERSION,
        "GeneratedAt": GENERATED_AT,
        "TrainingRecords": int(
            subset[
                subset["Split"] == "TRAIN"
            ].shape[0]
        ),
        "ValidationRecords": int(
            (
                combined["Dataset"]
                == "VALIDATION"
            ).sum()
        ),
        "TestingRecords": int(
            (
                combined["Dataset"]
                == "TEST"
            ).sum()
        ),
        "Features": (
            "Historical daily EnergyKWh"
        ),
        "Trained": trained,
        "DataOrigin": "SYNTHETIC DEMO",
        "Status": (
            "Evaluation Model"
            if trained
            else "Not Evaluated"
        ),
        "TotalLocations": total_locations,
        "EvaluatedLocations": (
            evaluated_locations
        ),
        "ExcludedLocations": len(
            excluded_locations
        ),
        "CoveragePercentage": round(
            coverage,
            2,
        ),
        "ImputedTrainingDates": len(
            all_imputations
        ),
        "MissingDateMethod": (
            "Past-only forward fill"
        ),
    }

    coverage_record = {
        "EnergyType": energy_type,
        "ModelName": "SARIMA",
        "TotalLocations": total_locations,
        "EvaluatedLocations": (
            evaluated_locations
        ),
        "ExcludedLocations": len(
            excluded_locations
        ),
        "CoveragePercentage": round(
            coverage,
            2,
        ),
        "ValidationRecordsEvaluated": int(
            (
                combined["Dataset"]
                == "VALIDATION"
            ).sum()
        ),
        "TestingRecordsEvaluated": int(
            (
                combined["Dataset"]
                == "TEST"
            ).sum()
        ),
        "Status": (
            "Evaluated"
            if trained
            else "Not Evaluated"
        ),
    }

    print(
        f"[SARIMA] {energy_type}: "
        f"{evaluated_locations}/"
        f"{total_locations} locations evaluated "
        f"({coverage:.2f}% coverage)"
    )

    return (
        [combined] if trained else [],
        metrics,
        [],
        metadata,
        all_imputations,
        excluded_locations,
        coverage_record,
    )


# ============================================================
# SAVE OUTPUTS
# ============================================================

def save_results(
    predictions,
    metrics,
    importance,
    metadata,
    imputations,
    exclusions,
    coverage,
):

    OUTPUT_DIRECTORY.mkdir(
        parents=True,
        exist_ok=True,
    )

    prediction_data = pd.concat(
        predictions,
        ignore_index=True,
    )

    prediction_data["ActualMWh"] = (
        prediction_data["ActualKWh"]
        / 1000
    )

    prediction_data["PredictedMWh"] = (
        prediction_data["PredictedKWh"]
        / 1000
    )

    prediction_data["Date"] = (
        pd.to_datetime(
            prediction_data["Date"]
        ).dt.strftime(
            "%Y-%m-%d"
        )
    )

    files = {
        "ml_python_model_metrics.xlsx": (
            "ModelMetrics",
            pd.DataFrame(metrics),
        ),

        "ml_python_actual_vs_predicted.xlsx": (
            "ActualVsPredicted",
            prediction_data,
        ),

        "ml_python_feature_importance.xlsx": (
            "FeatureImportance",
            pd.DataFrame(
                importance,
                columns=[
                    "EnergyType",
                    "ModelName",
                    "ModelVersion",
                    "Feature",
                    "ImportancePercentage",
                ],
            ),
        ),

        "ml_python_model_metadata.xlsx": (
            "ModelMetadata",
            pd.DataFrame(metadata),
        ),

        "ml_sarima_imputed_dates.xlsx": (
            "ImputedDates",
            pd.DataFrame(
                imputations,
                columns=[
                    "EnergyType",
                    "Province",
                    "Town",
                    "Date",
                    "Imputed",
                    "Method",
                    "ImputedEnergyKWh",
                ],
            ),
        ),

        "ml_sarima_excluded_locations.xlsx": (
            "ExcludedLocations",
            pd.DataFrame(
                exclusions,
                columns=[
                    "EnergyType",
                    "Province",
                    "Town",
                    "TrainingRecords",
                    "ValidationRecords",
                    "TestingRecords",
                    "Reason",
                ],
            ),
        ),

        "ml_sarima_coverage.xlsx": (
            "Coverage",
            pd.DataFrame(coverage),
        ),
    }

    for (
        filename,
        (
            sheet,
            dataframe,
        ),
    ) in files.items():

        destination = (
            OUTPUT_DIRECTORY
            / filename
        )

        with pd.ExcelWriter(
            destination,
            engine="openpyxl",
        ) as writer:

            dataframe.to_excel(
                writer,
                sheet_name=sheet,
                index=False,
            )

        print(
            f"[ML PYTHON] Created {filename}"
        )

    summary = {
        "Success": True,
        "GeneratedAt": GENERATED_AT,
        "TotalModels": len(metadata),
        "TrainedModels": sum(
            bool(model["Trained"])
            for model in metadata
        ),
        "TotalPredictions": len(
            prediction_data
        ),
        "Models": MODEL_NAMES,
        "SARIMAExcludedLocations": len(
            exclusions
        ),
        "SARIMAImputedTrainingDates": len(
            imputations
        ),
        "SARIMACoverage": coverage,
    }

    summary_file = (
        OUTPUT_DIRECTORY
        / "ml_python_training_summary.json"
    )

    summary_file.write_text(
        json.dumps(
            summary,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(
        json.dumps(
            summary,
            indent=2,
        )
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print(
        "[ML PYTHON] Loading training data..."
    )

    data = load_training_data()

    predictions = []
    metrics = []
    importance = []
    metadata = []
    imputations = []
    exclusions = []
    coverage = []

    for model_name in MODEL_NAMES:

        for energy_type in ENERGY_TYPES:

            print(
                f"[ML PYTHON] Training "
                f"{model_name} / {energy_type}"
            )

            if model_name == "SARIMA":

                (
                    model_predictions,
                    model_metrics,
                    model_importance,
                    model_metadata,
                    model_imputations,
                    model_exclusions,
                    model_coverage,
                ) = train_sarima_model(
                    data,
                    energy_type,
                )

                imputations.extend(
                    model_imputations
                )

                exclusions.extend(
                    model_exclusions
                )

                coverage.append(
                    model_coverage
                )

            else:

                (
                    model_predictions,
                    model_metrics,
                    model_importance,
                    model_metadata,
                ) = train_regression_model(
                    data,
                    energy_type,
                    model_name,
                )

            predictions.extend(
                model_predictions
            )

            metrics.extend(
                model_metrics
            )

            importance.extend(
                model_importance
            )

            metadata.append(
                model_metadata
            )

    save_results(
        predictions,
        metrics,
        importance,
        metadata,
        imputations,
        exclusions,
        coverage,
    )

    print(
        "[ML PYTHON] Training completed successfully."
    )


if __name__ == "__main__":
    main()