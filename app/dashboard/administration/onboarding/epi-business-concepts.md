# EPI Business Concepts

## Purpose

This document defines the standard business concepts used throughout the Energy Performance Intelligence (EPI) platform.

Clients do not need to use these field names in their source systems.

Client field names are mapped to EPI business concepts through configuration and field mapping.

---

# Guiding Principle

Client Fields
        ↓
Field Mapping
        ↓
EPI Business Concepts
        ↓
Dashboards and Intelligence

---

# Hierarchy Concepts

Level 1
Level 2
Level 3
Level 4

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

Utility:
- Area
- Zone
- Network
- Substation

---

# Customer Concepts

Customer Identifier

Examples:
- Account Number
- Customer Number
- Customer ID

Customer Segment

Examples:
- CustomerClass
- CustomerType
- MarketSegment

Industry

Examples:
- Mining
- Manufacturing
- Retail
- Government
- Agriculture

Account Status

Examples:
- Active
- Inactive
- Suspended
- Pending

---

# Tariff Concepts

Tariff

Examples:
- TariffCode
- TariffCategory
- RatePlan
- Pricing Structure

---

# Geographic Concepts

Province

Town

Region

Geographic Coordinates

Examples:
- Latitude
- Longitude

---

# Consumption Concepts

Consumption

Examples:
- kWh
- MWh
- GWh

Peak Demand

Maximum Demand

Time-of-Use Consumption

---

# Revenue Concepts

Revenue

Revenue Category

Revenue-at-Risk

Outstanding Amount

Collection Performance

---

# Forecast Concepts

Demand Forecast

Consumption Forecast

Revenue Forecast

Customer Growth Forecast

Forecast Accuracy

Forecast Confidence

Forecast Variance

---

# External Factors Concepts

Weather

GDP

Inflation

Population Growth

Tariff Changes

Economic Activity

Industrial Growth

Development Projects

---

# Asset Concepts

Future capability.

Examples:

Substation

Feeder

Transformer

Meter

Asset Location

Asset Category

---

# Intelligence Concepts

Executive Intelligence

Energy Balance

Geographic Intelligence

Customer Intelligence

Forecast Intelligence

External Factors Intelligence

---

# Configuration Principle

The EPI platform must never depend on client-specific field names.

All source fields are mapped to EPI business concepts through:

- Hierarchy Configuration
- Customer Configuration
- Tariff Configuration
- External Factors Configuration
- Field Mapping