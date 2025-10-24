# Data Scorecard - Quick Start Guide

## What Just Happened? 🎉

Your **Data Scorecard MVP** is now fully built and running! The application successfully detected data quality issues in your sample files.

## Test Results Summary

**Overall Score: 83.8% (RED)** ⚠️

### Issues Detected:

1. ✗ **customer_email_completeness** - 70% (6 missing emails)
2. ✓ **customer_phone_completeness** - 90% (passed)
3. ⚠ **customer_age_accuracy** - 95% (1 person age > 120)
4. ✗ **order_total_accuracy** - 80% (negative value + invalid type)

---

## Running the Application

### Start the Server

```bash
npm start
```

You'll see:
```
╔═══════════════════════════════════════════════════════════╗
║           DATA SCORECARD MVP - SERVER STARTED             ║
║  Port: 3000                                              ║
╚═══════════════════════════════════════════════════════════╝
```

### API Endpoints

#### 1. Run a New Assessment

```bash
curl -X POST http://localhost:3000/api/scorecards/run
```

**Response:**
```json
{
  "run_id": "run_1761237398186",
  "status": "completed",
  "timestamp": "2025-10-23T16:36:38.248Z",
  "duration_ms": 61,
  "overall_score": 83.8,
  "status_color": "RED"
}
```

#### 2. Get All Runs

```bash
curl http://localhost:3000/api/scorecards
```

**Response:**
```json
{
  "count": 1,
  "scorecards": [
    {
      "run_id": "run_1761237398186",
      "timestamp": "2025-10-23T16:36:38.248Z",
      "overall_score": 83.8,
      "status": "RED",
      "checks_passed": 1,
      "checks_failed": 3,
      "duration_ms": 61
    }
  ]
}
```

#### 3. Get Detailed Results

```bash
curl http://localhost:3000/api/scorecards/run_1761237398186
```

**Response includes:**
- Overall score and status
- Detailed breakdown of each check
- Exact records that failed
- Reasons for failures

#### 4. Health Check

```bash
curl http://localhost:3000/api/health
```

---

## Console Output

The application logs all activity to the console with color-coded output:

```
[2025-10-23 09:36:38] info: Starting scorecard run: run_1761237398186
[2025-10-23 09:36:38] info: Loading data from customers: ./data/customers.csv
[2025-10-23 09:36:38] error: Check 'customer_email_completeness' FAILED (70%)
[2025-10-23 09:36:38] info: Check 'customer_phone_completeness' PASSED (90%)
[2025-10-23 09:36:38] warn: Check 'customer_age_accuracy' FAILED (95%)
[2025-10-23 09:36:38] error: Overall Score: 83.8% (RED)
[2025-10-23 09:36:38] info: Scorecard run completed in 61ms
```

---

## Customizing Your Checks

Edit `config.yaml` to add your own validation rules:

```yaml
checks:
  - name: my_custom_check
    source: customers
    type: completeness
    field: my_field
    null_threshold: 0.05  # Max 5% nulls allowed
    description: "My custom validation"
```

### Check Types

#### Completeness Check
```yaml
- name: email_check
  type: completeness
  field: email
  null_threshold: 0.05  # 5% max nulls
```

#### Accuracy Check (Range)
```yaml
- name: age_check
  type: accuracy
  field: age
  data_type: integer
  min_value: 0
  max_value: 120
```

#### Accuracy Check (Type Only)
```yaml
- name: amount_check
  type: accuracy
  field: amount
  data_type: number
  min_value: 0
```

---

## Adding Your Own Data

### 1. Add CSV File

```bash
# Place your CSV in data/ directory
cp mydata.csv data/
```

### 2. Add JSON File

```bash
# Place your JSON array in data/ directory
cp mydata.json data/
```

### 3. Update config.yaml

```yaml
data_sources:
  - name: mydata
    type: csv  # or json
    path: ./data/mydata.csv

checks:
  - name: mydata_validation
    source: mydata
    type: completeness
    field: important_field
    null_threshold: 0.10
```

### 4. Restart Server

```bash
# Stop server (Ctrl+C)
# Start again
npm start
```

---

## Project Structure

```
data-scorecard-mvp/
├── config.yaml              ← Configure your checks here
├── data/                    ← Put your CSV/JSON files here
│   ├── customers.csv
│   └── orders.json
├── src/                     ← Application code
│   ├── config/
│   ├── readers/
│   ├── checks/
│   ├── scoring/
│   ├── alerts/
│   ├── storage/
│   ├── api/
│   ├── engine.js
│   └── index.js
├── package.json
└── README.md
```

---

## What's Working

✅ File-based configuration (YAML)
✅ CSV and JSON data sources
✅ Completeness checks (null detection)
✅ Accuracy checks (type & range validation)
✅ Automated scoring (GREEN/YELLOW/RED)
✅ REST API with 4 endpoints
✅ In-memory results storage (last 10 runs)
✅ Color-coded console logging
✅ Detailed error reporting

---

## Scoring Thresholds

Configure in `config.yaml`:

```yaml
scoring:
  thresholds:
    green: 95    # 95-100% = GREEN (Excellent)
    yellow: 85   # 85-94% = YELLOW (Warning)
    red: 0       # 0-84% = RED (Critical)
```

---

## Next Steps

### Immediate Enhancements
1. Add more data sources
2. Create additional checks
3. Adjust thresholds
4. Test with your real data

### Future Features (Beyond MVP)
- Web dashboard UI (using design.md)
- Email/Slack alerts
- Database storage for history
- Scheduled runs
- Advanced checks (duplicates, patterns)
- Multiple file support per source

---

## Troubleshooting

### Server won't start
```bash
# Check if port 3000 is in use
lsof -i :3000

# Use different port
PORT=3001 npm start
```

### File not found errors
- Ensure paths in `config.yaml` are correct
- Use relative paths from project root (e.g., `./data/file.csv`)

### Check always fails
- Verify field names match your data exactly
- Check data types in your files
- Review threshold values

---

## Testing with cURL

Run multiple checks to see history:

```bash
# Run 3 assessments
curl -X POST http://localhost:3000/api/scorecards/run
sleep 1
curl -X POST http://localhost:3000/api/scorecards/run
sleep 1
curl -X POST http://localhost:3000/api/scorecards/run

# View all runs
curl http://localhost:3000/api/scorecards
```

---

## Performance

Your current setup processes:
- 20 customer records
- 10 order records
- 4 validation checks
- **In ~60 milliseconds!**

---

## Success! 🎊

Your Data Scorecard MVP is **fully operational** and ready to monitor data quality!

**Need help?** Check `README.md` for detailed documentation.
