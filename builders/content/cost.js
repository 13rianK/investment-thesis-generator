// Words for the Costco example. r = calculated results, x = inputs, f = number formats.
module.exports = (r, x, f) => {
  const y = r.intrinsic.years, d = x.dcf, sc = r.scenarios.rows;
  return {
    summary: [
      `Costco runs 924 membership warehouses and earns much of its profit from membership fees [1]. **We rate it ${r.rating} with a target of ${f.usd(r.price_target)}, ${f.pct(Math.abs(r.upside), 0)} below the ${f.usd(r.price)} price.**`,
      `**The business is excellent. The price assumes too much.** Investors pay ${f.x(r.trailing_pe)} trailing earnings for a company whose sales grow about 8% a year. Our cash flow model already assumes ten years of growth and rising margins, and still reaches only ${f.usd(r.intrinsic.per_share, 0)}.`,
      `The premium could last for years, because Costco is steady and investors value that. Even so, the odds are poor. Our best case gains ${f.pct(sc[0].return, 0)} and our worst case loses ${f.pct(-sc[2].return, 0)}. The likely trigger for a lower price is a slowdown in sales growth.`,
    ],
    marketTable: [["Measure", "Figure", "Source"], [
      ["Revenue, last 12 months", f.bn(x.reported.revenue), "[1] [2]"], ["Comparable sales, latest quarter", "+7.4%, or +6.7% adjusted", "[1]"],
      ["Paid members", "82.1 million, up 4.8%", "[3]"], ["U.S. and Canada renewal rate", "92.1%", "[3]"], ["Planned openings, FY2026", "28 net new warehouses", "[3]"]], [3, 3, 1.4]],
    market: [
      `**Sales per warehouse.** Revenue of ${f.bn(x.reported.revenue)} across 924 warehouses is about ${f.usd((x.reported.revenue * 1000) / 924, 0)}M each. Adding 28 a year grows the count by ${f.pct(28 / 924)}, so most growth must come from existing warehouses.`,
      `**Fees matter most.** Membership fees were $1.36B in the quarter, equal to ${f.pct(1.355 / 2.606, 0)} of operating income [1]. Fee income rose 13.6%, but only about 7.5% without the 2024 fee increase and currency effects [3].`,
    ],
    businessTable: [["Quarter ended February 15, 2026", "Figure", "Change"], [
      ["Net sales", "$68.2B", f.chg(68.242 / 62.53 - 1)], ["Membership fees", "$1.36B", f.chg(1.355 / 1.193 - 1)], ["Operating income", "$2.61B", f.chg(2.606 / 2.316 - 1)], ["Diluted earnings per share", "$4.58", f.chg(4.58 / 4.02 - 1)]], [4, 1.5, 1.5]],
    business: [
      "Figures are from the second-quarter results [1].",
      "**Low prices paid for by fees.** Costco keeps its gross margin near 11% [3], far below other retailers, and earns its profit from members. In the United States a membership costs $65, or $130 for the Executive level [4].",
      "**Loyal members.** A renewal rate above 92% shows that members see the value. The rate slipped 0.1 points from the previous quarter [3].",
      "**Kirkland Signature.** Management says its own brand usually offers 15% to 20% more value than national brands [3].",
    ],
    competition: [
      `Walmart, which owns Sam's Club, and BJ's are the direct rivals. Target and Kroger compete for the same household budget. Costco's return on equity of ${f.pct(r.returns.roe, 0)} is above the peer median of ${f.pct(r.peers.median.roe, 0)}, and it grows faster.`,
      `Quality deserves a premium. The question is how much. Costco trades at ${f.x(r.trailing_pe)} earnings, against ${f.x(r.peers.rows[0].pe)} for Walmart and ${f.x(r.peers.rows[1].pe)} for BJ's.`,
    ],
    management: [["Ron Vachris", "President and CEO", "CEO since January 1, 2024, after Craig Jelinek [5]"], ["Gary Millerchip", "CFO", "Joined from Kroger and became CFO in March 2024 [5]"]],
    governance: ["Both leaders are fairly new in their roles, but the strategy has not changed. We found no governance concern large enough to change the valuation."],
    macro: [
      "**Tariffs.** Management called the outlook \u201Cextremely fluid\u201D [3]. Costco can switch products more easily than most retailers because it sells fewer of them.",
      "**Household budgets.** Shoppers often look for value in a slowdown, which helps Costco. The larger risk is to the P/E investors are willing to pay, not to sales.",
    ],
    returns: "Costco creates real value on its capital. That supports a premium price, but not any price.",
    assumptions: [
      ["Revenue growth", `${f.pct(y[0].growth, 0)} falling to ${f.pct(y[9].growth, 0)}`, "First year matches the last six months. It then slows as the company grows."],
      ["Operating margin", `${f.pct(y[0].operating_margin)} rising to ${f.pct(y[9].operating_margin)}`, `Now ${f.pct(x.reported.operating_income / x.reported.revenue)}. Fees and efficiency lift it.`],
      ["Capital spending", `${f.pct(d.capex_pct.from, 2)} falling to ${f.pct(d.capex_pct.to, 1)} of revenue`, "FY2026 plan is about $6.5B [3]"],
      ["Working capital", "Adds cash equal to 3% of added revenue", "Costco sells goods before it pays suppliers"],
      ["Tax rate", f.pct(d.tax_rate, 0), "Close to the current rate [1]"], ["Long-run growth", f.pct(d.terminal_growth, 0), "Close to long-run growth in the whole economy"],
    ],
    peers: "Kroger's P/E is inflated by unusually low net income relative to its EBITDA. No peer matches Costco's growth and loyalty, so these methods are likely to undervalue it.",
    blend: "Cash flow has the most weight because Costco is predictable and its peers are weaker businesses. The peer methods get 20% each for that reason.",
    scenarios: ["Sales growth holds and the premium rises", "Steady growth with a slightly lower P/E", "Sales growth slows and the premium shrinks"],
    risks: [
      ["The premium lasts (risk to our SELL)", "High", "50%", "The scenarios already assume high P/E ratios in two of three cases"],
      ["Sales growth speeds up (risk to our SELL)", "Medium", "20%", "Would raise the target, but not to today's price on its own"],
      ["Members resist the next fee increase", "Medium", "15%", "Renewals fell only slightly after the 2024 increase [3]"], ["Tariffs raise costs", "Medium", "35%", "Limited product range makes switching easier"]],
    breaker: "Our view is wrong if comparable sales grow above 8% for a year while margins rise faster than we assume.",
    exits: [`Interest starts below ${f.usd(r.price_target / 1.15, 0)}, where the target offers 15% upside.`, "Holders with large gains can reduce in stages, since the premium may last.", "Change the view if operating margin passes 4.5% well before our forecast does.", "We do not suggest betting against the stock. A high price can stay high."],
    sources: [
      ["Costco, second quarter fiscal 2026 results, March 5, 2026", "https://investor.costco.com/news/news-details/2026/Costco-Wholesale-Corporation-Reports-Second-Quarter-and-Year-to-Date-Operating-Results-for-Fiscal-2026-and-February-Sales-Results/default.aspx"],
      ["Costco, fourth quarter fiscal 2025 results, September 25, 2025", "https://investor.costco.com/news/news-details/2025/Costco-Wholesale-Corporation-Reports-Fourth-Quarter-and-Fiscal-Year-2025-Operating-Results/default.aspx"],
      ["Costco, second quarter fiscal 2026 earnings call, transcript by The Motley Fool", "https://www.fool.com/earnings/call-transcripts/2026/03/05/costco-cost-q2-2026-earnings-call-transcript/"],
      ["Axios, Costco membership fee increase, August 31, 2024", "https://www.axios.com/2024/08/31/costco-membership-cost-increase-2024-renewal-price"],
      ["CFO Dive, Costco CFO and CEO changes, February 2024", "https://www.cfodive.com/news/costco-cfo-gary-millerchip-kroger-richard-galanti-exits/706690/"],
      ["Yahoo Finance, annual financial statements and daily prices", "https://finance.yahoo.com/quote/COST/financials"],
      ["Federal Reserve Bank of St. Louis, series DGS10", "https://fred.stlouisfed.org/series/DGS10"],
      ["Aswath Damodaran, \u201CThe Price of Risk\u201D, March 2026", "https://aswathdamodaran.blogspot.com/2026/03/the-price-of-risk-equity-risk-premium.html"],
    ],
  };
};
