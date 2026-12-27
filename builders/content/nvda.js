// Words for the NVIDIA example. r = calculated results, x = inputs, f = number formats.
module.exports = (r, x, f) => {
  const b = Object.fromEntries(r.blend.map((q) => [q.method, q.value]));
  const y = r.intrinsic.years;
  return {
    summary: [
      `NVIDIA sells the chips, networking and software that run most large AI systems. **We rate it ${r.rating} with a 12-month target of ${f.usd(r.price_target)}, ${f.pct(Math.abs(r.upside))} below the ${f.usd(r.price)} price.**`,
      `**We do not find a clear mispricing.** The market prices NVIDIA at ${f.x(r.trailing_pe)} trailing earnings, against a peer median of ${f.x(r.peers.median.pe)}. That looks cheap. But the discount is fair if today's ${f.pct(x.reported.operating_income / x.reported.revenue, 0)} operating margin falls as customers build their own chips. Our methods give values from ${f.usd(b.dcf, 0)} to ${f.usd(b.pe, 0)} a share, which is too wide to support a strong view.`,
      "What would change our mind: evidence that margins can stay near today's level after the current building boom. The main risks are a cut in spending by a few very large customers, competition from custom chips, and export controls.",
    ],
    marketTable: [["Measure", "Figure", "Source"], [
      ["FY2026 revenue", "$215.9B, up 65%", "[1]"], ["FY2026 Data Center revenue", "$193.7B, up 68%", "[1]"],
      ["Q1 FY2027 revenue guidance", "$78.0B, plus or minus 2%", "[1]"], ["2026 capital spending, four largest buyers", "More than $630B", "[3]"],
      ["Our FY2027 revenue forecast", f.bn(y[0].revenue, 0), "Assumption"]], [3, 3, 1.4]],
    market: [
      "Demand depends on a small group. Hyperscalers, the largest cloud companies, were slightly over half of Data Center revenue in the last quarter [2]. Amazon plans about $200B of capital spending in 2026, Alphabet up to $185B and Meta up to $135B [3].",
      `**Check on the forecast.** First-quarter guidance of $78B is $312B at a yearly rate. Our ${f.bn(y[0].revenue, 0)} needs about 5% growth in each following quarter. Growth was 20% in the last one [1].`,
      "NVIDIA does not publish unit sales or average prices, so this report does not estimate them.",
    ],
    businessTable: [["Segment, FY2026", "Revenue", "Share", "Growth"], [
      ["Data Center", "$193.7B", f.pct(193.7 / 215.938, 0), "+68%"], ["Gaming", "$16.0B", f.pct(16 / 215.938, 0), "+41%"],
      ["Professional Visualization", "$3.2B", f.pct(3.2 / 215.938, 0), "+70%"], ["Automotive", "$2.3B", f.pct(2.3 / 215.938, 0), "+39%"]], [3, 1.5, 1, 1]],
    business: [
      "Segment figures are from the FY2026 results [1]. Smaller lines are not shown, so they do not add up to the total.",
      "**Software and full systems.** NVIDIA sells processors, networking and the software developers use together. That makes switching costly, though we have no reliable figure for how costly.",
      "**Scale.** NVIDIA spent $18.5B on research and development in FY2026 [4]. That is more than half of AMD's entire 2025 revenue of $34.6B [4].",
      "**Supply.** It had $95.2B of supply commitments at year end [2]. That secures capacity, but becomes a burden if demand falls.",
    ],
    competition: [
      `AMD sells the closest alternative. Broadcom and Marvell help large customers design their own chips, and Arista competes in networking. NVIDIA's operating margin of ${f.pct(x.reported.operating_income / x.reported.revenue, 0)} is about twice the peer median of ${f.pct(r.peers.median.operating_margin, 0)}.`,
      "That gap is both the strength and the worry. It shows pricing power today, and gives every large customer a reason to look for a cheaper option. We expect the gap to narrow and build that into the forecast.",
    ],
    management: [["Jensen Huang", "Founder, President and CEO", "Has led the company since founding it in 1993 [5]"], ["Colette Kress", "Executive Vice President and CFO", "Oversaw FY2026 revenue growth of 65% at a 71.1% gross margin [1]"]],
    governance: ["NVIDIA returned $41.1B to shareholders in FY2026 and had $58.5B left under its buyback authorization [1]. The main governance risk is reliance on its founder."],
    macro: [
      "**Export controls.** Guidance assumes no Data Center compute revenue from China [1]. NVIDIA took a $4.5B charge in the first quarter of FY2026 for H20 chips made for that market [2]. Any reopening would be upside to our forecast.",
      `**Interest rates.** NVIDIA's shares move much more than the market, so its cost of capital is high. A WACC one point lower would raise the cash flow value from ${f.usd(b.dcf, 0)} to ${f.usd(r.sensitivity.prices[0][2], 0)}.`,
    ],
    returns: "NVIDIA creates a great deal of value on the capital it uses. Returns this high attract competition, so we do not assume they last.",
    assumptions: [
      ["Revenue growth", `${f.pct(y[0].growth, 0)} falling to ${f.pct(y[9].growth, 0)}`, "First year follows guidance. Later years slow as the base grows and customers move from building to replacing."],
      ["Operating margin", `${f.pct(y[0].operating_margin, 0)} falling to ${f.pct(y[9].operating_margin, 0)}`, "First year follows guidance for 74.9% gross margin and $7.7B of quarterly costs [1]. Then competition reduces it."],
      ["Tax rate", f.pct(x.dcf.tax_rate, 0), "Middle of the 17% to 19% guidance [1]"],
      ["Capital spending", f.pct(0.03, 0) + " of revenue", "In line with $6.0B in FY2026 [1]"],
      ["Working capital", f.pct(x.dcf.working_capital_pct, 0) + " of added revenue", "Inventory more than doubled to $21.4B in FY2026 [1]"],
      ["Long-run growth", f.pct(x.dcf.terminal_growth, 0), "Close to long-run growth in the whole economy"],
    ],
    peers: "Marvell's P/E is lowered by unusually high net income relative to its operating profit, so its EV/EBITDA is also worth reading with care.",
    blend: "Cash flow has the most weight because the peer multiples assume that today's boom continues. Peer P/E has the least because Marvell and AMD earnings are hard to compare.",
    scenarios: ["Spending keeps rising and margins hold", "Results follow guidance and growth slows", "Large customers cut orders and prices fall"],
    risks: [
      ["Large customers cut spending", "High", "25%", "Published 2026 budgets are still rising [3]; growth outside hyperscalers was faster [2]"],
      ["Custom chips take share", "High", "40%", "Partly in the forecast, through lower margins"],
      ["Tighter export controls", "Medium", "25%", "Guidance already excludes China compute [1]"],
      ["Supply commitments exceed demand", "Medium", "20%", `${f.bn(x.reported.cash)} of cash and short-term investments [4]`],
      ["Loss of the founder", "Medium", "5%", "No specific mitigant found"]],
    breaker: "The case for holding fails if Data Center revenue falls for two quarters in a row.",
    exits: [`Buy below ${f.usd(r.price_target / 1.15, 0)}, where the target offers 15% upside.`, "Raise the target if gross margin stays near 75% while growth slows.", "Sell if Data Center revenue falls for two quarters in a row, or gross margin drops below 65%.", "Holders worried about a spending cut can limit losses with put options. We have not priced a hedge."],
    sources: [
      ["NVIDIA, fourth quarter and fiscal 2026 results, February 25, 2026", "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Fourth-Quarter-and-Fiscal-2026/default.aspx"],
      ["NVIDIA, Q4 FY2026 CFO commentary", "https://s201.q4cdn.com/141608511/files/doc_financials/2026/Q426/Q4FY26-CFO-Commentary.pdf"],
      ["Fortune, \u201CWhat is a data center?\u201D, February 6, 2026", "https://fortune.com/2026/02/06/what-is-a-data-center-capex-spending-630-billion-dollars-amazon-microsoft-google-meta"],
      ["Yahoo Finance, annual financial statements and daily prices", "https://finance.yahoo.com/quote/NVDA/financials"],
      ["NVIDIA, executive biographies", "https://nvidianews.nvidia.com/bios"],
      ["Federal Reserve Bank of St. Louis, series DGS10", "https://fred.stlouisfed.org/series/DGS10"],
      ["Aswath Damodaran, \u201CThe Price of Risk\u201D, March 2026", "https://aswathdamodaran.blogspot.com/2026/03/the-price-of-risk-equity-risk-premium.html"],
    ],
  };
};
