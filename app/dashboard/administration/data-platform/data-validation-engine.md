# EPI Data Validation Engine

## Purpose

Validate data quality before data enters the Canonical Data Model.

---

# Validation Categories

## Completeness

Checks:

- Required Fields
- Required Relationships
- Missing Values

Examples:

- Customer ID exists
- Date exists
- Consumption exists

---

## Accuracy

Checks:

- Valid Data Formats
- Valid Data Types
- Valid Business Values

Examples:

- Dates
- Numbers
- Status Values

---

## Consistency

Checks:

- Customer Mapping
- Hierarchy Mapping
- Tariff Mapping

Examples:

Customer Segment values are consistent.

---

## Uniqueness

Checks:

- Duplicate Customers
- Duplicate Revenue Records
- Duplicate Consumption Records

---

## Referential Integrity

Checks:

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

---

# Validation Outcomes

## Passed

Data enters Canonical Data Model.

---

## Warning

Data accepted but flagged.

---

## Failed

Data moved to Exception Queue.

---

# Quality Metrics

- Completeness %
- Accuracy %
- Consistency %
- Duplicate Rate %

---

# Strategic Principle

Low-quality data must never drive intelligence outputs.