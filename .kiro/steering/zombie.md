---
inclusion: fileMatch
fileMatchPattern: ["apps/zombie-subscriptions/**"]
---

# Zombie Subscriptions — app steering

- **Input:** a bank or card statement CSV. The user maps three columns (date, description, amount) and picks the date format when it is ambiguous. Only debits (money out) count. The amount sign convention is chosen in the mapping step: "debits are negative" or "debits are positive".
- **Normaliser:** uppercase. Strip leading payment-rail prefixes (`POS `, `ACH `, `DEBIT `, `CARD `, `SQ *`, `PAYPAL *`, `GOOGLE *`, `APPLE.COM/BILL`, `AMZN MKTP`). Strip trailing reference numbers, dates and city/state codes. Collapse whitespace. It must be idempotent.
- **Rules → findings:**
  - `price-creep`: the latest amount is ≥ 5% above the first in the series. Copy: "This zombie got hungrier: +N%".
  - `risen-from-trial`: the first amount is ≤ 1.00 and a later amount is ≥ 3× the first. Copy: "Rose from a free trial on <date>".
  - `duplicate-haunting`: two series with similar keys (edit distance ≤ 2) and the same cadence. Copy: "Two graves, one zombie?"
- **Toll:** annual cost = median amount × periods per year. Series with `stability` below 0.8 (amounts vary a lot) are shown as "irregular" and sorted after stable ones. The "still alive — keep" action removes a series (for example rent) from the toll.
- Quote only the C+R Research 2022 figures from product.md.
- **Lay to rest:** a generic cancellation checklist (find it in your account or app store subscriptions → cancel → save the confirmation → check the next statement). Plus a downloadable reminder `.ics` event dated 3 days before the predicted next charge, made with the skeleton's ICS writer. Never invent merchant-specific steps.
- **Skin:** rot green `#7bd88f` on grave-dirt brown `#1d1712`. Shambling idle animation at 0.5 Hz, none under reduced motion.
