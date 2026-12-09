# Test skip registry

A named human owns this file. Each row justifies one skipped test. An agent never adds, edits or
removes a row.

The PR quality gate reads it in its test-integrity step (Workflow 05 step 3). With no rows, the
registry justifies no skip, so the gate passes only when the test run skips no test.

Write each row with a real owner, a ticket or requirement id, a real expiry date and one category:
`flaky-quarantine`, `external-dependency`, `wip-behind-flag`, `platform-specific` or
`deprecated-pending-removal`.

| Test ID | Reason | Owner | Ticket/REQ | Expiry (YYYY-MM-DD) | Category |
|---------|--------|-------|------------|---------------------|----------|
