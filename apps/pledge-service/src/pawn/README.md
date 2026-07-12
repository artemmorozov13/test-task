# Pawn Business Rules

This module implements the pawnshop "pledge / redemption" flow.

## Redemption Calculation

Redemption amount is:

```text
principal amount + base interest + overdue interest
```

Base interest is charged once for the whole base period:

```text
principal amount * base interest rate / 100
```

The overdue rate is interpreted as a daily percentage rate:

```text
principal amount * overdue daily interest rate / 100 * overdue days
```

If `tariff.overduePeriodDays` is `null`, overdue is unlimited. If it is set,
redemption after that overdue window is rejected with `INVALID_REDEMPTION_DATE`.

## Dates

Only calendar dates are used. Time of day does not affect overdue days.

`basePeriodEndDate = createdDate + tariff.basePeriodDays`.

The end date is included in the base period. Redemption on the end date has `0`
overdue days. The first calendar day after the end date is `1` overdue day.

Redemption before the pledge creation date is rejected with
`INVALID_REDEMPTION_DATE`.

## Money

Money is calculated with integer kopecks and scaled decimal rates, not binary
floating point numbers.

Rounding rule: mathematical half-up rounding to the nearest kopeck.

Base interest and overdue interest are rounded separately to kopecks first, then
the rounded amounts are added to the principal amount.

## Duplicate Redemption Protection

Redemption is executed in a database transaction with a pessimistic lock on the
pledge row. The `pawn_redemptions.pledge_id` column is also unique. A second
redemption attempt returns `PLEDGE_ALREADY_REDEEMED`.
