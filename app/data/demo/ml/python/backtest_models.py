import json
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd

from sklearn.linear_model import Ridge
from sklearn.ensemble import RandomForestRegressor
from xgboost import XGBRegressor


# ============================================================
# CONFIGURATION
# ============================================================

OUTPUT_DIRECTORY = Path(
    r"C:\Users\matse\OneDrive\Monamodi_AI_Projects\DemoDS\MLOutputs"
)

INPUT_FILE = (
    OUTPUT_DIRECTORY / "ml_python_training_data.xlsx"
)

OUTPUT_FILE = (
    OUTPUT_DIRECTORY / "ml_model_backtesting.xlsx"
)

SUMMARY_FILE = (
    OUTPUT_DIRECTORY / "ml_backtesting_summary.json"
)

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

MODEL_NAMES = [
    "Ridge Linear Regression",
    "Random Forest Regression",
    "XGBoost Regression",
]

BACKTEST_PERIODS = 4

MIN_TRAINING_RECORDS = 100
MIN_TEST_RECORDS = 20

GENERATED_AT = datetime.now(
    timezone.utc
).isoformat()


# ============================================================
# LOAD DATA
# ============================================================

def load_data():

    if not INPUT_FILE.exists():
        raise FileNotFoundError(
            f"Training data not found: {INPUT_FILE}"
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
            f"Missing columns: {missing}"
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

    if "TrainingEligible" in data.columns:
        data = data[
            data["TrainingEligible"]
            .astype(str)
            .str.lower()
            .isin(["true", "1"])
        ].copy()

    data = data[
        data["EnergyType"].isin(ENERGY_TYPES)
        & data["Split"].isin(
            ["TRAIN", "VALIDATION", "TEST"]
        )
        & (data["EnergyKWh"] >= 0)
    ].copy()

    if data.empty:
        raise ValueError(
            "No valid backtesting data."
        )

    if data.duplicated(
        subset=[
            "EnergyType",
            "Province",
            "Town",
            "Date",
        ]
    ).any():
        raise ValueError(
            "Duplicate location/date records found."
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
# MODELS
# ============================================================

def create_model(model_name):

    if model_name == "Ridge Linear Regression":
        return Ridge(
            alpha=1.0
        )

    if model_name == "Random Forest Regression":
        return RandomForestRegressor(
            n_estimators=50,
            max_depth=8,
            min_samples_leaf=5,
            random_state=42,
            n_jobs=-1,
        )

    if model_name == "XGBoost Regression":
        return XGBRegressor(
            n_estimators=200,
            max_depth=5,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            objective="reg:squarederror",
            random_state=42,
            n_jobs=-1,
        )

    raise ValueError(
        f"Unsupported model: {model_name}"
    )


# ============================================================
# METRICS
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

    if (
        len(actual) == 0
        or len(actual) != len(predicted)
        or not np.isfinite(actual).all()
        or not np.isfinite(predicted).all()
    ):
        raise ValueError(
            "Invalid backtesting predictions."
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
            (actual - np.mean(actual)) ** 2
        )
    )

    r2 = (
        float(
            1 - np.sum(error ** 2) / variance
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
# CHRONOLOGICAL BACKTEST PERIODS
# ============================================================

def create_backtest_periods(data):

    dates = np.array(
        sorted(data["Date"].unique())
    )

    total_dates = len(dates)

    # Reserve the first 50% for initial training.
    initial_training_end = max(
        1,
        int(total_dates * 0.5)
    )

    remaining_dates = (
        total_dates - initial_training_end
    )

    if remaining_dates < BACKTEST_PERIODS:
        raise ValueError(
            "Insufficient distinct dates for backtesting."
        )

    boundaries = np.linspace(
        initial_training_end,
        total_dates,
        BACKTEST_PERIODS + 1,
        dtype=int,
    )

    periods = []

    for index in range(BACKTEST_PERIODS):

        train_end = boundaries[index]

        test_end = boundaries[index + 1]

        if test_end <= train_end:
            raise ValueError(
                "Empty backtesting period detected."
            )

        training_dates = dates[:train_end]

        testing_dates = dates[
            train_end:test_end
        ]

        periods.append({
            "Period": index + 1,
            "TrainingStart": pd.Timestamp(
                training_dates[0]
            ),
            "TrainingEnd": pd.Timestamp(
                training_dates[-1]
            ),
            "TestingStart": pd.Timestamp(
                testing_dates[0]
            ),
            "TestingEnd": pd.Timestamp(
                testing_dates[-1]
            ),
        })

    return periods


# ============================================================
# BACKTESTING
# ============================================================

def run_backtesting(data):

    results = []
    predictions = []
    periods_output = []

    for energy_type in ENERGY_TYPES:

        subset = data[
            data["EnergyType"] == energy_type
        ].copy()

        periods = create_backtest_periods(
            subset
        )

        for period in periods:

            training = subset[
                subset["Date"]
                <= period["TrainingEnd"]
            ].copy()

            testing = subset[
                (
                    subset["Date"]
                    >= period["TestingStart"]
                )
                &
                (
                    subset["Date"]
                    <= period["TestingEnd"]
                )
            ].copy()

            if (
                len(training) < MIN_TRAINING_RECORDS
                or len(testing) < MIN_TEST_RECORDS
            ):
                raise ValueError(
                    f"Insufficient records for "
                    f"{energy_type}, period "
                    f"{period['Period']}."
                )

            if not (
                training["Date"].max()
                < testing["Date"].min()
            ):
                raise ValueError(
                    "Chronological leakage detected."
                )

            periods_output.append({
                "EnergyType": energy_type,
                "Period": period["Period"],
                "TrainingStart": period["TrainingStart"],
                "TrainingEnd": period["TrainingEnd"],
                "TestingStart": period["TestingStart"],
                "TestingEnd": period["TestingEnd"],
                "TrainingRecords": len(training),
                "TestingRecords": len(testing),
            })

            for model_name in MODEL_NAMES:

                print(
                    f"[BACKTEST] {energy_type} | "
                    f"Period {period['Period']} | "
                    f"{model_name}",
                    flush=True,
                )

                model = create_model(
                    model_name
                )

                model.fit(
                    training[FEATURES],
                    training["EnergyKWh"],
                )

                predicted = np.maximum(
                    0,
                    model.predict(
                        testing[FEATURES]
                    ),
                )

                actual = testing[
                    "EnergyKWh"
                ].to_numpy()

                metrics = calculate_metrics(
                    actual,
                    predicted,
                )

                results.append({
                    "EnergyType": energy_type,
                    "ModelName": model_name,
                    "Period": period["Period"],
                    "TrainingStart": period["TrainingStart"],
                    "TrainingEnd": period["TrainingEnd"],
                    "TestingStart": period["TestingStart"],
                    "TestingEnd": period["TestingEnd"],
                    **metrics,
                })

                for row, prediction in zip(
                    testing.itertuples(index=False),
                    predicted,
                ):

                    predictions.append({
                        "EnergyType": energy_type,
                        "ModelName": model_name,
                        "Period": period["Period"],
                        "Date": row.Date,
                        "Province": row.Province,
                        "Town": row.Town,
                        "ActualKWh": float(
                            row.EnergyKWh
                        ),
                        "PredictedKWh": float(
                            prediction
                        ),
                        "AbsoluteErrorKWh": abs(
                            float(row.EnergyKWh)
                            - float(prediction)
                        ),
                    })

    return (
        pd.DataFrame(results),
        pd.DataFrame(predictions),
        pd.DataFrame(periods_output),
    )


# ============================================================
# MODEL COMPARISON
# ============================================================

def build_comparison(results):

    comparison = []

    for (
        energy_type,
        model_name,
    ), group in results.groupby(
        ["EnergyType", "ModelName"]
    ):

        valid_wape = group[
            "WAPE"
        ].dropna()

        comparison.append({
            "EnergyType": energy_type,
            "ModelName": model_name,
            "BacktestPeriods": len(group),
            "AverageWAPE": (
                float(valid_wape.mean())
                if not valid_wape.empty
                else None
            ),
            "MinimumWAPE": (
                float(valid_wape.min())
                if not valid_wape.empty
                else None
            ),
            "MaximumWAPE": (
                float(valid_wape.max())
                if not valid_wape.empty
                else None
            ),
            "AverageMAE": float(
                group["MAE"].mean()
            ),
            "AverageRMSE": float(
                group["RMSE"].mean()
            ),
            "AverageR2": (
                float(
                    group["R2"].dropna().mean()
                )
                if group["R2"].notna().any()
                else None
            ),
            "TotalTestRecords": int(
                group["Records"].sum()
            ),
        })

    comparison = pd.DataFrame(
        comparison
    )

    comparison = comparison.sort_values(
        [
            "EnergyType",
            "AverageWAPE",
        ],
        na_position="last",
    )

    comparison["Rank"] = (
        comparison.groupby(
            "EnergyType"
        ).cumcount() + 1
    )

    return comparison


# ============================================================
# SAVE RESULTS
# ============================================================

def save_results(
    results,
    predictions,
    periods,
    comparison,
):

    OUTPUT_DIRECTORY.mkdir(
        parents=True,
        exist_ok=True,
    )

    with pd.ExcelWriter(
        OUTPUT_FILE,
        engine="openpyxl",
    ) as writer:

        results.to_excel(
            writer,
            sheet_name="BacktestMetrics",
            index=False,
        )

        comparison.to_excel(
            writer,
            sheet_name="ModelComparison",
            index=False,
        )

        periods.to_excel(
            writer,
            sheet_name="BacktestPeriods",
            index=False,
        )

        predictions.to_excel(
            writer,
            sheet_name="BacktestPredictions",
            index=False,
        )

    summary = {
        "Success": True,
        "GeneratedAt": GENERATED_AT,
        "BacktestPeriods": BACKTEST_PERIODS,
        "EnergyTypes": ENERGY_TYPES,
        "Models": MODEL_NAMES,
        "TotalEvaluations": len(results),
        "TotalPredictions": len(predictions),
        "OutputFile": str(OUTPUT_FILE),
        "EvaluationType": (
            "Historical lag-feature backtesting"
        ),
        "ProductionModelsChanged": False,
    }

    SUMMARY_FILE.write_text(
        json.dumps(
            summary,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(
        "\n[BACKTEST] Model comparison:"
    )

    print(
        comparison[
            [
                "EnergyType",
                "ModelName",
                "Rank",
                "AverageWAPE",
                "BacktestPeriods",
            ]
        ].to_string(index=False)
    )

    print(
        "\n[BACKTEST] Completed successfully."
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
        "[BACKTEST] Loading historical data..."
    )

    data = load_data()

    (
        results,
        predictions,
        periods,
    ) = run_backtesting(
        data
    )

    comparison = build_comparison(
        results
    )

    save_results(
        results,
        predictions,
        periods,
        comparison,
    )


if __name__ == "__main__":
    main()