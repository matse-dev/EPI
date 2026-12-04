# EPI Master Data Model

## Purpose

Define the master entities that remain stable across all clients.

---

# Client Master

Examples:

- Eskom
- Municipality
- IPP
- Utility

Master Keys:

- Client ID

---

# Hierarchy Master

Master Keys:

- Hierarchy ID
- Hierarchy Level

Examples:

- OU
- Region
- Town
- Zone

---

# Customer Master

Master Keys:

- Customer ID

Business Attributes:

- Segment
- Industry
- Tariff
- Status

---

# Location Master

Master Keys:

- Location ID

Business Attributes:

- Province
- Region
- Town

Optional:

- Latitude
- Longitude

---

# Tariff Master

Master Keys:

- Tariff ID

Business Attributes:

- Tariff Category
- Tariff Name

---

# External Factor Master

Master Keys:

- Factor ID

Examples:

- Weather
- GDP
- Inflation
- Population Growth
- Tariff Changes

---

# Forecast Master

Master Keys:

- Forecast ID

Business Attributes:

- Forecast Type
- Forecast Date
- Confidence Score