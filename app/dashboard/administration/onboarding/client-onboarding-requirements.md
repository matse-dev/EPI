# EPI Client Onboarding Requirements

## Purpose

This document defines the minimum information and access required to onboard a client onto the Energy Performance Intelligence (EPI) platform.

---

# 1. Hierarchy Requirements

The client must provide the hierarchy used to organise energy information.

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

Required:
- Hierarchy levels
- Hierarchy descriptions
- Hierarchy relationships

---

# 2. Customer Data Requirements

Required fields:

- Customer Identifier
- Customer Category / Segment
- Tariff
- Account Status

Preferred fields:

- Industry
- Province
- Town
- Connection Type

Examples:

- CustomerSegment
- CustomerClass
- MarketSegment
- CustomerType

---

# 3. Consumption Data Requirements

Required:

- Date
- Customer or Meter Identifier
- Consumption Value

Preferred:

- Time-of-use information
- Peak Demand
- Maximum Demand

---

# 4. Revenue Data Requirements

Required:

- Revenue Amount
- Billing Period
- Customer Identifier

Preferred:

- Revenue Category
- Collection Status
- Outstanding Amount

---

# 5. Geographic Data Requirements

Required:

- Province
- Town

Preferred:

- Latitude
- Longitude

Optional:

- GIS layers
- Shape files
- Network geometry

---

# 6. Asset Data Requirements

Required for future intelligence capabilities.

Examples:

- Asset Identifier
- Asset Type
- Asset Location

Examples:

- Substations
- Feeders
- Transformers
- Meters

---

# 7. Tariff Data Requirements

Required:

- Tariff Code
- Tariff Description

Preferred:

- Tariff Category
- Pricing Structure
- Time-of-use Rates

---

# 8. External Factors Requirements

Examples:

- Weather Sources
- Population Statistics
- Economic Indicators
- GDP Information
- Inflation Information
- Regulatory Tariff Information

---

# 9. Integration Requirements

Preferred integration methods:

1. API Integration
2. Database Connectivity
3. Scheduled Data Feeds

Temporary onboarding methods:

1. Excel
2. CSV
3. Flat Files

---

# 10. Security Requirements

Client must identify:

- Data Owners
- System Owners
- Security Contacts
- Technical Contacts

---

# Outcome

Upon successful onboarding the client will have access to:

- Executive Intelligence
- Energy Balance
- Geographic Intelligence
- Customer Intelligence
- Forecast Intelligence
- External Factors Intelligence