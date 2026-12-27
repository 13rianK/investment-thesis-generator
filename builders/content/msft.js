// Words for the Microsoft example. r = calculated results, x = inputs, f = number formats.
module.exports = (r, x, f) => {
  const b = Object.fromEntries(r.blend.map((q) => [q.method, q.value]));
  const y = r.intrinsic.years, d = x.dcf;
  return {
    summary: [
      `Microsoft sells business software and cloud computing to most large organizations. **We rate it ${r.rating} with a 12-month target of ${f.usd(r.price_target)}, ${f.chg(r.upside)} from the ${f.usd(r.price)} price.**`,
      `**The price looks about right.** Three separate methods land between ${f.usd(b.ev_ebitda, 0)} and ${f.usd(b.dcf, 0)}. Azure grew 39% in the latest quarter [1], but spending is growing faster. Capital spending reached $37.5B in one quarter, and free cash flow fell to $5.9B [2]. The market seems to be weighing the same two facts we are.`,
      "What would change our mind: signs that AI spending earns a good return, such as capital spending levelling off while Azure keeps growing above 30%. The main risks are low returns on that spending and dependence on OpenAI.",
    ],
    marketTable: [["Measure", "Figure", "Source"], [
      ["Revenue, last 12 months", f.bn(x.reported.revenue), "[1] [3]"], ["Azure growth, latest quarter", "39%, or 38% without currency effects", "[1]"],
      ["Contracted future revenue", "$625B, about 45% from OpenAI", "[2]"], ["Paid Microsoft 365 Copilot seats", "15 million", "[2]"],
      ["Paid Microsoft 365 commercial seats", "More than 450 million", "[2]"]], [3, 3, 1.4]],
    market: [
      `**Copilot has room to grow.** The 15 million paid seats are ${f.pct(15 / 450)} of commercial seats. At a list price of $30 a month [5], each extra 10 million seats would add $3.6B a year before discounts. That is ${f.pct(3.6 / x.reported.revenue)} of revenue, so Copilot alone does not move the valuation much.`,
      "**Cloud is the larger driver.** Microsoft Cloud brought in $51.5B in the quarter, up 26% [1], at a 67% gross margin [2].",
    ],
    businessTable: [["Segment, quarter ended December 2025", "Revenue", "Growth"], [
      ["Productivity and Business Processes", "$34.1B", "+16%"], ["Intelligent Cloud", "$32.9B", "+29%"], ["More Personal Computing", "$14.3B", "-3%"]], [4, 1.5, 1.5]],
    business: [
      "Segment figures are from the second-quarter results [1].",
      "**Built into daily work.** With more than 450 million paid commercial seats, Microsoft can sell new products to customers it already has.",
      "**Long contracts.** Contracted future revenue has an average length of about 2.5 years [2]. That gives good visibility, but close to half of it depends on one customer, OpenAI.",
    ],
    competition: [
      `Amazon and Alphabet are the main cloud rivals, Oracle competes in databases and AI computing, and Salesforce and Adobe compete in business software. Microsoft's operating margin of ${f.pct(x.reported.operating_income / x.reported.revenue, 0)} is well above the peer median of ${f.pct(r.peers.median.operating_margin, 0)}.`,
      "All the large cloud companies are spending heavily at once. If supply catches up with demand, prices could fall for everyone.",
    ],
    management: [["Satya Nadella", "Chairman and CEO", "Leads the cloud and AI strategy described on the earnings call [2]"], ["Amy Hood", "Executive Vice President and CFO", "CFO since May 2013 [4]"]],
    governance: ["Microsoft returned $12.7B to shareholders in the quarter through dividends and buybacks, up 32% [2]. We found no governance concern large enough to change the valuation."],
    macro: [
      "**Component costs.** Management said rising memory prices would increase capital spending [2].",
      `**Interest rates.** Much of the value lies far in the future. A WACC one point higher would lower the cash flow value from ${f.usd(b.dcf, 0)} to ${f.usd(r.sensitivity.prices[4][2], 0)}.`,
    ],
    returns: "Net income includes a $7.6B accounting gain on OpenAI in the latest quarter [1]. We remove that gain from the earnings used for the P/E method.",
    assumptions: [
      ["Revenue growth", `${f.pct(y[0].growth, 1)} falling to ${f.pct(y[9].growth, 1)}`, "First year matches guidance of 15% to 17% for the next quarter [2]. It then slows with size."],
      ["Operating margin", `${f.pct(y[0].operating_margin, 0)} falling to ${f.pct(y[9].operating_margin, 0)}`, "Starts near today's level. The cost of new data centers then reaches the income statement."],
      ["Capital spending", `${f.pct(d.capex_pct[0], 0)} falling to ${f.pct(d.capex_pct[9], 0)} of revenue`, "Cash spending was $29.9B on $81.3B of revenue in the latest quarter [2]. It falls as the building phase ends."],
      ["Depreciation", `${f.pct(d.depreciation_pct[0], 0)}, peaking at ${f.pct(Math.max(...d.depreciation_pct), 0)}`, "Follows capital spending with a delay"],
      ["Tax rate", f.pct(d.tax_rate, 0), "Close to the current rate [1]"], ["Long-run growth", f.pct(d.terminal_growth, 0), "Close to long-run growth in the whole economy"],
    ],
    peers: "Oracle's figures are the oldest, from the fiscal year ended May 2025, so its multiples are overstated.",
    blend: "Cash flow has half the weight because contracts make revenue fairly predictable. The two peer methods share the rest.",
    scenarios: ["AI spending pays off and growth holds", "Growth slows gradually and margins ease", "Returns on AI spending disappoint"],
    risks: [
      ["AI spending earns a low return", "High", "30%", "About two-thirds of it goes to short-lived equipment that can be cut quickly [2]"],
      ["OpenAI cannot meet its commitments", "High", "20%", "The rest of contracted revenue grew 28% [2]"],
      ["Cloud price competition", "Medium", "30%", "Long contracts and bundled software"], ["Regulators limit bundling", "Medium", "15%", "No specific mitigant found"],
      ["Copilot sells slowly", "Low", "40%", "Small share of revenue today"]],
    breaker: "The case for holding fails if Azure growth drops below 25% for two quarters while capital spending keeps rising.",
    exits: [`Buy below ${f.usd(r.price_target / 1.15, 0)}, where the target offers 15% upside.`, "Raise the target if free cash flow recovers while Azure grows above 30%.", "Sell if Azure growth stays below 25% for two quarters while spending rises.", "No hedge is suggested. We have not priced one."],
    sources: [
      ["Microsoft, FY2026 second quarter results, January 28, 2026", "https://news.microsoft.com/source/2026/01/28/microsoft-cloud-and-ai-strength-drives-second-quarter-results-3/"],
      ["Microsoft, FY2026 second quarter earnings call, transcript by The Motley Fool", "https://www.fool.com/earnings/call-transcripts/2026/01/28/microsoft-msft-q2-2026-earnings-call-transcript/"],
      ["Microsoft, FY2025 second quarter results (year-earlier figures)", "https://www.sec.gov/Archives/edgar/data/0000789019/000095017025010484/msft-ex99_1.htm"],
      ["Microsoft, announcement of Amy Hood as CFO, May 8, 2013", "https://news.microsoft.com/source/2013/05/08/microsoft-names-corporate-vice-president-amy-hood-as-new-microsoft-chief-financial-officer/"],
      ["TechTarget, Microsoft 365 Copilot pricing", "https://www.techtarget.com/searchenterprisedesktop/answer/How-does-Microsoft-365-Copilot-pricing-and-licensing-work"],
      ["Yahoo Finance, annual financial statements and daily prices", "https://finance.yahoo.com/quote/MSFT/financials"],
      ["Federal Reserve Bank of St. Louis, series DGS10", "https://fred.stlouisfed.org/series/DGS10"],
      ["Aswath Damodaran, \u201CThe Price of Risk\u201D, March 2026", "https://aswathdamodaran.blogspot.com/2026/03/the-price-of-risk-equity-risk-premium.html"],
    ],
  };
};
