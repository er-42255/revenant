# Wraith Refills

A pharmacy refill tracker that detects recurring medications and predicts run-out dates.

## Features

- **Pharmacy CSV upload:** parse date, medication name, days' supply
- **Cadence detection:** learn refill patterns from history
- **Timing anomalies:** flag late refills (after run-out) and early stockpiling (>7 days before run-out)
- **Predicted run-out:** shows when supply will end
- **Reminder export:** `.ics` calendar event 5 days before predicted run-out
- **No network:** all parsing happens client-side; CSP blocks all outbound requests

## Usage

1. Drop a pharmacy refill history CSV or click to browse
2. Map columns: date, medication name, days' supply
3. See each medication as a "grave" with run-out date and findings
4. Click "lay to rest" on any medication to export a calendar reminder

## CSV Format

```
Date,Medication,Days Supply
01/15/2026,"Aspirin",30
02/14/2026,"Aspirin",30
01/10/2026,"Lisinopril",90
```

Supported date formats: MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD (auto-detected).

## Sample Data

Click "Try sample" to load synthetic fictional medication data.

## Not medical advice

This app is for personal tracking only and does not provide medical guidance. Always consult a pharmacist or doctor about medication refill timing.

## Privacy

Files never leave your device. The app contains a CSP that blocks all network requests.

