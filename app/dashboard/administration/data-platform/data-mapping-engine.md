# EPI Data Mapping Engine

## Purpose

Map client-specific data structures to EPI business concepts.

---

# Mapping Principle

Client Fields
        ↓
Field Mapping
        ↓
Business Concepts
        ↓
EPI Intelligence

---

# Customer Mapping

Examples:

CustomerClass
        ↓
Customer Segment

MarketSegment
        ↓
Customer Segment

---

# Tariff Mapping

Examples:

RateCategory
        ↓
Tariff

TariffCode
        ↓
Tariff

---

# Geographic Mapping

Examples:

Region
        ↓
Location

Area
        ↓
Location

Town
        ↓
Location

---

# Hierarchy Mapping

Examples:

OU
Cluster
Region
Zone

        ↓

Hierarchy Levels

---

# Mapping Rules

- One Source Field → One Business Concept
- Multiple Source Fields → One Business Concept
- Derived Business Concepts Supported

---

# Output

Mapped business concepts are stored in the Canonical Data Model.

---

# Success Criterion

No dashboard should depend on source-system field names.