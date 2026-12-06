/* A small double-entry commission ledger, shaped after Chestnut's "How We Calculate".
   Toy numbers and simplified rules: no persistency bonuses, no proration. */
export const PRODUCERS = [
  { id: "chris", name: "Chris Hernandez", short: "Chris", role: "Writing agent", lvl: 80, retroLvl: 80, parent: "dana" },
  { id: "dana", name: "Dana Lee", short: "Dana", role: "Manager", lvl: 95, retroLvl: 100, parent: "north" },
  { id: "north", name: "Northside Agency", short: "Northside", role: "Agency (MGA)", lvl: 105, retroLvl: 105, parent: null },
];
export const ACC = { cash: "Cash", adv: "Advanced commissions", exp: "Earned commissions", cb: "Chargebacks receivable" };
export const RETRO_MONTH = 4;
const r2 = (x) => Math.round(x * 100) / 100;

export function overrides(key) {
  let prev = 0;
  const o = {};
  for (const p of PRODUCERS) { o[p.id] = Math.max(0, p[key] - prev); prev = Math.max(prev, p[key]); }
  return o;
}

export function runLedger({ premium = 2400, adv = 9, lapse = 5, retro = false } = {}) {
  const oOld = overrides("lvl"), oNew = overrides("retroLvl");
  const E = [];
  let seq = 0;
  const debt = Object.fromEntries(PRODUCERS.map((p) => [p.id, 0]));
  const post = (m, who, what, dr, cr, amt, kind) => {
    amt = r2(amt);
    if (amt > 0) E.push({ id: seq++, m, who, what, dr, cr, amt, kind });
  };
  const earn = (m, who, amt, what) => {
    const fromDebt = r2(Math.min(amt, debt[who]));
    if (fromDebt > 0) { post(m, who, `${what}, against advance`, "exp", "adv", fromDebt, "earn"); debt[who] = r2(debt[who] - fromDebt); }
    const cash = r2(amt - fromDebt);
    if (cash > 0) post(m, who, `${what}, paid`, "exp", "cash", cash, "earn");
  };
  const paidMonths = lapse > 0 ? lapse : 12;
  for (const p of PRODUCERS) {
    const a = r2((premium * oOld[p.id]) / 100 / 12 * adv);
    if (a > 0) { post(0, p.id, `Advance, ${adv} month${adv === 1 ? "" : "s"}`, "adv", "cash", a, "advance"); debt[p.id] = a; }
  }
  for (let m = 1; m <= 12; m++) {
    for (const p of PRODUCERS) {
      if (retro && m === RETRO_MONTH) {
        const covered = Math.min(RETRO_MONTH - 1, paidMonths);
        const d = r2((premium * (oNew[p.id] - oOld[p.id])) / 100 / 12 * covered);
        if (d > 0) earn(m, p.id, d, `Retro true-up, months 1–${covered}`);
        else if (d < 0) { post(m, p.id, `Retro reversal, months 1–${covered}`, "adv", "exp", -d, "retro"); debt[p.id] = r2(debt[p.id] - d); }
      }
      if (m <= paidMonths) {
        const rate = retro && m >= RETRO_MONTH ? oNew[p.id] : oOld[p.id];
        earn(m, p.id, (premium * rate) / 100 / 12, `Month ${m} premium`);
      }
      if (lapse > 0 && m >= lapse && debt[p.id] > 0) {
        post(m, p.id, m === lapse ? "Lapse: unearned advance charged back" : "Retro debt charged back", "cb", "adv", debt[p.id], "chargeback");
        debt[p.id] = 0;
      }
    }
  }
  return { entries: E, oOld, oNew };
}

export function balances(entries, upto) {
  const b = Object.fromEntries(PRODUCERS.map((p) => [p.id, { paid: 0, earned: 0, debt: 0, charged: 0 }]));
  let dr = 0, cr = 0;
  for (const e of entries) {
    if (e.m > upto) continue;
    const x = b[e.who];
    dr += e.amt; cr += e.amt;
    const apply = (acc, s) => {
      if (acc === "cash") x.paid -= s * e.amt;
      if (acc === "exp") x.earned += s * e.amt;
      if (acc === "adv") x.debt += s * e.amt;
      if (acc === "cb") x.charged += s * e.amt;
    };
    apply(e.dr, 1); apply(e.cr, -1);
  }
  const add = (a, c) => ({ paid: a.paid + c.paid, earned: a.earned + c.earned, debt: a.debt + c.debt, charged: a.charged + c.charged });
  const roll = {};
  for (const p of PRODUCERS) roll[p.id] = { ...b[p.id] };
  for (const p of PRODUCERS) { // PRODUCERS is ordered downline first, so totals flow up
    if (p.parent) roll[p.parent] = add(roll[p.parent], roll[p.id]);
  }
  const carrier = PRODUCERS.reduce((a, p) => add(a, b[p.id]), { paid: 0, earned: 0, debt: 0, charged: 0 });
  return { own: b, roll, carrier, dr: r2(dr), cr: r2(cr) };
}

export const money = (n) => (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
