# EPI Forecast Data Model

## Purpose

Define the data required to support forecasting and future AI/ML capabilities.

---

# Forecast Inputs

## Consumption History

Attributes:

- Date
- Consumption
- Peak Demand
- Customer
- Location

---

## Revenue History

Attributes:

- Revenue
- Revenue Category
- Customer
- Location

---

## Customer History

Attributes:

- Customer Segment
- Industry
- Tariff
- Account Status

---

## Geographic History

Attributes:

- Location
- Hierarchy
- Consumption
- Revenue

---

## External Factors

Attributes:

- Weather
- GDP
- Inflation
- Population Growth
- Tariff Changes

---

# Forecast Drivers

Examples:

- Weather
- GDP
- Inflation
- Population Growth
- Tariff Changes
- Customer Growth

---

# Forecast Models

Examples:

- Demand Forecast Model
- Consumption Forecast Model
- Revenue Forecast Model
- Customer Growth Forecast Model

---

# Forecast Outputs

Demand Forecast

Consumption Forecast

Revenue Forecast

Customer Growth Forecast

Geographic Forecast

---

# Confidence Metrics

Attributes:

- Confidence Score
- Variance
- Accuracy
- Model Version

---

# Forecast Relationships

External Factors
        ↓

Forecast Drivers
        ↓

Forecast Models
        ↓

Forecast Outputs
        ↓

Executive Intelligence