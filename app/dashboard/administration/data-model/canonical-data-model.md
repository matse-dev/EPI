# EPI Canonical Data Model

## Purpose

Define the core business entities used across the EPI platform.

The model is independent of client source systems.

Source fields are mapped into these entities.

---

# Client

Represents an onboarded organisation.

Examples:

- Eskom
- Municipality
- IPP
- Utility

Key Attributes:

- Client ID
- Client Name
- Client Type

---

# Hierarchy

Represents organisational or geographic structures.

Examples:

- OU
- Cluster
- Region
- Town
- Zone

Key Attributes:

- Hierarchy ID
- Hierarchy Name
- Parent Hierarchy
- Hierarchy Level

---

# Customer

Represents a customer account or service point.

Key Attributes:

- Customer ID
- Customer Segment
- Industry
- Account Status
- Tariff

---

# Location

Represents a geographic area.

Key Attributes:

- Province
- Region
- Town
- Coordinates

---

# Tariff

Represents pricing structures.

Key Attributes:

- Tariff ID
- Tariff Name
- Tariff Category

---

# Consumption

Represents energy usage.

Key Attributes:

- Date
- Consumption Value
- Peak Demand
- Customer ID
- Location ID

---

# Revenue

Represents financial performance.

Key Attributes:

- Revenue Amount
- Revenue Category
- Customer ID
- Location ID

---

# External Factor

Represents external influences.

Examples:

- Weather
- GDP
- Inflation
- Population Growth
- Tariff Changes

Key Attributes:

- Factor Name
- Date
- Value

---

# Forecast Driver

Represents variables used to produce forecasts.

Examples:

- Weather
- GDP
- Inflation
- Population Growth
- Tariff Changes

---

# Forecast

Represents forecast outputs.

Examples:

- Demand Forecast
- Consumption Forecast
- Revenue Forecast
- Customer Growth Forecast

Key Attributes:

- Forecast Type
- Forecast Date
- Forecast Value
- Confidence Score

---

# Key Relationships

Customer
    ↓
Consumption

Customer
    ↓
Revenue

Location
    ↓
Consumption

Location
    ↓
Revenue

External Factors
    ↓
Forecast Drivers

Forecast Drivers
    ↓
Forecast Outputs