# EPI Staging Layer Design

## Purpose

Temporarily store and validate incoming data before it enters the canonical model.

---

# Responsibilities

- Raw data ingestion
- Schema validation
- Data quality checks
- Duplicate detection
- Error handling

---

# Staging Areas

## Customer Staging

Data:

- Customers
- Segments
- Industries
- Status

---

## Consumption Staging

Data:

- Consumption
- Demand
- Meter Data

---

## Revenue Staging

Data:

- Revenue
- Billing
- Collections

---

## Geographic Staging

Data:

- Locations
- GIS
- Hierarchies

---

## External Factors Staging

Data:

- Weather
- GDP
- Inflation
- Population Growth

---

# Processing Flow

Source
    ↓

Raw Staging
    ↓

Validation
    ↓

Standardisation
    ↓

Business Concepts
    ↓

Canonical Data Model

---

# Validation Checks

- Mandatory Fields
- Data Types
- Date Formats
- Duplicate Records
- Hierarchy Mapping
- Customer Mapping

---

# Error Handling

Rejected Records
        ↓
Exception Queue
        ↓
Review
        ↓
Reprocessing