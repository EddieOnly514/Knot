# Sumo queries for the Kane loop

Kane CLI usage lands in Sumo under `_sourceCategory=prod_credit_transactions`, one row per model call, with `source=kane-cli`, `user_id`, `entity_type`, `entity_id` (the Kane session id) and `transaction_amount` (credits).

Credits and model calls per session over a window (match `entity_id` to `session_id` in `kane/runs/<cycle>/*.ndjson`):

```
_sourceCategory=prod_credit_transactions "\"user_id\":\"3642167\""
| json "source","entity_type","entity_id","transaction_amount"
| where source="kane-cli"
| sum(transaction_amount) as credits, count as llm_calls by entity_id
| sort by credits desc
```

Spend over time (5-minute buckets), to line up against cycle stages:

```
_sourceCategory=prod_credit_transactions "\"user_id\":\"3642167\""
| json "source","transaction_amount"
| where source="kane-cli"
| timeslice 5m
| sum(transaction_amount) as credits by _timeslice
| sort by _timeslice
```

Note: every row so far has `entity_type=test`, including extraction, design, evolve and reconcile, so the ledger can't separate test design spend from test execution spend.
