# Data Scorecard MVP

## Overview
A minimal viable product focused on core data quality checking with the simplest possible backend implementation - no database, no authentication, file-based configuration and data sources.

## MVP Scope: The Absolute Minimum

### What's INCLUDED in MVP
1. **File-based data sources only** (CSV, JSON)
2. **Basic completeness checks** (null detection, record count)
3. **Basic accuracy checks** (data type validation, range checks)
4. **Simple scoring system** (percentage-based)
5. **File-based configuration** (YAML)
6. **Console/log output for alerts**
7. **REST API** for retrieving scorecard results
8. **In-memory storage** of check results

### What's EXCLUDED from MVP
- ❌ Database (PostgreSQL, MongoDB, etc.)
- ❌ Authentication/Authorization
- ❌ User management
- ❌ Web dashboard/UI
- ❌ Email/Slack/SMS alerts
- ❌ Pipeline integration (Airflow, dbt)
- ❌ Real-time monitoring
- ❌ Historical data storage
- ❌ Multiple data source types
- ❌ Advanced checks (pattern matching, duplicates)
- ❌ Dependencies tracking
- ❌ Resource monitoring

---

## MVP Architecture

```
┌─────────────────┐
│  config.yaml    │  ← Configuration file
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│   Data Scorecard Engine         │
│  ┌──────────────────────────┐   │
│  │  Config Loader           │   │
│  └──────────────────────────┘   │
│  ┌──────────────────────────┐   │
│  │  Data Readers            │   │
│  │  - CSV Reader            │   │
│  │  - JSON Reader           │   │
│  └──────────────────────────┘   │
│  ┌──────────────────────────┐   │
│  │  Check Executors         │   │
│  │  - Completeness Checks   │   │
│  │  - Accuracy Checks       │   │
│  └──────────────────────────┘   │
│  ┌──────────────────────────┐   │
│  │  Score Calculator        │   │
│  └──────────────────────────┘   │
│  ┌──────────────────────────┐   │
│  │  Alert Logger            │   │
│  └──────────────────────────┘   │
│  ┌──────────────────────────┐   │
│  │  In-Memory Results Store │   │
│  └──────────────────────────┘   │
└─────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│   REST API (Express/FastAPI)    │
│  - GET /scorecards              │
│  - GET /scorecards/:id          │
│  - POST /scorecards/run         │
└─────────────────────────────────┘
```

---

## Core Features Detail

### 1. Configuration (YAML-based)

**File: `config.yaml`**
```yaml
data_sources:
  - name: customers
    type: csv
    path: ./data/customers.csv

  - name: orders
    type: json
    path: ./data/orders.json

checks:
  - name: customer_email_completeness
    source: customers
    type: completeness
    field: email
    null_threshold: 0.05  # Max 5% null values allowed

  - name: customer_age_accuracy
    source: customers
    type: accuracy
    field: age
    data_type: integer
    min_value: 0
    max_value: 120

  - name: order_total_accuracy
    source: orders
    type: accuracy
    field: total
    data_type: number
    min_value: 0

scoring:
  thresholds:
    green: 95    # 95-100%
    yellow: 85   # 85-94%
    red: 0       # 0-84%
```

### 2. Data Readers

**Supported Formats:**
- **CSV**: Read using standard CSV parser
- **JSON**: Read using JSON parser (array of objects)

**Functionality:**
- Load file from disk
- Parse into array of records
- Basic error handling for missing/corrupt files

### 3. Check Types

#### Completeness Checks
```javascript
{
  name: "email_completeness",
  type: "completeness",
  field: "email",
  rules: {
    null_threshold: 0.05  // 5% max nulls allowed
  }
}
```
**Validation:**
- Count null/empty/undefined values
- Calculate: `(non_null_count / total_count) * 100`
- Compare against threshold
- Status: PASS if above threshold, FAIL if below

#### Accuracy Checks
```javascript
{
  name: "age_accuracy",
  type: "accuracy",
  field: "age",
  rules: {
    data_type: "integer",
    min_value: 0,
    max_value: 120
  }
}
```
**Validation:**
- Check data type matches
- Validate value is within range
- Calculate: `(valid_count / total_count) * 100`
- Status: PASS if above threshold (default 100%)

### 4. Scoring System

**Score Calculation:**
```
Check Score = (passed_records / total_records) × 100

Overall Score = average(all_check_scores)
```

**Status Assignment:**
- **GREEN**: 95-100%
- **YELLOW**: 85-94%
- **RED**: 0-84%

### 5. Alert System (MVP: Console Only)

**Console Output:**
```
[2025-10-23 10:30:15] WARNING: Check 'customer_email_completeness' FAILED
  - Expected: ≥ 95% complete
  - Actual: 87% complete (2,600/3,000 records)
  - Status: YELLOW
```

**Log Levels:**
- INFO: Check passed
- WARNING: Yellow status
- ERROR: Red status

### 6. REST API Endpoints

#### `POST /scorecards/run`
Trigger a scorecard check run.

**Response:**
```json
{
  "run_id": "run_1698234567",
  "status": "completed",
  "timestamp": "2025-10-23T10:30:15Z",
  "duration_ms": 1250
}
```

#### `GET /scorecards`
Get all scorecard runs (in-memory, last 10 runs).

**Response:**
```json
{
  "scorecards": [
    {
      "run_id": "run_1698234567",
      "timestamp": "2025-10-23T10:30:15Z",
      "overall_score": 92.5,
      "status": "YELLOW",
      "checks_passed": 3,
      "checks_failed": 1
    }
  ]
}
```

#### `GET /scorecards/:run_id`
Get detailed results for a specific run.

**Response:**
```json
{
  "run_id": "run_1698234567",
  "timestamp": "2025-10-23T10:30:15Z",
  "overall_score": 92.5,
  "status": "YELLOW",
  "checks": [
    {
      "name": "customer_email_completeness",
      "type": "completeness",
      "source": "customers",
      "field": "email",
      "score": 87.0,
      "status": "YELLOW",
      "details": {
        "total_records": 3000,
        "valid_records": 2610,
        "invalid_records": 390,
        "threshold": 95.0
      }
    },
    {
      "name": "customer_age_accuracy",
      "type": "accuracy",
      "source": "customers",
      "field": "age",
      "score": 98.5,
      "status": "GREEN",
      "details": {
        "total_records": 3000,
        "valid_records": 2955,
        "invalid_records": 45,
        "threshold": 100.0
      }
    }
  ]
}
```

---

## Tech Stack (Recommended)

### Backend Option 1: Node.js + Express
```
- Node.js 18+
- Express.js (REST API)
- js-yaml (YAML parsing)
- csv-parser (CSV reading)
- Winston (logging)
```

### Backend Option 2: Python + FastAPI
```
- Python 3.10+
- FastAPI (REST API)
- PyYAML (YAML parsing)
- pandas (CSV/data processing)
- pydantic (data validation)
```

---

## File Structure

```
data-scorecard-mvp/
├── config.yaml              # Configuration file
├── data/                    # Sample data files
│   ├── customers.csv
│   └── orders.json
├── src/
│   ├── config/
│   │   └── loader.js        # Load and parse config.yaml
│   ├── readers/
│   │   ├── csv-reader.js    # CSV file reader
│   │   └── json-reader.js   # JSON file reader
│   ├── checks/
│   │   ├── completeness.js  # Completeness check logic
│   │   └── accuracy.js      # Accuracy check logic
│   ├── scoring/
│   │   └── calculator.js    # Score calculation
│   ├── alerts/
│   │   └── logger.js        # Console logger
│   ├── storage/
│   │   └── memory-store.js  # In-memory results storage
│   ├── api/
│   │   └── routes.js        # API endpoints
│   └── index.js             # Main entry point
├── package.json             # Dependencies
└── README.md
```

---

## MVP Development Phases

### Phase 1: Core Engine (Week 1)
- ✅ Config loader (YAML)
- ✅ CSV reader
- ✅ JSON reader
- ✅ Completeness check executor
- ✅ Basic scoring logic
- ✅ Console logging

### Phase 2: API Layer (Week 2)
- ✅ REST API setup (Express/FastAPI)
- ✅ POST /scorecards/run endpoint
- ✅ GET /scorecards endpoint
- ✅ GET /scorecards/:run_id endpoint
- ✅ In-memory storage for last 10 runs

### Phase 3: Extended Checks (Week 3)
- ✅ Accuracy checks (type validation)
- ✅ Accuracy checks (range validation)
- ✅ Enhanced scoring with multiple checks
- ✅ Better error handling

### Phase 4: Polish (Week 4)
- ✅ Comprehensive error handling
- ✅ Input validation
- ✅ Basic tests
- ✅ Documentation
- ✅ Sample data files
- ✅ Docker containerization

---

## Sample Usage

### 1. Start the server
```bash
npm start
# or
python main.py
```

### 2. Run scorecard checks
```bash
curl -X POST http://localhost:3000/scorecards/run
```

### 3. View results
```bash
curl http://localhost:3000/scorecards/run_1698234567
```

### 4. Console output
```
[2025-10-23 10:30:15] INFO: Starting scorecard run: run_1698234567
[2025-10-23 10:30:15] INFO: Loading data from ./data/customers.csv
[2025-10-23 10:30:16] INFO: Running check: customer_email_completeness
[2025-10-23 10:30:16] WARNING: Check 'customer_email_completeness' FAILED (87%)
[2025-10-23 10:30:16] INFO: Running check: customer_age_accuracy
[2025-10-23 10:30:16] INFO: Check 'customer_age_accuracy' PASSED (98.5%)
[2025-10-23 10:30:16] INFO: Overall Score: 92.5% (YELLOW)
[2025-10-23 10:30:16] INFO: Scorecard run completed in 1250ms
```

---

## Success Criteria for MVP

The MVP will be considered successful when it can:

1. ✅ Load configuration from a YAML file
2. ✅ Read CSV and JSON data files
3. ✅ Execute completeness checks (null detection)
4. ✅ Execute accuracy checks (type and range validation)
5. ✅ Calculate scores and assign status (GREEN/YELLOW/RED)
6. ✅ Log results to console
7. ✅ Expose REST API with 3 endpoints
8. ✅ Store last 10 runs in memory
9. ✅ Process a sample dataset with 4 checks in under 5 seconds
10. ✅ Run without requiring database or authentication

---

## Post-MVP Enhancements

Once MVP is validated, add:
- File-based alert outputs (JSON/CSV reports)
- Record count validation checks
- Multiple file support per data source
- Scheduled runs (cron-like)
- Additional data formats (Parquet, XML)
- Configuration validation
- Better error messages
- Performance metrics

---

## Getting Started

1. **Create sample data files**
   - `data/customers.csv`
   - `data/orders.json`

2. **Create `config.yaml`** with your checks

3. **Install dependencies**
   ```bash
   npm install
   # or
   pip install -r requirements.txt
   ```

4. **Run the application**
   ```bash
   npm start
   ```

5. **Test the API**
   ```bash
   curl -X POST http://localhost:3000/scorecards/run
   ```

---

## Why This MVP?

This MVP focuses on:
- **Speed to market**: Can be built in 3-4 weeks
- **Core value**: Demonstrates the essential data quality checking
- **No complexity**: No database setup, no auth system
- **Easy testing**: Just drop CSV/JSON files and configure YAML
- **Foundation**: Easy to extend with more features later
- **Portable**: Runs anywhere with Node.js/Python
- **Zero infrastructure**: No external dependencies
