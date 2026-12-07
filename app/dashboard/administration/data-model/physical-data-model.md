# EPI Physical Data Model

## Purpose

Define the physical storage structure for EPI.

---

# Core Dimensions

dim_client

dim_hierarchy

dim_customer

dim_location

dim_tariff

dim_external_factor

dim_forecast

---

# Core Facts

fact_consumption

fact_revenue

fact_forecast

fact_external_factors

---

# Fact Consumption

Measures:

- Consumption
- Peak Demand
- Maximum Demand

Keys:

- Date Key
- Customer Key
- Location Key
- Hierarchy Key

---

# Fact Revenue

Measures:

- Revenue
- Revenue at Risk

Keys:

- Date Key
- Customer Key
- Location Key
- Tariff Key

---

# Fact External Factors

Measures:

- Weather
- GDP
- Inflation
- Population Growth

Keys:

- Date Key
- Location Key

---

# Fact Forecast

Measures:

- Forecast Value
- Confidence Score
- Variance

Keys:

- Date Key
- Forecast Key
- Location Key

---

# Data Warehouse Principle

Dimensions describe.

Facts measure.

All EPI intelligence is generated from dimension and fact relationships.