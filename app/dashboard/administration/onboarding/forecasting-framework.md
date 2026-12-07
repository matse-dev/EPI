# EPI Forecasting Framework

## Purpose

This document defines how forecasting is performed within the Energy Performance Intelligence (EPI) platform.

The framework describes forecast inputs, forecast drivers, forecast outputs and the future AI/ML forecasting architecture.

---

# Forecasting Vision

Forecasting in EPI is intended to move beyond historical trend reporting.

The platform aims to explain:

- What happened
- Why it happened
- What is likely to happen next
- Which factors are influencing future outcomes

---

# Forecasting Architecture

External Factors
        ↓
Forecast Drivers
        ↓
Historical Data
        ↓
Forecast Engine
        ↓
Forecast Outputs
        ↓
Executive Intelligence

---

# Forecast Inputs

## Historical Consumption

Examples:

- Energy Delivered
- Energy Consumed
- Peak Demand
- Maximum Demand

---

## Historical Revenue

Examples:

- Revenue
- Revenue Categories
- Revenue Growth
- Revenue-at-Risk

---

## Customer Information

Examples:

- Customer Segments
- Customer Growth
- Industries
- Tariffs

---

## Geographic Information

Examples:

- Province
- Region
- Town
- Service Area

---

# External Factor Inputs

## Weather

Examples:

- Temperature
- Rainfall
- Heatwaves
- Seasonal Conditions

Impact:

- Demand Forecasting
- Consumption Forecasting

---

## GDP

Impact:

- Revenue Forecasting
- Consumption Forecasting

---

## Inflation

Impact:

- Revenue Forecasting
- Customer Growth Forecasting

---

## Population Growth

Impact:

- Demand Forecasting
- Customer Growth Forecasting

---

## Tariff Changes

Impact:

- Revenue Forecasting
- Consumption Forecasting

---

# Forecast Drivers

Current forecast drivers:

- Weather
- GDP
- Inflation
- Population Growth
- Tariff Changes

Drivers are configurable through:

Administration
→ Configuration
→ Forecast Drivers

---

# Forecast Outputs

## Demand Forecast

Purpose:

Predict future energy demand.

---

## Consumption Forecast

Purpose:

Predict future energy consumption.

---

## Revenue Forecast

Purpose:

Predict future revenue performance.

---

## Customer Growth Forecast

Purpose:

Predict future customer growth.

---

# Forecast Confidence

Each forecast should produce:

- Confidence Score
- Confidence Trend
- Forecast Variance

Purpose:

Provide transparency into forecast quality.

---

# Scenario Planning

Future capability.

Examples:

- Best Case
- Expected Case
- Worst Case

Examples:

Weather Scenarios

Tariff Scenarios

Economic Scenarios

Population Growth Scenarios

---

# Artificial Intelligence and Machine Learning

Future capability.

Potential approaches:

- Statistical Forecasting
- Time Series Forecasting
- Machine Learning Models
- Hybrid Forecast Models

The forecasting engine must be configuration-driven and support multiple forecasting models.

---

# Strategic Principle

Forecasting must not rely on a single data source.

Forecasts should combine:

- Historical Performance
- Customer Behaviour
- Geographic Trends
- External Factors

to produce business-focused intelligence.