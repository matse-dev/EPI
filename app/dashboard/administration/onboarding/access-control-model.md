# EPI Access Control Model

## Purpose

Control what information users can see based on the client hierarchy.

EPI is a read-only intelligence platform.

Access control limits visibility, not transactions.

---

# Eskom Example

National Executive
    ↓
All Data

OU Executive
    ↓
Own OU

Cluster Executive
    ↓
Own Cluster

CNC Executive
    ↓
Own CNC

Substation Manager
    ↓
Own Substation

---

# Visibility Scope

A user can only see:

- Executive Dashboard
- Energy Balance
- Customer Intelligence
- Geographic Intelligence
- Forecast Intelligence
- External Factors

within the assigned hierarchy scope.

---

# Examples

User:
Gauteng Cluster Manager

Can See:

- Gauteng Cluster Data

Cannot See:

- Western Cape Data
- KZN Data

---

User:
National Executive

Can See:

- All Data

---

# Security Principle

Users are filtered by hierarchy.

Data remains in the same platform.

Visibility changes.

---

# EPI Philosophy

Access Control
        ↓
Hierarchy Scope
        ↓
Dashboard Filters
        ↓
Intelligence Outputs