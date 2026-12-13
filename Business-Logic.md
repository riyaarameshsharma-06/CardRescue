# CardRescue — Business Logic & Decision Engine

## 1. Objective

Define a transparent, rule-based retention decision engine that recommends personalized customer retention actions while protecting credit card portfolio profitability.

## 2. Input Parameters

| Parameter | Description |
|---|---|
| Market | India or UAE |
| Currency | INR or AED |
| Card Type | Customer's existing card proposition |
| Monthly Spend | Average monthly eligible card expenditure |
| Annual Fee | Annual card membership fee |
| Customer Tenure | Duration of customer relationship |
| Usage Frequency | Customer engagement indicator |
| Net Transaction Revenue Rate | Assumed net transaction-related revenue percentage |
| Other Eligible Revenue | Additional attributable annual revenue |
| Annual Reward Cost | Estimated annual rewards expenditure |
| Servicing Cost | Estimated annual operational expenditure |
| Other Attributable Costs | Funding, risk and other relevant costs |
| Cancellation Reason | Customer's reason for requesting closure |
| Repayment Status | Regular, overdue or financial difficulty |
| Previous Retention Offers | Historical incentive information |
| Minimum Contribution | Configurable commercial threshold |
| Retention Probability | Illustrative probability with and without an offer |

## 3. Financial Calculation Rules

### BR-01 — Annual Spend

Annual Spend = Monthly Spend × 12

### BR-02 — Transaction Revenue

Transaction Revenue = Annual Spend × Net Transaction Revenue Rate

### BR-03 — Annual Revenue

Annual Revenue = Transaction Revenue + Annual Fee + Other Eligible Revenue

### BR-04 — Annual Customer Contribution

Annual Customer Contribution = Annual Revenue − Annual Reward Cost − Servicing Cost − Other Attributable Costs

### BR-05 — Annual Fee Waiver Cost

Waiver Cost = Annual Fee × Waiver Percentage

### BR-06 — Post-Offer Contribution

Post-Offer Contribution = Annual Customer Contribution − Incremental Retention Offer Cost

### BR-07 — Expected Incremental Retention Value

Expected Incremental Retention Value =

(Retention Probability With Offer × Post-Offer Contribution)

− (Retention Probability Without Offer × Annual Customer Contribution)

This simplified one-year model assumes the offer cost is incurred when the customer is retained. Production models must account for actual incentive redemption, timing, costs and retention outcomes.

## 4. Customer Value Segmentation

Customer segmentation will be based on estimated annual contribution.

| Segment | Illustrative UAE Threshold | Illustrative India Threshold |
|---|---|---|
| High Value | AED 1,000 and above | INR 5,000 and above |
| Medium Value | AED 300 to below 1,000 | INR 1,500 to below 5,000 |
| Low Value | AED 0 to below 300 | INR 0 to below 1,500 |
| Negative Contribution | Below AED 0 | Below INR 0 |

Thresholds are fictional, configurable assumptions and do not represent actual banking policies.

## 5. Retention Offer Catalogue

| Offer ID | Retention Action | Estimated Incremental Cost |
|---|---|---|
| OF-01 | 25% annual fee waiver | Annual Fee × 25% |
| OF-02 | 50% annual fee waiver | Annual Fee × 50% |
| OF-03 | 100% annual fee waiver | Annual Fee × 100% |
| OF-04 | Targeted cashback | Expected incremental cashback cost |
| OF-05 | Bonus reward points | Estimated reward redemption cost |
| OF-06 | Alternative card proposition | Estimated migration and financial impact |
| OF-07 | Service recovery | Relevant incremental servicing cost |
| OF-08 | Financial assistance referral | Subject to applicable servicing policy |
| OF-09 | Proceed with cancellation | No discretionary retention incentive |

## 6. Decision Rules

### DR-01 — Cancellation Reason Mapping

Retention actions must address the customer's stated cancellation reason.

### DR-02 — Profitability Check

Discretionary monetary offers must meet the configured minimum post-offer contribution threshold.

### DR-03 — Incremental Value Check

Expected incremental retention value must be greater than zero for discretionary monetary offers.

### DR-04 — Offer Optimization

Evaluate eligible offers and recommend the option with the highest expected incremental retention value, subject to customer relevance and policy constraints.

### DR-05 — Previous Offer Check

Customers who have recently received retention incentives must be assessed against configurable repeat-offer restrictions.

### DR-06 — Financial Difficulty

Customers experiencing financial difficulty must not receive inappropriate spend-based incentives.

Prioritize suitable financial assistance and servicing options.

### DR-07 — Service Complaints

Service complaints must be addressed through the appropriate complaint resolution process, regardless of customer profitability.

### DR-08 — Negative Contribution

Do not recommend discretionary monetary incentives that fail commercial eligibility requirements.

Suitable non-monetary alternatives may be considered.

### DR-09 — Customer Choice

Customers must be able to decline any retention offer and proceed with cancellation without unnecessary friction.

### DR-10 — Market Configuration

All monetary inputs, offer costs and contribution thresholds must use the selected market currency.

No automatic currency conversion is required for the MVP.

## 7. Cancellation Reason Mapping

| Cancellation Reason | Candidate Actions |
|---|---|
| High annual fee | Partial or full fee waiver, alternative card |
| Unattractive rewards | Targeted cashback, bonus points, alternative card |
| Better competitor proposition | Suitable alternative card or relevant incentive |
| Low card usage | Relevant engagement offer |
| Poor customer service | Service recovery |
| Multiple credit cards | Suitable alternative or cancellation |
| Financial difficulty | Financial assistance referral |
| No longer requires card | Proceed with cancellation |

## 8. Sample Business Scenario

### Customer Profile

- Market: UAE
- Monthly Spend: AED 8,000
- Annual Fee: AED 750
- Net Transaction Revenue Rate: 0.8%
- Annual Reward Cost: AED 300
- Servicing Cost: AED 150
- Other Attributable Costs: AED 200
- Cancellation Reason: High Annual Fee

### Financial Assessment

| Metric | Amount |
|---|---:|
| Annual Spend | AED 96,000 |
| Transaction Revenue | AED 768 |
| Annual Fee Revenue | AED 750 |
| Total Annual Revenue | AED 1,518 |
| Total Annual Costs | AED 650 |
| Annual Customer Contribution | AED 868 |

### Retention Offer Comparison

| Offer | Offer Cost | Post-Offer Contribution |
|---|---:|---:|
| 25% Fee Waiver | AED 187.50 | AED 680.50 |
| 50% Fee Waiver | AED 375 | AED 493 |
| 100% Fee Waiver | AED 750 | AED 118 |

### Expected Incremental Value Comparison

Assume a 20% retention probability without an offer.

| Offer | Assumed Retention Probability | Expected Incremental Value |
|---|---:|---:|
| 25% Fee Waiver | 45% | AED 132.63 |
| 50% Fee Waiver | 70% | AED 171.50 |
| 100% Fee Waiver | 90% | -AED 67.40 |

### Recommended Action

Offer a 50% annual fee waiver, assuming all other eligibility and customer protection requirements are satisfied.

Under these illustrative assumptions, the 50% waiver generates the highest expected incremental retention value.

The full waiver is not recommended because its expected incremental retention value is negative.

## 9. Validation Rules

- Monthly spend cannot be negative.
- Annual fees and cost inputs cannot be negative.
- Retention probabilities must be between 0% and 100%.
- Fee waiver percentages cannot exceed 100%.
- Cancellation reason must be selected.
- Currency must match the selected market.
- Invalid or missing mandatory inputs must prevent assessment.
- Financial difficulty scenarios must suppress inappropriate spend incentives.

## 10. Decision Engine Output

The application will display:

- Annual spend.
- Estimated annual revenue.
- Estimated annual customer contribution.
- Customer value segment.
- Eligible retention offers.
- Recommended retention action.
- Estimated offer cost.
- Post-offer contribution.
- Expected incremental retention value.
- Recommendation explanation.
- Simulated customer decision.

## 11. MVP Limitations

- The decision engine is rule-based rather than machine learning-based.
- All commercial assumptions are illustrative.
- Retention probabilities are not derived from historical customer data.
- No live banking integrations are included.
- Customer lifetime value beyond the one-year assessment period is not modelled.
- Production deployment requires commercial, technical, regulatory and risk validation.

---

Designed by Riya Sharma

Independent Product Innovation Project
