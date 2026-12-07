# EPI Implementation Guide

## Purpose

This guide describes the internal implementation and onboarding process for new EPI clients.

---

# Step 1: Client Registration

Create a new client profile.

Required:

- Client Name
- Client Type
- Technical Contact
- Business Contact

Examples:

- Eskom
- Municipality
- IPP
- Utility

---

# Step 2: Hierarchy Configuration

Configure the business hierarchy.

Examples:

Eskom:
- OU
- Cluster
- CNC
- Substation

Municipality:
- Municipality
- Region
- Town
- Substation

Source:

Administration
→ Configuration
→ Hierarchy Configuration

---

# Step 3: Customer Configuration

Configure customer business concepts.

Map source fields to EPI concepts.

Examples:

CustomerClass
→ Customer Segment

RateCategory
→ Tariff

AccountState
→ Account Status

Source:

Administration
→ Configuration
→ Customer Configuration

---

# Step 4: Tariff Configuration

Configure tariff classifications.

Examples:

Residential
Commercial
Industrial
Municipal

Map client tariff structures to EPI tariff concepts.

Source:

Administration
→ Configuration
→ Tariff Configuration

---

# Step 5: External Factors Configuration

Configure:

- Weather Sources
- GDP Sources
- Inflation Sources
- Population Sources
- Tariff Sources

Source:

Administration
→ Configuration
→ External Factors Configuration

---

# Step 6: Data Source Registration

Register source systems.

Examples:

- Billing Systems
- Metering Systems
- GIS Systems
- Revenue Systems
- Data Warehouses
- APIs

Source:

Administration
→ Data Governance
→ Data Source Registry

---

# Step 7: Field Mapping

Map client fields to EPI business concepts.

Examples:

Town
→ Town

CustomerClass
→ Customer Segment

TariffType
→ Tariff

Source:

Administration
→ Data Governance
→ Field Mapping

---

# Step 8: Data Validation

Validate:

- Customer Data
- Revenue Data
- Consumption Data
- Geographic Data
- Tariff Data

Source:

Administration
→ Data Governance
→ Data Validation

---

# Step 9: Forecast Model Enablement

Enable forecasting inputs.

Sources:

- Historical Consumption
- Historical Revenue
- Customer Data
- Weather Data
- GDP Data
- Inflation Data
- Population Data

Forecast Outputs:

- Demand Forecast
- Consumption Forecast
- Revenue Forecast
- Customer Growth Forecast

---

# Step 10: Go Live

Activate:

- Executive Dashboard
- Energy Balance
- Geographic Intelligence
- Customer Intelligence
- Forecast Intelligence
- External Factors Intelligence

---

# Guiding Principle

EPI does not require specific client field names.

Clients map their data structures to EPI business concepts through configuration and field mapping.

No platform code changes should be required when onboarding a new client.