# EPI Data Requirements Catalogue

## Purpose

This catalogue defines the business concepts required by each EPI intelligence pillar.

The catalogue defines concepts, not source field names.

Source fields are mapped through configuration and field mapping.

---

# Executive Intelligence

Required Concepts:

- Delivery
- Consumption
- Revenue
- Revenue-at-Risk
- Forecast Outputs
- Geographic Performance

Optional Concepts:

- Customer Growth
- Forecast Confidence

---

# Energy Balance

Required Concepts:

- Energy Delivered
- Energy Consumed
- Revenue

Derived Concepts:

- Variance
- Energy Losses
- Delivery Efficiency

---

# Geographic Intelligence

Required Concepts:

- Geography
- Hierarchy Levels

Preferred Concepts:

- Coordinates
- Customer Counts
- Consumption
- Revenue

Examples:

- Province
- Region
- Town
- Substation
- Latitude
- Longitude

---

# Customer Intelligence

Required Concepts:

- Customer Identifier
- Customer Segment
- Tariff
- Account Status

Preferred Concepts:

- Industry
- Geography

Derived Concepts:

- Customer Growth
- Revenue Contribution
- Customer Behaviour

---

# Forecast Intelligence

Required Concepts:

- Historical Consumption
- Historical Revenue

Required Drivers:

- External Factors

Forecast Outputs:

- Demand Forecast
- Consumption Forecast
- Revenue Forecast
- Customer Growth Forecast

---

# External Factors Intelligence

Required Concepts:

- Weather
- GDP
- Inflation
- Population Growth

Optional Concepts:

- Economic Activity
- Industrial Growth
- Tariff Drivers
- Development Projects

Purpose:

Provide forecasting inputs.

---

# Administration

Required Concepts:

- Client
- Configuration
- Data Source
- Field Mapping
- Validation Rules

---

# Data Integration

Preferred Integration Methods:

1. API Integration
2. Database Connectivity
3. Scheduled Data Feeds

Temporary Support:

1. Excel
2. CSV
3. Flat Files

---

# Configuration Principle

The platform is concept-driven.

Clients provide data using their own structures.

EPI uses configuration and field mapping to translate source data into EPI business concepts.

No client-specific field names are required by the platform.