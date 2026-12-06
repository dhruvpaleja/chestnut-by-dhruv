# Chestnut's ledger, running live (concept)
Unsolicited concept by Dhruv Paleja, not affiliated with Chestnut.

Live: https://chestnut-by-dhruv.chindhru.workers.dev

A working version of the commission ledger that Adam Rosenthal describes in Chestnut's "How We Calculate": every commission is a ledger entry, with a chart of accounts, double entry, and debt tracked per policy and rolled up the hierarchy.

What it does:
- One sample life policy and three producers (writing agent, manager, agency). Each gets an advance; earnings repay it; at lapse the unearned advance becomes a chargeback.
- A retro contract change (manager 95% to 100%, effective month 1, entered in month 4) posts reversing and true-up entries instead of editing history.
- A month scrubber rebuilds every balance from the journal, rolls it up to the agency and carrier, and checks debits = credits and cash paid = earned + advance debt + charged back.

The ledger engine is `site/src/ledger.js`. The page is built in Chestnut's own system (Chestnut Sans hotlinked from chestnutai.com, #f4f1ed / #281305 / #873b15), with Vite, React, Tailwind 4, framer-motion and lenis.

```
cd site && npm install && npm run build
```

Toy rules and sample data, built from the public article only. The logo, font, product screens, team photo and article belong to Chestnut.
