// Builds an example report as a Word document.
//
//   npm install docx
//   node builders/build_report.js nvda        (or msft, cost, sofi, or all)
//
// Every calculated number comes from skill/scripts/valuation.py, which reads
// examples/inputs/<ticker>.json. builders/content/<ticker>.js holds the words.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const D = require("docx");

const ROOT = path.join(__dirname, "..");
const OUTPUTS = {
  nvda: "NVIDIA_Investment_Thesis_2026-03-09.docx",
  msft: "Microsoft_Investment_Thesis_2026-03-11.docx",
  cost: "Costco_Investment_Thesis_2026-03-11.docx",
  sofi: "SoFi_Investment_Thesis_2026-03-11.docx",
};
const METHODS = { dcf: "Discounted cash flow", residual_income: "Residual income", pe: "Peer P/E", ev_ebitda: "Peer EV/EBITDA", pb: "Peer price-to-book" };
const RETURN_NAMES = { roic: "ROIC", roe: "ROE", roa: "ROA" };

const SECTIONS = [
  "1. Executive Summary & Mispricing Thesis", "2. Market Opportunity & Unit Economics", "3. Business Overview & Competitive Moats",
  "4. Competitive Landscape", "5. Management & Governance", "6. Macroeconomic & Regulatory Context", "7. Fundamental Valuation",
  "8. Technical Analysis & Trading Signals", "9. Investment Risks & Mitigants", "10. Exit Strategy & Hedging", "11. Sources", "Appendix A: WACC Derivation",
];

// ── Number formats ───────────────────────────────────────────────────────
const num = (v, d) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const f = {
  usd: (v, d = 2) => (v < 0 ? "-$" : "$") + num(Math.abs(v), d),
  bn: (v, d = 1) => f.usd(v, d) + "B",
  pct: (v, d = 1) => num(v * 100, d) + "%",
  chg: (v, d = 1) => (v >= 0 ? "+" : "") + f.pct(v, d),
  x: (v, d = 1) => (v == null ? "n/a" : num(v, d) + "x"),
  ratio: (v) => (v == null ? "no losing case" : num(v, 1) + " : 1"),
};

// ── Word building blocks ─────────────────────────────────────────────────
const FONT = "Arial", WIDTH = 9360;
const run = (text, o = {}) => new D.TextRun({ text, font: FONT, size: 19, color: "333333", ...o });
const line = { style: D.BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const p = (text) => new D.Paragraph({
  spacing: { after: 110, line: 264 },
  // **bold** marks bold text inside a paragraph.
  children: text.split("**").map((t, i) => run(t, { bold: i % 2 === 1 })),
});
const heading = (text, level, size) => new D.Paragraph({
  heading: level, keepNext: true, spacing: { before: 280, after: 130 },
  children: [run(text, { size, bold: true, color: "1B365D" })],
});
const h1 = (t) => heading(t, D.HeadingLevel.HEADING_1, 30);
const h2 = (t) => heading(t, D.HeadingLevel.HEADING_2, 23);
const source = ([text, url], n) => new D.Paragraph({
  spacing: { after: 80 },
  children: [run(`[${n + 1}] ${text}. `), new D.ExternalHyperlink({ link: url, children: [run("Open source", { color: "2E5090", underline: {} })] })],
});
const bullet = (text) => new D.Paragraph({ bullet: { level: 0 }, spacing: { after: 70 }, children: [run(text)] });
function table(headers, rows, widths) {
  const total = widths.reduce((a, b) => a + b, 0);
  const w = widths.map((x) => Math.round((x / total) * WIDTH));
  const cell = (text, i, head, shaded) => new D.TableCell({
    width: { size: w[i], type: D.WidthType.DXA },
    borders: { top: line, bottom: line, left: line, right: line },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    shading: { type: D.ShadingType.CLEAR, fill: head ? "1B365D" : shaded ? "F2F6FA" : "FFFFFF" },
    children: [new D.Paragraph({ children: [run(String(text), { size: 17, bold: head, color: head ? "FFFFFF" : "333333" })] })],
  });
  const body = rows.map((r, n) => new D.TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false, n % 2 === 0)) }));
  const head = headers ? [new D.TableRow({ tableHeader: true, children: headers.map((c, i) => cell(c, i, true)) })] : [];
  return [new D.Table({ width: { size: WIDTH, type: D.WidthType.DXA }, columnWidths: w, rows: [...head, ...body] }),
    new D.Paragraph({ spacing: { after: 80 }, children: [] })];
}

// ── Sections that are the same for every company ─────────────────────────
function cover(r) {
  const centered = (text, o, before = 0) => new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { before, after: 120 }, children: [run(text, o)] });
  return [
    centered("STRUCTURED INVESTMENT THESIS", { size: 24, bold: true, color: "888888" }, 900),
    centered(r.company, { size: 48, bold: true, color: "1B365D" }),
    centered("NASDAQ: " + r.ticker, { size: 28, color: "2E5090" }),
    ...table(null, [
      ["Recommendation", r.rating], ["Price", f.usd(r.price)], ["Price target", f.usd(r.price_target)],
      ["Change to target", f.chg(r.upside)], ["Range of targets", `${f.usd(r.stress_test.low)} to ${f.usd(r.stress_test.high)}`], ["Reward-to-risk", f.ratio(r.scenarios.reward_risk)], ["Horizon", "12 months"],
    ], [1, 1]),
    centered("Priced at the close on March 6, 2026", { size: 20, color: "888888" }, 200),
    centered("Example output, corrected December 2026. It uses only information available in March 2026. Forecasts are assumptions. Not financial advice.", { size: 17, color: "888888" }),
    new D.Paragraph({ spacing: { before: 500, after: 100 }, children: [run("Contents", { size: 23, bold: true, color: "1B365D" })] }),
    ...SECTIONS.map((t) => new D.Paragraph({ spacing: { after: 40 }, children: [run(t)] })),
    new D.Paragraph({ children: [new D.PageBreak()] }),
  ];
}

function valuation(r, x, c) {
  const out = [h1(SECTIONS[6]), h2("Returns on capital")];
  const cost = r.wacc.wacc, bank = r.intrinsic_method === "residual_income";
  out.push(...table(["Measure", "Result", "How it is calculated", bank ? "Against cost of equity" : "Against WACC"],
    ["roic", "roe", "roa"].filter((k) => k in r.returns).map((k) => {
      const how = {
        roic: () => `${f.bn(r.returns.nopat)} after-tax operating profit ÷ ${f.bn(r.returns.average_invested_capital)} average invested capital`,
        roe: () => `${f.bn(x.reported.net_income, 2)} net income ÷ ${f.bn(r.returns.average_equity)} average equity`,
        roa: () => `${f.bn(x.reported.net_income, 2)} net income ÷ ${f.bn(r.returns.average_assets)} average assets`,
      }[k]();
      // ROE belongs to shareholders, so it is compared with the cost of equity.
      const bar = k === "roic" ? cost : r.wacc.cost_of_equity;
      const versus = k === "roa" ? "Not comparable" : `${r.returns[k] > bar ? "Above" : "Below"} ${f.pct(bar)}`;
      return [RETURN_NAMES[k], f.pct(r.returns[k]), how, versus];
    }), [1, 1, 4, 2]));
  out.push(p(`Period: ${x.reported.period}. ${c.returns}`));

  const i = r.intrinsic, m = x[r.intrinsic_method];
  out.push(h2(bank ? "Residual income model" : "Discounted cash flow"));
  out.push(...table(["Assumption", "Value", "Why"], c.assumptions, [2, 2, 5]));
  if (bank) {
    out.push(...table(["Year", "Opening equity", "ROE", "Net income", "Above cost of equity", "Present value"],
      i.years.map((y) => [y.year, f.bn(y.opening_equity), f.pct(y.roe), f.bn(y.net_income, 2), f.bn(y.excess_return, 2), f.bn(y.present_value, 2)]), [1, 1, 1, 1, 1, 1]));
    out.push(...table(["From equity to price", ""], [
      ["Book equity today", f.bn(i.book_equity)], ["Present value of returns above cost of equity", f.bn(i.pv_excess_returns)],
      ["Present value after the forecast", f.bn(i.pv_terminal)], ["Equity value", f.bn(i.equity_value)],
      ["Diluted shares", num(r.diluted_shares, 3) + "B"], ["Value per share", f.usd(i.per_share)]], [3, 1]));
  } else {
    out.push(...table(["Period", "Growth", "Revenue", "Operating margin", "EBITDA", "Free cash flow", "Present value"],
      i.years.map((y) => [y.year, f.pct(y.growth), f.bn(y.revenue), f.pct(y.operating_margin), f.bn(y.ebitda), f.bn(y.free_cash_flow), f.bn(y.present_value)]), [1.5, 1, 1.1, 1.1, 1.1, 1.1, 1.1]));
    out.push(...table(["From cash flows to price", ""], [
      ["Present value of ten years of cash flow", f.bn(i.pv_cash_flows)],
      ["Terminal value, before discounting", f.bn(i.terminal_value)],
      ["Present value of the terminal value", f.bn(i.pv_terminal)],
      ["Enterprise value", f.bn(i.enterprise_value)], ["Net cash", f.bn(i.net_cash)], ["Equity value", f.bn(i.equity_value)],
      ["Diluted shares", num(r.diluted_shares, 3) + "B"], ["Value per share", f.usd(i.per_share)]], [3, 1]));
    out.push(p(`The terminal value is ${f.pct(i.terminal_share, 0)} of enterprise value. It equals ${f.x(i.implied_exit_ev_ebitda)} final-year EBITDA, a cross-check on the growth assumption.`));
  }
  const s = r.sensitivity;
  out.push(h2("Sensitivity"));
  out.push(...table([(bank ? "Cost of equity" : "WACC") + " / long-run growth", ...s.growths.map((g) => f.pct(g))],
    s.rates.map((w, n) => [f.pct(w), ...s.prices[n].map((v) => f.usd(v, bank ? 2 : 0))]), [2, 1, 1, 1, 1]));

  const med = r.peers.median;
  const row = (n, why, v) => [n, why, f.x(v.pe), f.x(v.ev_ebitda), f.x(v.pb), v.growth == null ? "n/a" : f.pct(v.growth), f.pct(v.roe)];
  out.push(h2("Peers"));
  out.push(...table(["Company", "Why it is here", "P/E", "EV/EBITDA", "P/B", "Growth", "ROE"],
    [...r.peers.rows.map((q) => row(q.name, q.why, q)), row("Median", "", med)], [1.6, 2.4, 0.9, 1.1, 0.8, 0.9, 0.9]));
  out.push(p("Multiples use the March 6, 2026 price and each peer's last full fiscal year reported by then, so they look backward. " + c.peers));

  out.push(h2("Price target"));
  out.push(...table(["Method", "Value", "Confidence", "Weight", "Contribution"],
    [...r.blend.map((b) => [METHODS[b.method], f.usd(b.value), b.confidence, f.pct(b.weight, 0), f.usd(b.contribution)]), ["Price target", "", "", "100%", f.usd(r.price_target)]], [2, 1, 1, 1, 1]));
  out.push(p(c.blend + " The target is the weighted result, with no further adjustment."));

  out.push(h2("Scenarios"));
  const sc = r.scenarios;
  out.push(...table(["", ...sc.rows.map((q) => `${q.name} (${f.pct(q.probability, 0)})`)], [
    ["Net income, next 12 months", ...sc.rows.map((q) => f.bn(q.net_income, q.net_income < 10 ? 2 : 0))],
    ["Earnings per share", ...sc.rows.map((q) => f.usd(q.eps))], ["P/E", ...sc.rows.map((q) => f.x(q.pe, 0))],
    ["Price", ...sc.rows.map((q) => f.usd(q.price))], ["Return", ...sc.rows.map((q) => f.chg(q.return))],
    ["What happens", ...c.scenarios]], [1.5, 2, 2, 2]));
  out.push(p(`The probability-weighted price is ${f.usd(sc.expected_price)} (${f.chg(sc.expected_return)}). Weighted gains are ${f.pct(sc.weighted_gain)} and weighted losses are ${f.pct(sc.weighted_loss)}, a reward-to-risk ratio of ${f.ratio(sc.reward_risk)}. The scenarios show the range of outcomes and do not set the target.`));

  const t = r.stress_test, first = r.first_rating;
  out.push(h2("How firm is the rating?"));
  out.push(p(`**Rating rule.** BUY needs at least 15% upside to the target and a reward-to-risk ratio of 2 : 1. SELL applies when the target is at least 15% below the price. Anything else is HOLD. On that rule alone, ${r.company} is a ${first}.`));
  out.push(p("**Stress test.** We then change one assumption at a time. A BUY must keep every target above the price, and a SELL must keep every target below it. If not, the rating becomes HOLD."));
  out.push(...table(["One change", "Target", "Against the price"], t.rows.map((q) => [q.name, f.usd(q.target), f.chg(q.upside)]), [3, 1.3, 1.3]));
  out.push(p(`Targets range from ${f.usd(t.low)} to ${f.usd(t.high)}. ` + (first === "HOLD" ? "There was no BUY or SELL to test." : t.stands ? `The ${first} stands.` : `The ${first} does not survive.`) + ` The final rating is **${r.rating}**.`));
  return out;
}

function trading(r, x) {
  const c = x.chart, buy = r.price_target / 1.15;
  const side = (avg) => (r.price >= avg ? "above" : "below");
  return [h1(SECTIONS[7]),
    ...table(["Signal", "Level", "Meaning"], [
      ["50-day average", f.usd(c.average_50_day), `The price is ${side(c.average_50_day)} it`],
      ["200-day average", f.usd(c.average_200_day), `The price is ${side(c.average_200_day)} it`],
      ["RSI, 14 days", num(c.rsi_14, 1), c.rsi_14 < 30 ? "Oversold" : c.rsi_14 > 70 ? "Overbought" : "Neutral (30 to 70)"],
      ["52-week range, closing", `${f.usd(c.low_52_week)} to ${f.usd(c.high_52_week)}`, `${f.pct(1 - r.price / c.high_52_week, 0)} below the high`],
      ["Entry", `${f.usd(buy)} or lower`, "Leaves 15% upside to the target"],
      ["Trim", f.usd(Math.max(r.price_target, r.price)), r.price_target > r.price ? "The price target" : "Already above the target"],
    ], [2, 2.4, 3.4]),
    p("Averages, RSI and the range are calculated from Yahoo Finance daily closing prices through March 6, 2026. The entry level comes from the valuation, not the chart. These levels go out of date quickly.")];
}

function appendix(r, x) {
  const w = x.wacc, c = r.wacc;
  return [h1(SECTIONS[11]),
    ...table(["Input", "Value", "Source or calculation"], [
      ["Risk-free rate", f.pct(w.risk_free, 2), "10-year Treasury yield, March 6, 2026 (FRED series DGS10)"],
      ["Equity risk premium", f.pct(w.equity_risk_premium, 2), "Aswath Damodaran, implied premium at the start of March 2026"],
      ["Raw beta", num(w.beta_raw, 2), "104 weekly returns against the S&P 500, calculated from Yahoo Finance prices"],
      ["Adjusted beta", num(c.beta, 2), "0.67 × raw beta + 0.33 (Blume adjustment)"],
      ["Cost of equity", f.pct(c.cost_of_equity, 2), "Risk-free rate + adjusted beta × equity risk premium"],
      ["Pre-tax cost of debt", f.pct(w.pretax_debt_cost, 2), "Assumption"],
      ["After-tax cost of debt", f.pct(c.after_tax_debt_cost, 2), `Less tax at ${f.pct(w.tax_rate, 0)}`],
      ["Equity weight", f.pct(c.equity_weight), `${f.bn(c.market_cap, 0)} market value; ${f.bn(w.debt)} debt`],
      ["WACC", f.pct(c.wacc, 2), "Weighted average of the two costs"]], [2, 1, 5]),
    ...(r.intrinsic_method === "residual_income" ? [p("The bank model discounts at the cost of equity, not WACC, because deposits and other borrowing are part of how a bank earns its income.")] : [])];
}

function build(ticker) {
  const input = path.join(ROOT, "examples/inputs", ticker + ".json");
  const temp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "thesis-")), "result.json");
  execFileSync("python3", [path.join(ROOT, "skill/scripts/valuation.py"), input, "--out", temp]);
  const r = JSON.parse(fs.readFileSync(temp)), x = JSON.parse(fs.readFileSync(input));
  const c = require("./content/" + ticker)(r, x, f);
  const children = [
    ...cover(r),
    h1(SECTIONS[0]), ...c.summary.map(p),
    h1(SECTIONS[1]), ...table(...c.marketTable), ...c.market.map(p),
    h1(SECTIONS[2]), ...table(...c.businessTable), ...c.business.map(p),
    h1(SECTIONS[3]), ...c.competition.map(p),
    h1(SECTIONS[4]), ...table(["Person", "Role", "Record"], c.management, [1.5, 2, 4]), ...c.governance.map(p),
    h1(SECTIONS[5]), ...c.macro.map(p),
    ...valuation(r, x, c), ...trading(r, x),
    h1(SECTIONS[8]), ...table(["Risk", "Severity", "Probability", "What limits it"], c.risks, [2.4, 1, 1.1, 4]), p("Severity and probability are judgments. " + c.breaker),
    h1(SECTIONS[9]), ...c.exits.map(bullet),
    h1(SECTIONS[10]), ...c.sources.map(source),
    ...appendix(r, x),
  ];
  const doc = new D.Document({
    creator: "Investment Thesis Generator", title: `${r.company} investment thesis`,
    styles: { default: { document: { run: { font: FONT, size: 19 } } } },
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
      headers: { default: new D.Header({ children: [new D.Paragraph({ children: [run(`${r.company} (${r.ticker})`, { size: 16, color: "888888" })] })] }) },
      footers: { default: new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [run("Page ", { size: 16 }), new D.TextRun({ children: [D.PageNumber.CURRENT], font: FONT, size: 16 })] })] }) },
      children,
    }],
  });
  return D.Packer.toBuffer(doc).then((b) => {
    fs.writeFileSync(path.join(ROOT, "examples", OUTPUTS[ticker]), b);
    console.log(`${r.ticker}: ${r.rating}, target ${f.usd(r.price_target)} (${f.chg(r.upside)}) -> ${OUTPUTS[ticker]}`);
  });
}

const pick = (process.argv[2] || "").toLowerCase();
const list = pick === "all" ? Object.keys(OUTPUTS) : [pick];
if (!list.every((t) => t in OUTPUTS)) {
  console.error("Usage: node builders/build_report.js nvda|msft|cost|sofi|all");
  process.exit(1);
}
Promise.all(list.map(build)).catch((e) => { console.error(e.message); process.exit(1); });
