# EPI Data Warehouse Design

## Purpose

Define how EPI stores and serves analytical data.

---

# Layers

## Raw Layer

Purpose:

Store ingested data exactly as received.

Examples:

- Customer Raw Data
- Revenue Raw Data
- Consumption Raw Data
- Weather Raw Data

---

## Standardised Layer

Purpose:

Convert source data into EPI business concepts.

Examples:

CustomerClass
        ↓
Customer Segment

RateCategory
        ↓
Tariff

---

## Warehouse Layer

Purpose:

Store conformed dimensions and facts.

Dimensions:

- Client
- Hierarchy
- Customer
- Location
- Tariff
- Forecast

Facts:

- Consumption
- Revenue
- Forecast
- External Factors

---

## Semantic Layer

Purpose:

Business-friendly access to data.

Examples:

- Revenue by Industry
- Demand by Segment
- Geographic Revenue
- Forecast Accuracy

---

## Intelligence Layer

Purpose:

Generate intelligence products.

Examples:

- Customer Intelligence
- Geographic Intelligence
- Forecast Intelligence
- Executive Intelligence

---

# Data Flow

Source Systems
        ↓

Raw Layer
        ↓

Standardised Layer
        ↓

Warehouse Layer
        ↓

Semantic Layer
        ↓

Intelligence Layer
        ↓

Dashboards

---

# Design Principle

Store once.

Use many times.

All dashboards consume data from common business concepts.