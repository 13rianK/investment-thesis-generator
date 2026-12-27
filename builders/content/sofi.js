// Words for the SoFi example. r = calculated results, x = inputs, f = number formats.
module.exports = (r, x, f) => {
  const y = r.intrinsic.years, m = x.residual_income;
  return {
    summary: [
      `SoFi is an online bank that also sells investing, credit cards and banking software. **We rate it ${r.rating} with a target of ${f.usd(r.price_target)}, ${f.pct(Math.abs(r.upside), 0)} below the ${f.usd(r.price)} price.** A target that low would normally mean SELL. But reasonable changes to our assumptions give targets from ${f.usd(r.stress_test.low)} to ${f.usd(r.stress_test.high)}, so we do not have the confidence for one.`,
      `**Growth is real, but the price already counts on much of it.** SoFi trades at ${f.x(r.trailing_pe)} the $0.60 a share it expects to earn in 2026 [1]. It earned ${f.pct(r.returns.roe)} on its equity last year, below its ${f.pct(r.wacc.cost_of_equity)} cost of equity. Our model assumes that return almost triples by 2032, and still gives ${f.usd(r.intrinsic.per_share)}.`,
      "The answer depends mostly on two judgments: how profitable SoFi becomes, and whether it should be compared with fast growers such as Nu and Robinhood or with a wider group. A return on equity above 15% within three years would support a higher target.",
    ],
    marketTable: [["Measure", "Figure", "Source"], [
      ["Adjusted net revenue, 2025", "$3.59B, up 38%", "[1]"], ["Members", "13.7 million, up 35%", "[1]"], ["Deposits", "$37.5B, up from $26.0B", "[1]"],
      ["2026 adjusted net revenue guidance", "About $4.66B, up 30%", "[1]"], ["2026 adjusted earnings per share guidance", "About $0.60", "[1]"]], [3, 3, 1.4]],
    market: [
      `**Revenue per member.** Adjusted revenue of $3.59B across 13.7 million members is about ${f.usd(3591.4 / 13.651, 0)} each, counting revenue that does not come from members. Members grew 35% and revenue 38%, so growth comes mostly from adding people, not from earning more from each.`,
      "**Medium-term plan.** Management expects adjusted revenue to grow at least 30% a year through 2028, and adjusted earnings per share 38% to 42% a year [1]. Our forecast is close to that plan for total profit.",
    ],
    businessTable: [["Segment, 2025", "Net revenue", "Growth", "Contribution margin"], [
      ["Lending", "$1.85B", "+24%", "55%"], ["Financial Services", "$1.54B", "+88%", "51%"], ["Technology Platform", "$0.45B", "+14%", "32%"]], [3, 1.4, 1, 1.6]],
    business: [
      "Figures are from the 2025 results [1].",
      "**Low-cost funding.** A bank charter lets SoFi fund loans with deposits. Its net interest margin was 5.85% in 2025 [1].",
      "**A shift toward fees.** Financial Services grew 88% and needs less capital than lending. Fees for arranging loans for others reached $575.9M [1].",
      "**A weak spot.** Technology Platform accounts fell 23% to 128 million [1].",
    ],
    competition: [
      `Nu and Robinhood are the fast-growing comparisons. Ally is the closest traditional one, and PayPal and Block compete for the same customers. SoFi's ${f.pct(r.returns.roe)} return on equity compares with ${f.pct(r.peers.rows[0].roe, 0)} at Nu and ${f.pct(r.peers.rows[1].roe, 0)} at Robinhood.`,
      "That is the center of our view. SoFi is priced like the fast growers but does not yet earn returns like them.",
    ],
    management: [["Anthony Noto", "CEO", "Has led SoFi since February 2018 [2]"], ["Chris Lapointe", "CFO", "CFO since September 2020 [2]"]],
    governance: ["SoFi sold about $1.5B of new shares at $27.50 in December 2025 [3]. That strengthened the bank, but increased the share count. Shares outstanding rose 16% over the year [1]."],
    macro: [
      "**Credit losses.** The personal loan charge-off rate improved to 2.86% in 2025 from 3.54% [1]. A recession would reverse that.",
      "**Interest rates.** Lower rates help loan demand but can squeeze the margin between loans and deposits.",
    ],
    returns: "We leave out ROIC because deposits are part of a bank's business, not ordinary debt. The new shares sold in December raised equity before they could earn a return, which lowers ROE for now.",
    assumptions: [
      ["Return on equity", `${f.pct(y[0].roe)} rising to ${f.pct(y[9].roe, 0)}`, "First year matches guidance for about $825M of net income [1]. It then climbs as the bank grows into its capital."],
      ["Long-run return on equity", f.pct(m.terminal_roe, 0), "Above the cost of equity, so we assume SoFi keeps an advantage"],
      ["Dividends", "None", "All profit is kept to fund growth"], ["Long-run growth", f.pct(m.terminal_growth, 0), "Close to long-run growth in the whole economy"],
      ["Diluted shares", "1.326B", "Fourth-quarter figure without convertible notes [1]"],
    ],
    peers: `We apply the median P/E to SoFi's 2026 guidance, not its lower 2025 earnings, which favors SoFi. EV/EBITDA is not used because it does not suit a bank.`,
    blend: "The residual income model has the most weight because it fits a bank. The peers differ widely from each other, so the other two methods get less.",
    scenarios: ["Growth beats the plan and enthusiasm holds", "SoFi meets its 2026 guidance", "Credit losses rise and growth slows"],
    risks: [
      ["Fee income grows faster than we expect (upside)", "High", "30%", "Our model already lets returns almost triple"], ["Investors keep paying a high P/E (upside)", "High", "35%", "The bull case covers this"],
      ["Credit losses rise", "High", "25%", "Capital ratio of 22.8%, against a 7.0% minimum [1]"], ["More share sales", "Medium", "25%", "Capital is now well above requirements"]],
    breaker: "The case for holding becomes a case for buying if return on equity passes 12% by 2027 without a rise in credit losses.",
    exits: [`Buying becomes attractive below ${f.usd(r.price_target / 1.15)}, where the target offers 15% upside.`, "Raise the target if quarterly net income runs well ahead of the $825M plan.", "Lower it if the personal loan charge-off rate passes 3.5%.", "We do not suggest betting against the stock. Its price swings are large in both directions."],
    sources: [
      ["SoFi Technologies, fourth quarter 2025 results, January 30, 2026", "https://www.sec.gov/Archives/edgar/data/1818874/000181887426000008/a2025q4earningsrelease.htm"],
      ["SoFi Technologies, 2025 proxy statement", "https://www.sec.gov/Archives/edgar/data/1818874/000181887425000060/sofi-20250415.htm"],
      ["SoFi Technologies, pricing of public offering, December 4, 2025", "https://www.businesswire.com/news/home/20251204760313/en/SoFi-Technologies-Inc.-Announces-Pricing-of-Public-Offering-of-Common-Stock/"],
      ["Yahoo Finance, annual financial statements and daily prices", "https://finance.yahoo.com/quote/SOFI/financials"],
      ["Federal Reserve Bank of St. Louis, series DGS10", "https://fred.stlouisfed.org/series/DGS10"],
      ["Aswath Damodaran, \u201CThe Price of Risk\u201D, March 2026", "https://aswathdamodaran.blogspot.com/2026/03/the-price-of-risk-equity-risk-premium.html"],
    ],
  };
};
