# Investment Thesis Generator

A structured equity analysis skill for Claude that produces publication-ready investment thesis Word documents (.docx). Designed for buy-side analysts, portfolio managers, and serious individual investors who need rigorous, data-driven equity research — not generic company descriptions.

## What It Does

Given any publicly traded company, this skill produces a 6–14 page investment thesis document with:

- A **mispricing thesis** as the central organizing principle — "what does the market believe that is incorrect, and what is the catalyst for re-pricing?"
- **Confidence-weighted valuation** blending DCF, EV/EBITDA comps, and P/E comps (weighted by reliability, not equal-averaged)
- **Capital efficiency analysis** (ROIC, ROE, ROA) with component derivations, peer benchmarking, and vs. WACC indicators
- **Tactical technical analysis** framed for 3–6 month position managers with entry/exit/hedging signal tables
- **Full WACC derivation appendix** with sourced sub-components
- Numbered endnote sourcing throughout
- **Calculated valuations.** A Python script does all the arithmetic, so the numbers add up and can be reproduced

The skill will recommend HOLD when no mispricing exists — it does not manufacture buy cases.

## Document Structure

| # | Section | Pages | Purpose |
|---|---------|-------|---------|
| 1 | Executive Summary & Mispricing Thesis | 1 | Recommendation, price target, what the market is getting wrong |
| 2 | Market Opportunity & Unit Economics | 1–2 | TAM/SAM/SOM sizing + unit-level revenue model validation |
| 3 | Business Overview & Competitive Moats | 1–2 | Revenue model, quantified moats, product roadmap |
| 4 | Competitive Landscape | 1 | Business-model-comparable peer table with ROIC column |
| 5 | Management & Governance | 0.5 | Execution track record, comp alignment, insider activity |
| 6 | Macroeconomic & Regulatory Context | 0.5–1 | Only factors with quantifiable earnings impact |
| 7 | Fundamental Valuation | 2–3 | Capital efficiency table, DCF, comps, scenario analysis |
| 8 | Technical Analysis & Trading Signals | 0.5–1 | Entry zone, stop-loss, take-profit, hedging triggers |
| 9 | Investment Risks & Mitigants | 1 | 5–7 MECE risks with specific, actionable mitigants |
| 10 | Exit Strategy & Hedging | 0.5 | Upside/downside triggers, specific hedge structures |
| 11 | Sources | 1 | Numbered endnotes referenced throughout |
| A | Appendix: WACC Derivation | 1 | Full component breakdown with sources and arithmetic |

## How the Pieces Fit Together

```
inputs (JSON)  ──►  valuation.py  ──►  results  ──►  Word report
 figures and         all the math       target,        words quote
 assumptions                            rating         the results
```

```
investment-thesis-generator/
├── skill/                          # What you install in Claude
│   ├── SKILL.md                    # Main workflow and instructions
│   ├── scripts/valuation.py        # WACC, returns, DCF, bank model, peers, target, rating
│   └── references/                 # Valuation, trading and writing guides
├── builders/
│   ├── build_report.js             # Builds the four example reports
│   └── content/                    # The words for each example
├── examples/
│   ├── inputs/                     # Figures and assumptions for each example
│   └── *.docx                      # The finished reports
└── tests/                          # Checks for valuation.py
```

## Key Design Decisions

**Mispricing-first architecture.** Every section connects back to the central thesis. If a paragraph could appear in the company's investor presentation, it doesn't belong in this document — the skill is trained to surface what *you* see that consensus is missing.

**Business-model comps, not sector comps.** Peer selection uses customer type, revenue model, margin profile, and growth stage — not GICS classification. A GPU monopolist selling to hyperscalers is not comparable to a diversified chip company selling to handset OEMs.

**Capital efficiency as a threshold gate.** The ROIC/ROE/ROA table appears *before* the DCF in Section 7 because it answers the threshold question: is this company creating value above its cost of capital? If ROIC < WACC, growth destroys value — the DCF needs to account for this directly.

**Metric selection framework:**
- **ROIC** (default): Strips out financing decisions; best for cross-company comparison
- **ROE**: Best for same-industry equity-funded comparisons (banks, insurers, REITs)
- **ROA**: Best for capital-intensive industries where the asset base IS the business

**Confidence-weighted valuation.** Methods are weighted by reliability for each specific company, not equal-averaged. The skill states the rationale for each weight assignment.

**Tactical technical analysis.** Framed for a 3–6 month position manager, not a long-term holder. Provides specific entry zones, stop-losses, take-profit levels, and hedging triggers — not vague trend commentary.

## Example Reports

All four are priced at the close on March 6, 2026. Reported figures come from company
filings, press releases and Yahoo Finance.

| Company | Rating | Price | Target | Range of targets | Reward-to-risk | Main model |
|---|---|---|---|---|---|---|
| NVIDIA | HOLD | $177.82 | $163.58 | $144.28 to $210.35 | 1.4 : 1 | DCF |
| Microsoft | HOLD | $408.96 | $414.73 | $369.30 to $469.68 | 3.0 : 1 | DCF |
| Costco | SELL | $998.10 | $564.19 | $487.15 to $683.56 | 0.4 : 1 | DCF |
| SoFi | HOLD | $18.90 | $13.84 | $11.45 to $22.88 | 0.6 : 1 | Bank (residual income) |

**How ratings work.** BUY needs a target at least 15% above the price and a reward-to-risk
ratio of 2 : 1. SELL needs a target at least 15% below the price. The script then changes one
assumption at a time. A BUY or SELL that does not point the same way every time becomes a
HOLD. That is why SoFi is a HOLD: its target is 27% below the price, but one reasonable
change puts it above.

**These examples were corrected in December 2026.** The first versions had wrong company
facts and valuation math that did not follow from its own inputs, and this table listed
targets that did not match the reports. The figures were replaced from sources, the math
moved into a script, and all four ratings were worked out again. They still use only
information available in March 2026.

Growth rates, margins, method weights and scenarios are assumptions. Small changes can
change a rating, so read these as examples of the method, not as advice on the shares.

## Usage

### As a Claude Skill

Place the `skill/` directory in your Claude skills folder. The skill triggers on requests like:
- "Write an investment thesis on AAPL"
- "What do you think about MSFT as an investment?"
- "Deep dive on Tesla"
- "Bull/bear case for AMZN"

### Running the Valuation Yourself

`valuation.py` needs only Python 3:

```bash
python skill/scripts/valuation.py examples/inputs/nvda.json
python -m unittest discover tests
```

To rebuild the example reports, you also need Node.js:

```bash
npm install docx
node builders/build_report.js all
```

## Methodology References

The `skill/references/` directory contains three methodology guides:

- **fundamental-analysis.md** — DCF model construction (revenue projection, margin trajectory, terminal value, WACC), capital efficiency analysis (ROIC/ROE/ROA with component derivations and edge cases), comparable companies analysis, confidence-weighted valuation blending, and probability-weighted scenario analysis
- **technical-analysis.md** — Tactical signal framework for 3–6 month positions including trend identification, momentum indicators (RSI, MACD), volume analysis, support/resistance mapping, and hedge trigger definitions
- **thesis-structure.md** — Section-by-section writing guide with formatting standards, table templates, and quality rules for each of the 12 document sections

## Limitations

- Financial data is sourced via web search at generation time — check key figures against company filings
- The script guarantees the arithmetic, not the assumptions behind it
- Technical analysis levels reflect conditions at the time of generation and decay quickly
- The skill generates analysis and recommendations but is not financial advice
- Price targets are self-derived (DCF or bank model, plus comps), not scraped from analyst consensus
- Peer multiples in the examples use past earnings, not analyst forecasts

## License

MIT
