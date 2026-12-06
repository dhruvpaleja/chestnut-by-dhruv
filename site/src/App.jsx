import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useScroll, useTransform } from "framer-motion";
import { ACC, PRODUCERS, RETRO_MONTH, balances, money, overrides, runLedger } from "./ledger.js";

const ease = [0.22, 1, 0.36, 1];
const SITE = "https://www.chestnutai.com";
const ARTICLE = "https://www.chestnutai.com/resources/article/how-we-calculate";
const REPO = "https://github.com/dhruvpaleja/chestnut-by-dhruv";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const HERO_WORDS = ["booked.", "balanced.", "rolled up.", "charged back."];

function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    let lenis, id = 0, alive = true;
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (!a || !href || href === "#" || !lenis) return;
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -96 }); }
    };
    import("lenis").then(({ default: Lenis }) => {
      if (!alive) return;
      lenis = new Lenis({ lerp: 0.1 });
      const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
      id = requestAnimationFrame(raf);
    });
    document.addEventListener("click", onClick);
    return () => { alive = false; cancelAnimationFrame(id); lenis?.destroy(); document.removeEventListener("click", onClick); };
  }, []);
}

function Reveal({ children, delay = 0, className = "", y = 20, as = "div", ...rest }) {
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, delay, ease }} {...rest}>
      {children}
    </M>
  );
}

function RotatingWord({ word }) {
  return (
    <span className="relative inline-block h-[1.08em] overflow-hidden align-top text-nut">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="inline-flex" initial="hidden" animate="show" exit="exit">
          {word.split("").map((ch, k) => (
            <motion.span key={k} className="inline-block whitespace-pre"
              variants={{ hidden: { y: "100%", opacity: 0, filter: "blur(6px)" }, show: { y: 0, opacity: 1, filter: "blur(0px)" }, exit: { y: "-100%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.22, delay: k * 0.008, ease: "easeIn" } } }}
              transition={{ duration: 0.5, delay: k * 0.024, ease }}>{ch}</motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const B = "inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium transition duration-300 active:scale-[.97]";
const DARK = "bg-ink text-white hover:-translate-y-0.5 hover:bg-bark";
const GHOST = "border border-ink/15 bg-white/60 text-ink hover:-translate-y-0.5 hover:bg-white";

function ConceptStrip() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-7 items-center justify-center bg-ink px-3 text-center text-[12px] leading-none text-white/80" style={{ fontFamily: "system-ui, sans-serif" }}>
      <span>Concept by <a href="https://dhruvpaleja.vercel.app" className="text-white underline underline-offset-2">Dhruv Paleja</a> &middot; not Chestnut&rsquo;s official site</span>
    </div>
  );
}

function Nav() {
  return (
    <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="fixed inset-x-0 top-7 z-50 border-b border-ink/[.06] bg-cream/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[64px] max-w-[1240px] items-center gap-8 px-5 sm:px-8">
        <a href="#top" aria-label="Back to top"><img src="/m/logo.svg" alt="Chestnut" width="124" height="24" className="h-6 w-auto" /></a>
        <nav className="hidden items-center gap-7 text-[14px] font-normal text-nut md:flex">
          <a href="#ledger" className="transition hover:text-ink">The ledger</a>
          <a href="#article" className="transition hover:text-ink">The article</a>
          <a href="#deploy" className="transition hover:text-ink">Deployment</a>
        </nav>
        <a href={SITE} className={`${B} ml-auto h-10 px-5 text-[14px] ${DARK}`}>chestnutai.com</a>
      </div>
    </motion.header>
  );
}

/* ---------- hero: the journal posting itself ---------- */
const DEFAULT_RUN = runLedger();
const short = (id) => PRODUCERS.find((p) => p.id === id).short;

function JournalTicker() {
  const [i, setI] = useState(6);
  const E = DEFAULT_RUN.entries;
  useEffect(() => {
    if (reduced()) return;
    const t = setInterval(() => setI((x) => (x >= E.length ? 4 : x + 1)), 1500);
    return () => clearInterval(t);
  }, [E.length]);
  const shown = E.slice(0, i);
  const total = shown.reduce((s, e) => s + e.amt, 0);
  const last = shown.slice(-4).reverse();
  const month = shown.length ? shown[shown.length - 1].m : 0;
  return (
    <div className="w-[min(440px,100%)] overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_24px_60px_-28px_rgba(40,19,5,.35)]">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div>
          <b className="block text-[14px] font-semibold text-ink">Policy ledger</b>
          <span className="text-[12px] text-gray">Term life &middot; $2,400 target premium &middot; sample</span>
        </div>
        <span className="tnum rounded-full bg-cream px-2.5 py-1 text-[12px] font-medium text-nut">Month {month}</span>
      </div>
      <ul className="relative h-[264px] overflow-hidden">
        <AnimatePresence initial={false}>
          {last.map((e) => (
            <motion.li key={e.id} layout initial={{ opacity: 0, y: -18, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}
              className="border-b border-line/70 px-5 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate text-[13px] font-medium text-ink">{short(e.who)} &middot; {e.what}</span>
                <span className="tnum shrink-0 text-[13px] font-semibold text-ink">{money(e.amt)}</span>
              </div>
              <div className="mt-1 grid grid-cols-2 gap-2 text-[12px] text-gray">
                <span className="truncate">Dr {ACC[e.dr]}</span>
                <span className="truncate text-right">Cr {ACC[e.cr]}</span>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="flex items-center justify-between gap-3 bg-card px-5 py-3.5 text-[12px]">
        <span className="tnum text-gray">Debits <b className="font-semibold text-ink">{money(total)}</b> &middot; Credits <b className="font-semibold text-ink">{money(total)}</b></span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-1 font-medium text-leaf"><i className="h-1.5 w-1.5 rounded-full bg-leaf" />Balanced</span>
      </div>
    </div>
  );
}

function Hero() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => { if (reduced()) return; const t = setInterval(() => setW((x) => (x + 1) % HERO_WORDS.length), 2400); return () => clearInterval(t); }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const ay = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const ar = useTransform(scrollYProgress, [0, 1], [0, 18]);
  const fy = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const line = { hidden: { opacity: 0, y: 36, filter: "blur(10px)" }, show: (k) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1, delay: 0.2 + k * 0.12, ease } }) };
  return (
    <section id="top" ref={ref} className="relative overflow-hidden pt-[124px] sm:pt-[150px]">
      <div aria-hidden className="pointer-events-none absolute right-[-10%] top-[8%] h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(229,211,189,.75),transparent_65%)]" />
      <motion.img style={{ y: ay, rotate: ar }} src="/m/mark.svg" alt="" className="pointer-events-none absolute -right-28 top-28 w-[420px] opacity-[.06] sm:w-[620px] lg:right-[-40px] lg:top-10 lg:opacity-[.08]" />
      <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-12 px-5 pb-20 sm:px-8 lg:grid-cols-[minmax(0,1.25fr)_auto] lg:pb-28">
        <div>
          <motion.a href={ARTICLE} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.1 }} className="inline-flex items-center gap-2 rounded-full border border-sand bg-white/60 px-3.5 py-1.5 text-[13px] font-normal text-nut transition hover:bg-white">
            Built from Adam Rosenthal&rsquo;s &ldquo;How We Calculate&rdquo;
          </motion.a>
          <h1 className="mt-6 text-[clamp(46px,7.4vw,104px)] font-bold leading-[.98] tracking-[-0.05em]">
            <motion.span custom={0} variants={line} initial="hidden" animate="show" className="block">Every commission,</motion.span>
            <motion.span custom={1} variants={line} initial="hidden" animate="show" className="block"><RotatingWord word={HERO_WORDS[w]} /></motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.55, ease }} className="mt-6 max-w-[580px] text-[18px] leading-[1.6] text-bark">
            The article says Chestnut books each commission as a ledger entry: a chart of accounts, double entry, debt tracked per policy and rolled up the hierarchy. I built that ledger so you can watch it work. An advance, a lapse, a chargeback and a retro change, and every line balances.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease }} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#ledger" className={`${B} h-[52px] px-7 text-[16px] ${DARK}`}>Run the ledger</a>
            <a href="#article" className={`${B} h-[52px] px-7 text-[16px] ${GHOST}`}>What it proves</a>
          </motion.div>
        </div>
        <motion.div style={{ y: fy }} initial={{ opacity: 0, y: 40, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: 0.4, ease }} className="justify-self-center lg:justify-self-end">
          <JournalTicker />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- marquee: Chestnut's own product UI and team ---------- */
const SHOTS = [
  ["/m/dash.jpg", "Producer profile", 1162, 695], ["/m/f_debt.jpg", "Debt management"], ["/m/reassign.jpg", "Bulk reassignment", 561, 393],
  ["/m/team.jpg", "The Chestnut team", 1600, 800], ["/m/f_hier.jpg", "Hierarchy engine"], ["/m/checks.jpg", "Onboarding checks", 557, 367],
  ["/m/f_comp.jpg", "Compensation intelligence"], ["/m/hier.jpg", "Hierarchy rollup", 561, 377], ["/m/f_ins.jpg", "Insights framework"], ["/m/f_prod.jpg", "Producer management"],
];
function Marquee() {
  const row = [...SHOTS, ...SHOTS];
  return (
    <section aria-label="Chestnut product screens" className="relative overflow-hidden pb-20">
      <div className="flex w-max items-end gap-5 [animation:ticker_80s_linear_infinite] hover:[animation-play-state:paused]">
        {row.map(([src, cap, w, h], k) => (
          <figure key={k} aria-hidden={k >= SHOTS.length} className="group shrink-0">
            <div className="overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_10px_30px_-18px_rgba(40,19,5,.35)]">
              <img src={src} alt="" loading="lazy" style={{ aspectRatio: w ? `${w}/${h}` : "355/456" }} className="h-[240px] w-auto object-cover transition duration-700 group-hover:scale-[1.04] sm:h-[280px]" />
            </div>
            <figcaption className="mt-2.5 text-[13px] font-normal text-nut">{cap}</figcaption>
          </figure>
        ))}
      </div>
      <div className="mx-auto mt-10 flex max-w-[1000px] flex-wrap items-center justify-center gap-x-10 gap-y-5 px-5 opacity-70 grayscale">
        {["an", "de", "li", "tw", "ra"].map((l) => <img key={l} src={`/m/inv_${l}.png`} alt="" loading="lazy" className="h-6 w-auto sm:h-7" />)}
      </div>
      <p className="mt-5 text-center text-[13px] text-gray">Screens, photo and investor logos captured from chestnutai.com.</p>
    </section>
  );
}

/* ---------- the article, mapped to what's on screen ---------- */
const CLAIMS = [
  ["Guarantees accuracy", "Double entry means nothing is lost or out of balance, not even by a penny.", "The balance check above the journal"],
  ["Insurance reporting out of the box", "A chart of accounts with earned commissions, advanced commissions and chargebacks.", "Every journal line names its two accounts"],
  ["Rollups at any level", "Policy books aggregate to the producer, the upline and the carrier, which matters most for debt.", "The hierarchy tree, with downline totals"],
  ["Safe retroactive changes", "Retro changes land on the right policy and producer, even when several are layered.", "The retro switch posts reversals, never edits"],
  ["Streamlined carrier accounting", "Ledger concepts map onto the carrier's own accounting and cost allocation.", "Four accounts, ready to map"],
  ["Better analytics", "Granular data can always be summarised; summary data can't be pulled apart later.", "Scrub any month and the numbers rebuild from entries"],
];
function Article() {
  return (
    <section id="article" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
        <Reveal>
          <h2 className="text-[clamp(34px,4.4vw,58px)] font-bold leading-[1.02] tracking-[-0.045em]">Six claims in the article. Each one is on screen.</h2>
          <p className="mt-5 max-w-[440px] text-[17px] leading-[1.65]">&ldquo;How We Calculate&rdquo; argues that the how of calculating is what sets Chestnut&rsquo;s PPM apart. I read it as a spec and built against it. Here&rsquo;s where to look for each point.</p>
          <a href={ARTICLE} className={`${B} mt-7 h-12 px-6 text-[15px] ${GHOST}`}>Read the article on chestnutai.com</a>
        </Reveal>
        <div className="divide-y divide-sand border-y border-sand">
          {CLAIMS.map(([t, d, where], k) => (
            <Reveal key={t} delay={k * 0.04} className="grid gap-2 py-6 sm:grid-cols-[minmax(0,1fr)_200px] sm:gap-8">
              <div>
                <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{t}</h3>
                <p className="mt-1.5 text-[16px] leading-[1.6]">{d}</p>
              </div>
              <span className="self-start text-[14px] font-normal text-nut sm:text-right">{where}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- the wow: the ledger itself ---------- */
function Range({ label, value, display, min, max, onChange, id }) {
  return (
    <label htmlFor={id} className="block">
      <span className="flex items-baseline justify-between text-[14px]"><span className="font-normal text-bark">{label}</span><b className="tnum font-semibold text-ink">{display}</b></span>
      <input id={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="mt-3" />
    </label>
  );
}

function Stat({ k, v, warn }) {
  return (
    <div className="min-w-0">
      <span className="block text-[11px] text-gray">{k}</span>
      <b className={`tnum block truncate text-[14px] font-semibold ${warn ? "text-rose" : "text-ink"}`}>{money(v)}</b>
    </div>
  );
}

function Node({ title, sub, tag, x, depth = 0, highlight }) {
  return (
    <motion.div layout className={`relative rounded-[14px] border bg-white p-3.5 transition-colors ${highlight ? "border-nut shadow-[0_0_0_3px_rgba(135,59,21,.12)]" : "border-line"}`} style={{ marginLeft: `min(${depth * 28}px, ${depth * 5}vw)` }}>
      {depth > 0 && <span aria-hidden className="absolute -left-[13px] -top-3 h-[calc(50%+12px)] w-3 rounded-bl-[8px] border-b border-l border-sand" />}
      <div className="flex items-baseline justify-between gap-3">
        <b className="truncate text-[14px] font-semibold text-ink">{title}</b>
        {tag && <span className="shrink-0 rounded-full bg-cream px-2 py-0.5 text-[11px] font-medium text-nut">{tag}</span>}
      </div>
      <span className="block text-[12px] text-gray">{sub}</span>
      <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
        <Stat k="Cash paid" v={x.paid} />
        <Stat k="Earned" v={x.earned} />
        <Stat k="Advance debt" v={x.debt} />
        <Stat k="Charged back" v={x.charged} warn={x.charged > 0.004} />
      </div>
    </motion.div>
  );
}

function Ledger() {
  const [premium, setPremium] = useState(2400);
  const [adv, setAdv] = useState(9);
  const [lapse, setLapse] = useState(5);
  const [retro, setRetro] = useState(false);
  const [month, setMonth] = useState(12);
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-200px" });
  useEffect(() => { if (inView && !reduced()) { setMonth(0); setPlaying(true); } }, [inView]);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setMonth((m) => { if (m >= 12) { setPlaying(false); return 12; } return m + 1; }), 650);
    return () => clearInterval(t);
  }, [playing]);

  const run = useMemo(() => runLedger({ premium, adv, lapse, retro }), [premium, adv, lapse, retro]);
  const bal = useMemo(() => balances(run.entries, month), [run, month]);
  const shown = run.entries.filter((e) => e.m <= month).slice().reverse();
  const oNew = overrides("retroLvl"), oOld = overrides("lvl");
  const ok = Math.abs(bal.dr - bal.cr) < 0.005;
  const c = bal.carrier;
  const identity = Math.abs(c.paid - (c.earned + c.debt + c.charged)) < 0.01;
  const marks = [[0, "Advance"], ...(retro ? [[RETRO_MONTH, "Retro posted"]] : []), ...(lapse ? [[lapse, "Lapse"]] : [])];
  const play = () => { if (month >= 12) setMonth(0); setPlaying((p) => !p || month >= 12); };

  return (
    <section id="ledger" ref={ref} className="bg-card py-20 sm:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal className="max-w-[760px]">
          <h2 className="text-[clamp(34px,4.4vw,58px)] font-bold leading-[1.02] tracking-[-0.045em]">Run one policy through the books.</h2>
          <p className="mt-5 text-[17px] leading-[1.65]">Three producers on one life policy: a writing agent, their manager and the agency. Each is paid an advance up front. Move the lapse, add a retro contract change, then scrub the months. Every number on the right is rebuilt from journal entries, not stored.</p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* controls */}
          <Reveal className="space-y-7 self-start rounded-[22px] border border-line bg-white p-6">
            <div>
              <span className="text-[14px] font-normal text-bark">Annual target premium</span>
              <div className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-cream p-1">
                {[1200, 2400, 6000].map((p) => (
                  <button key={p} onClick={() => setPremium(p)} aria-pressed={premium === p} className={`tnum h-9 rounded-full text-[14px] font-medium transition ${premium === p ? "bg-ink text-white" : "text-bark hover:bg-white"}`}>${p.toLocaleString()}</button>
                ))}
              </div>
            </div>
            <Range id="adv" label="Advance paid up front" value={adv} min={0} max={12} onChange={setAdv} display={adv ? `${adv} month${adv === 1 ? "" : "s"}` : "None"} />
            <Range id="lapse" label="Policy lapses after" value={lapse} min={0} max={12} onChange={setLapse} display={lapse ? `Month ${lapse}` : "Never"} />
            <button onClick={() => setRetro((r) => !r)} role="switch" aria-checked={retro} className="flex w-full items-start gap-3 rounded-[14px] border border-line p-3.5 text-left transition hover:border-sand">
              <span className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition ${retro ? "bg-leaf" : "bg-line"}`}><span className={`h-5 w-5 rounded-full bg-white shadow transition ${retro ? "translate-x-5" : ""}`} /></span>
              <span>
                <b className="block text-[14px] font-semibold text-ink">Retro contract change</b>
                <span className="block text-[13px] leading-[1.5] text-gray">Dana&rsquo;s level goes from 95% to 100%, effective month 1, entered in month {RETRO_MONTH}. The agency&rsquo;s override shrinks to match.</span>
              </span>
            </button>
            <table className="w-full text-[13px]">
              <thead><tr className="text-left text-gray"><th className="pb-2 font-normal">Producer</th><th className="pb-2 font-normal">Level</th><th className="pb-2 text-right font-normal">Override</th></tr></thead>
              <tbody>
                {PRODUCERS.map((p) => (
                  <tr key={p.id} className="border-t border-line">
                    <td className="py-2 text-ink">{p.name}<span className="block text-[11px] text-gray">{p.role}</span></td>
                    <td className="tnum py-2">{retro && p.retroLvl !== p.lvl ? <><s className="text-gray">{p.lvl}%</s> {p.retroLvl}%</> : `${p.lvl}%`}</td>
                    <td className="tnum py-2 text-right">{retro && oNew[p.id] !== oOld[p.id] ? <><s className="text-gray">{oOld[p.id]}%</s> <b className="font-semibold text-nut">{oNew[p.id]}%</b></> : `${oOld[p.id]}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>

          <div className="min-w-0 space-y-5">
            {/* scrubber */}
            <Reveal className="rounded-[22px] border border-line bg-white p-6">
              <div className="flex items-center gap-4">
                <button onClick={play} aria-label={playing ? "Pause" : "Play the year"} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-bark">
                  {playing ? <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2" y="1" width="3.5" height="12" rx="1" /><rect x="8.5" y="1" width="3.5" height="12" rx="1" /></svg>
                    : <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1.5v11a.5.5 0 0 0 .77.42l8.5-5.5a.5.5 0 0 0 0-.84l-8.5-5.5A.5.5 0 0 0 3 1.5Z" /></svg>}
                </button>
                <div className="min-w-0 flex-1">
                  <span className="block text-[13px] text-gray">Books as of</span>
                  <b className="tnum block text-[28px] font-bold leading-none tracking-[-0.04em] text-ink">Month {month}</b>
                </div>
                <span className={`hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium sm:inline-flex ${ok ? "bg-mint text-leaf" : "bg-red-100 text-rose"}`}><i className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-leaf" : "bg-rose"}`} />{ok ? "Balanced to the cent" : "Out of balance"}</span>
              </div>
              <div className="relative mt-7">
                <input aria-label="Month" type="range" min={0} max={12} value={month} onChange={(e) => { setPlaying(false); setMonth(+e.target.value); }} />
                <div className="relative mt-2 h-10">
                  {marks.map(([m, t]) => (
                    <span key={t} className="absolute -translate-x-1/2 text-center" style={{ left: `calc(${(m / 12) * 100}% + ${11 - (m / 12) * 22}px)` }}>
                      <i className={`mx-auto block h-2 w-px ${t === "Lapse" ? "bg-rose" : "bg-nut"}`} />
                      <span className={`block whitespace-nowrap text-[11px] font-medium ${t === "Lapse" ? "text-rose" : "text-nut"}`}>{t}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div className="tnum mt-2 flex flex-wrap gap-x-6 gap-y-1 border-t border-line pt-4 text-[13px] text-gray">
                <span>Debits <b className="font-semibold text-ink">{money(bal.dr)}</b></span>
                <span>Credits <b className="font-semibold text-ink">{money(bal.cr)}</b></span>
                <span>Difference <b className="font-semibold text-leaf">{money(Math.abs(bal.dr - bal.cr))}</b></span>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-5">
              {/* rollup */}
              <Reveal className="min-w-0 rounded-[22px] border border-line bg-white p-5">
                <div className="flex items-baseline justify-between"><b className="text-[15px] font-semibold text-ink">Rollup</b><span className="text-[12px] text-gray">totals include downline</span></div>
                <div className="mt-4 space-y-3 pl-1">
                  <Node title="Carrier" sub="Every producer on the policy" x={bal.carrier} />
                  <Node title="Northside Agency" sub="Agency (MGA)" tag={`${retro && month >= RETRO_MONTH ? oNew.north : oOld.north}%`} x={bal.roll.north} depth={1} />
                  <Node title="Dana Lee" sub="Manager" tag={`${retro && month >= RETRO_MONTH ? oNew.dana : oOld.dana}%`} x={bal.roll.dana} depth={2} highlight={retro && month >= RETRO_MONTH} />
                  <Node title="Chris Hernandez" sub="Writing agent" tag={`${oOld.chris}%`} x={bal.roll.chris} depth={3} />
                </div>
                <p className={`tnum mt-4 rounded-[12px] px-3.5 py-2.5 text-[12px] leading-[1.5] ${identity ? "bg-cream text-bark" : "bg-red-50 text-rose"}`}>
                  Cash paid {money(c.paid)} = earned {money(c.earned)} + advance debt {money(c.debt)} + charged back {money(c.charged)}
                </p>
              </Reveal>

              {/* journal */}
              <Reveal delay={0.06} className="flex min-w-0 flex-col rounded-[22px] border border-line bg-white">
                <div className="flex items-baseline justify-between border-b border-line px-5 py-4"><b className="text-[15px] font-semibold text-ink">Journal</b><span className="tnum text-[12px] text-gray">{shown.length} entries</span></div>
                <ul className="max-h-[360px] min-h-[200px] flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent>
                  <AnimatePresence initial={false}>
                    {shown.map((e) => (
                      <motion.li key={`${e.id}-${e.amt}-${e.what}`} layout="position" initial={{ opacity: 0, x: -12, backgroundColor: "rgba(229,211,189,.5)" }} animate={{ opacity: 1, x: 0, backgroundColor: "rgba(255,255,255,0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }}
                        className="border-b border-line/70 px-5 py-3">
                        <div className="flex items-baseline gap-2.5">
                          <span className="tnum w-8 shrink-0 text-[11px] font-medium text-gray">M{e.m}</span>
                          <span className="min-w-0 flex-1 truncate text-[13px] text-ink"><b className="font-semibold">{short(e.who)}</b> &middot; {e.what}</span>
                          <span className={`tnum shrink-0 text-[13px] font-semibold ${e.kind === "chargeback" ? "text-rose" : e.kind === "retro" ? "text-nut" : "text-ink"}`}>{money(e.amt)}</span>
                        </div>
                        <div className="ml-[42px] mt-0.5 grid grid-cols-2 gap-2 text-[11px] text-gray"><span className="truncate">Dr {ACC[e.dr]}</span><span className="truncate text-right">Cr {ACC[e.cr]}</span></div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                  {!shown.length && <li className="px-5 py-6 text-[13px] text-gray">Press play to post the first entry.</li>}
                </ul>
              </Reveal>
            </div>
          </div>
        </div>
        <p className="mt-6 max-w-[860px] text-[13px] leading-[1.6] text-gray">Sample producers and toy rules: override = your contract level minus the level below you, as a share of first-year premium; earnings repay the advance before any cash is paid; at lapse, unearned advance becomes a chargeback. No persistency bonuses or proration. Built from the public article only, not from Chestnut&rsquo;s product.</p>
      </div>
    </section>
  );
}

/* ---------- what a forward deployment adds ---------- */
const DIFF = [["R. Calloway", "M5", "$120.00", "$102.90", true], ["D. Whitfield", "M5", "$60.00", "$60.00", false], ["A. O'Brien", "M6", "$0.00", "$45.10", true]];
function Deploy() {
  return (
    <section id="deploy" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-24">
      <Reveal className="max-w-[760px]">
        <h2 className="text-[clamp(34px,4.4vw,58px)] font-bold leading-[1.02] tracking-[-0.045em]">What I&rsquo;d bring to a carrier rollout.</h2>
        <p className="mt-5 text-[17px] leading-[1.65]">I applied for the Forward Deployed Product Manager role. This is how I&rsquo;d use the ledger idea on day one of an implementation.</p>
      </Reveal>
      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
        <Reveal className="rounded-[22px] border border-line bg-white p-6">
          <h3 className="text-[20px] font-semibold tracking-[-0.02em]">Replay the old statements</h3>
          <p className="mt-2 text-[15px] leading-[1.6]">Load a carrier&rsquo;s legacy commission statements, replay them through the ledger and diff by producer and month. Each mismatch becomes a ticket with the policy attached.</p>
          <table className="tnum mt-5 w-full text-[12px]">
            <thead><tr className="text-left text-gray"><th className="pb-2 font-normal">Producer</th><th className="pb-2 font-normal">Legacy</th><th className="pb-2 text-right font-normal">Ledger</th></tr></thead>
            <tbody>{DIFF.map(([n, m, a, b, bad]) => (
              <tr key={n} className="border-t border-line"><td className="py-2 text-ink">{n} <span className="text-gray">{m}</span></td><td className="py-2">{a}</td><td className={`py-2 text-right font-semibold ${bad ? "text-rose" : "text-leaf"}`}>{b}</td></tr>
            ))}</tbody>
          </table>
          <span className="mt-2 block text-[11px] text-gray">Sample rows</span>
        </Reveal>
        <Reveal delay={0.06} className="rounded-[22px] border border-line bg-white p-6">
          <h3 className="text-[20px] font-semibold tracking-[-0.02em]">Layer retro changes safely</h3>
          <p className="mt-2 text-[15px] leading-[1.6]">A contract change in month 4, effective month 1, posts reversing and re-posting entries rather than editing history. That&rsquo;s the switch in the ledger above; the same holds when two changes stack on one account.</p>
          <div className="mt-5 space-y-2 text-[12px]">
            {[["Dana", "Retro true-up, months 1–3", "+$30.00", "text-leaf"], ["Northside", "Retro reversal, months 1–3", "−$30.00", "text-nut"]].map(([w, t, a, col]) => (
              <div key={w} className="flex items-baseline justify-between gap-3 rounded-[10px] bg-cream px-3 py-2"><span className="truncate text-ink"><b className="font-semibold">{w}</b> &middot; {t}</span><b className={`tnum font-semibold ${col}`}>{a}</b></div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.12} className="rounded-[22px] border border-line bg-white p-6">
          <h3 className="text-[20px] font-semibold tracking-[-0.02em]">Keep one schema map per carrier</h3>
          <p className="mt-2 text-[15px] leading-[1.6]">Carrier fields (writing number, agent code, upline) mapped to producer and hierarchy objects in a versioned file, so the next carrier starts from the last one.</p>
          <pre className="mt-5 overflow-x-auto rounded-[12px] bg-ink p-4 font-mono text-[12px] leading-[1.6] text-white/85">{`producer:
  npn:        AGT_NPN
  writing_no: WRT_NUM
  upline:     MGR_CODE
hierarchy:
  effective:  CONTRACT_EFF_DT`}</pre>
        </Reveal>
      </div>
    </section>
  );
}

function Me() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-24 sm:px-8">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Reveal className="relative overflow-hidden rounded-[28px]">
          <img src="/m/team.jpg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/40 to-transparent" />
          <div className="relative flex min-h-[340px] flex-col justify-end p-8 text-white sm:p-10">
            <h3 className="text-[clamp(26px,3vw,38px)] font-bold leading-[1.05] tracking-[-0.03em] text-white">Why a ledger, not a pitch deck</h3>
            <p className="mt-3 max-w-[560px] text-[16px] leading-[1.6] text-white/80">Your site already explains the product well. The useful thing I could add was proof that I understood the hard part, so I built it from Adam&rsquo;s article and kept the rules visible.</p>
          </div>
        </Reveal>
        <Reveal delay={0.08} className="rounded-[28px] bg-ink p-8 text-white sm:p-10">
          <h3 className="text-[clamp(26px,3vw,38px)] font-bold leading-[1.05] tracking-[-0.03em] text-white">I&rsquo;m Dhruv.</h3>
          <p className="mt-4 text-[16px] leading-[1.6] text-white/75">5 years building with TypeScript, React, Next.js, Node, NestJS and Python. I built Soul Yatri&rsquo;s backend, including its AI calling agent, and I work with AI agents and MCP every day. Remote from India, and I can join immediately.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="https://dhruvpaleja.vercel.app" className={`${B} h-12 bg-white px-6 text-[15px] text-ink hover:-translate-y-0.5`}>See my work</a>
            <a href={REPO} className={`${B} h-12 border border-white/25 px-6 text-[15px] text-white hover:-translate-y-0.5 hover:bg-white/10`}>This page&rsquo;s code</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  useSmoothScroll();
  return (
    <>
      <ConceptStrip />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Ledger />
        <Article />
        <Deploy />
        <Me />
      </main>
      <footer className="mx-auto max-w-[1240px] border-t border-sand px-5 py-10 text-[13px] leading-[1.6] text-gray sm:px-8">
        Unsolicited concept by <a href="https://dhruvpaleja.vercel.app" className="underline underline-offset-2">Dhruv Paleja</a>, not affiliated with Chestnut. The logo, font, product screens, team photo and article belong to Chestnut and are used to show the idea in their own system. Sample data only. Checked 6 Dec 2026.
      </footer>
    </>
  );
}
