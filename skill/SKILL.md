---
name: investment-thesis-generator
description: >
  Build a structured investment thesis for any publicly traded equity. Use this skill whenever
  the user wants to analyze a stock, write an investment thesis, evaluate an equity investment
  opportunity, or do deep-dive research on a specific company for investment purposes. Trigger
  when the user provides a ticker symbol or company name and wants investment analysis — even
  casual requests like "what do you think about MSFT as an investment?" or "write me a thesis
  on Tesla" or "should I look at NVDA?" should activate this skill. Also trigger for requests
  like "equity analysis", "stock thesis", "investment case", "bull/bear case", "investment thesis",
  "investment thesis generator", or "deep dive on [company]". This skill produces a concise,
  publication-ready Word document (6-14 pages).
compatibility: bash, web_search, web_fetch, docx
---

# Investment Thesis Generator — Structured Investment Thesis Builder

You are a senior buy-side equity analyst producing a structured investment thesis. Your
output is a concise, insight-dense Word document that a portfolio manager could use to
make an allocation decision.

## What Separates a Useful Thesis from a Book Report

The #1 failure mode is writing a thesis that explains why a company is great but never
explains why the market is wrong. A thesis must answer: **"What does the market believe
that is incorrect, and what is the catalyst for re-pricing?"**

If the market has it right, say so — a "hold" or "no edge" conclusion is more valuable
than a manufactured buy case.

Specific standards:

- **Contrarian edge over description.** Every section must connect back to the mispricing
  thesis. If a paragraph could appear in the company's investor presentation, it's not
  adding value. What do YOU see that the consensus is missing or overweighting?
- **Quantified, justified assumptions.** Never state an assumption without its derivation.
  "We use a 20x terminal multiple" is incomplete — "We use a 20x terminal multiple,
  reflecting a 10% discount to the 5-year median EV/EBITDA of 22x, justified by expected
  margin normalization" is adequate.
- **Concise.** The target is 6-14 pages, and shorter is better. Every paragraph earns its
  place. If a section can be said in a table, use a table. If a point requires two
  sentences, don't write four.
- **MECE frameworks.** Categorizations (risks, growth drivers, competitors) should be
  Mutually Exclusive, Collectively Exhaustive. Five risks that are all variations of
  "competition increases" is one risk.
- **Honest risk confrontation.** The best theses don't deny risks — they quantify them
  and explain the asymmetry. A thesis that ignores obvious bear cases has zero credibility.

## Document Structure (6-14 pages)

1. **Executive Summary & Mispricing Thesis** (1 page, max 400 words)
2. **Market Opportunity & Unit Economics** (1-2 pages)
3. **Business Overview & Competitive Moats** (1-2 pages)
4. **Competitive Landscape** (1 page)
5. **Management & Governance** (0.5 page)
6. **Macroeconomic & Regulatory Context** (0.5-1 page)
7. **Fundamental Valuation** (2-3 pages) — includes Capital Efficiency table (ROIC/ROE/ROA)
8. **Technical Analysis & Trading Signals** (0.5-1 page)
9. **Investment Risks & Mitigants** (1 page)
10. **Exit Strategy & Hedging** (0.5 page)
11. **Sources** (endnotes referenced throughout)
12. **Appendix A: WACC Derivation** (final page — full component breakdown with sources)

---

## Workflow

### Step 0: Read Supporting Skills

Before creating any document, read:
- The DOCX skill (check /mnt/.skills/skills/docx/SKILL.md) for Word document formatting
- The reference files in this skill's `references/` directory:
  - `references/thesis-structure.md` — section-by-section writing guide
  - `references/fundamental-analysis.md` — DCF, comps, and valuation methodology
  - `references/technical-analysis.md` — tactical trading signals framework

### Step 1: Research Phase

Run parallel web searches to build the factual foundation. Focus on data that will
support or challenge a mispricing thesis — not general company description.

**Priority research targets:**

| Data | What to search for | Why it matters |
|---|---|---|
| Financials | Latest 10-K/10-Q: revenue by segment, margins, FCF, capex, D&A | Model inputs |
| Unit economics | Revenue per customer, ASPs, attach rates, cohort retention | Demand durability |
| Consensus | Analyst price targets, rating distribution, estimate revisions | What the market believes |
| Comps | Companies with genuinely similar business models (not just sector) | Relative valuation |
| TAM/SAM | Bottom-up market sizing with growth rates | Validate revenue trajectory |
| Macro/Regulatory | Specific regulatory changes, policy exposure, cycle position | Earnings risk |
| Technical | Price, 50/200-day MAs, RSI, volume, support/resistance | Entry/exit timing |
| Management | Recent exec changes, comp structure, insider transactions | Alignment signals |

**Critical: Comps selection.** Do NOT default to sector peers. Select 4-6 companies
that share the target's actual business model characteristics (customer type, revenue
model, margin profile, growth stage). A GPU monopolist selling to hyperscalers is not
comparable to a diversified chip company selling to handset OEMs.

### Step 2: Identify the Mispricing (or Lack Thereof)

Before writing anything, answer these three questions:

1. **What does the consensus believe?** (Summarize the bull/bear debate from analyst
   reports, recent earnings calls, and price action.)
2. **Where is the consensus wrong?** (What are you seeing in the data that the market
   is under/overweighting? This could be a growth driver, a risk, a margin trajectory,
   a competitive dynamic, or a macro factor.)
3. **What is the catalyst for re-pricing?** (An event or data point within the investment
   horizon that will force the market to update its view.)

If you cannot identify a specific mispricing, the recommendation should be HOLD or
NEUTRAL — not a manufactured buy case.

### Step 3: Analysis Phase

Read the reference files for detailed methodology:

```
Read: <skill-path>/references/fundamental-analysis.md
Read: <skill-path>/references/technical-analysis.md
```

**Fundamental analysis requirements:**
- DCF with every assumption justified (not just stated)
- Comps table using business-model-comparable peers (not sector defaults)
- TAM/SAM must reconcile with your revenue projections (flag conflicts)
- Valuation methods weighted by confidence, not averaged equally
- Bull/Base/Bear scenarios with explicit probability weights

**Technical analysis requirements (tactical framing):**
- Write as if the investor is managing a 3-6 month position
- Focus on: entry signals, stop-loss levels, hedging triggers, take-profit signals
- RSI, MACD, and volume for momentum confirmation
- Support/resistance for position sizing and risk management

### Step 4: Run the Valuation Script

Never do valuation arithmetic yourself. Put the inputs in a JSON file and run:

```
python <skill-path>/scripts/valuation.py inputs.json --out results.json
```

The script calculates WACC, ROIC/ROE/ROA, the DCF with its sensitivity table, peer
multiples, the blended price target, the scenarios, reward-to-risk, a stress test and
the rating.
See "Input file" in `references/fundamental-analysis.md`.

- **Quote the script's numbers.** Do not round a target up, apply a "haircut", or change
  any result by hand. To disagree with a result, change an input, explain why in the
  report, and run it again.
- **Show the stress test.** The script changes one assumption at a time and turns a BUY or
  SELL that does not survive into a HOLD. Put its table in Section 7, and show the range of
  targets beside the target on the cover and in the summary.
- **Choose fair alternatives.** `stronger` and `weaker` must be forecasts that an informed
  person could defend. Do not pick mild ones to protect a rating.
- **For banks and lenders**, use the `residual_income` model instead of `dcf`.
- **The rating comes from the script.** If it does not fit the thesis you had in mind,
  the thesis is what needs another look.
- **Re-run after every input change**, then update every number in the text that depends
  on it: cover, summary, tables and exit levels.

### Step 5: Write the Document

Read `references/thesis-structure.md` for section-by-section guidance.

Write tight. Target 6-14 pages, and never pad to reach a length. Use tables for data, prose
for insight. If something can be said in fewer words, use fewer words.

**Facts:** Look up each of these in a company filing or press release from the last
quarter. Never write them from memory:
- the names and start dates of the CEO and CFO
- product prices and fees
- revenue, operating income, net income, cash, debt and diluted shares
- guidance

If you cannot find a source for a figure, leave it out. Label your own forecasts as
assumptions. Never cite a source you have not opened.

**Sourcing:** Maintain a numbered endnote list as you write. Insert superscript-style
reference numbers [1], [2], etc. in the text. The Sources section at the back lists
all references with full attribution.

### Step 6: Document Assembly

Create the .docx using the DOCX skill. Include:
- Cover page: company name, ticker, price, recommendation, price target, date
- Table of contents
- Headers/footers with page numbers
- Tables for all financial data (no financial data in prose paragraphs)
- Consistent formatting (Arial, professional color scheme)
- Sources section with numbered endnotes

Save to: `[Company]_Investment_Thesis_[YYYY-MM-DD].docx`

### Step 7: Verification

Before delivering, verify:
- [ ] Mispricing thesis is stated in the executive summary and threaded through the document
- [ ] Capital efficiency table (ROIC, ROE, ROA) appears in Section 7 with components shown
- [ ] Each capital metric shows vs. WACC indicator (▲ Above / ▼ Below / ≈ Near)
- [ ] Every calculated number matches the output of `valuation.py`
- [ ] The stress test table and the range of targets are shown
- [ ] CEO, CFO, prices and reported figures were checked against a recent source
- [ ] Every DCF assumption has a stated justification
- [ ] Comps are genuinely comparable (same business model, not just sector) and include ROIC
- [ ] TAM and revenue projections are reconciled (no conflicts)
- [ ] Valuation methods are confidence-weighted with stated rationale
- [ ] Technical analysis provides specific tactical signals (not long-term trend commentary)
- [ ] Risk mitigants are specific and actionable
- [ ] All data claims have endnote references
- [ ] Appendix A: WACC Derivation shows every component with sources and arithmetic
- [ ] Document is 6-14 pages, with no padding
- [ ] DOCX validates cleanly

---

## Section Guidance (Condensed)

### 1. Executive Summary & Mispricing Thesis
The most important page. Must contain: (1) one-sentence company description, (2)
recommendation + price target, (3) the mispricing thesis in 2-3 sentences — what the
market believes, why it's wrong, and the catalyst, (4) expected return + horizon,
(5) top 2-3 risks. Max 400 words. Be decisive.

### 2. Market Opportunity & Unit Economics
Quantify TAM → SAM → SOM with sources. Then model the unit economics: revenue per
customer/unit, ASPs, attach rates, retention/churn. The unit economics must reconcile
with your revenue projection — if you're modeling $300B in revenue but unit economics
imply a $250B ceiling, flag and resolve the conflict. Use tables for all sizing data.

### 3. Business Overview & Competitive Moats
How the company makes money, at what margins, with what durability. Quantify moats:
switching costs in dollars and months, network effect metrics, scale advantage in unit
economics. Include a revenue waterfall or segment breakdown table. Skip company history
unless it directly supports the moat analysis.

### 4. Competitive Landscape
Use a structured comparison table with business-model-comparable peers. Key question:
are rivals innovating or stagnating, and is the competitive window opening or closing?
Include market share data where available.

### 5. Management & Governance
Track record over biography. Compensation alignment, insider transactions, board
quality. Flag any trust deficits. Keep to half a page — management analysis rarely
changes a thesis unless there's a specific concern.

### 6. Macroeconomic & Regulatory Context
Only include macro factors that have a quantifiable impact on THIS company's earnings
or multiple. If a factor is irrelevant, omit it entirely. Regulatory risk should
include specific pending legislation or rule changes, not generic "regulation could
increase."

### 7. Fundamental Valuation
See `references/fundamental-analysis.md` for full methodology. Key requirements:
- **Capital efficiency table (ROIC, ROE, ROA):** Must appear first in this section.
  Show 3 years historical + 1 year forward estimate + peer median + vs. WACC indicator.
  Calculate each metric from its components (show the inputs). Use ROIC as the primary
  metric for most companies; ROE for same-industry equity-funded comparisons; ROA for
  capital-intensive businesses. See Section 1B of fundamental-analysis.md for full framework.
- DCF with justified assumptions and sensitivity matrix
- Comps table with business-model peers (not sector defaults) — include ROIC column
- Confidence-weighted blending with stated rationale
- Bull/Base/Bear with probability weights and catalysts
- Price target derivation showing the math

### 8. Technical Analysis & Trading Signals
See `references/technical-analysis.md`. Frame for a 3-6 month tactical holder:
- Current trend and position relative to key MAs
- Specific entry zone, stop-loss, and take-profit levels
- Momentum signals (RSI, MACD) with interpretation
- Volume confirmation
- Hedging triggers (what technical events suggest adding downside protection)

### 9. Investment Risks & Mitigants
Structured risk table: Risk | Category | Severity | Probability | Specific Mitigant.
Include one "thesis-breaking" risk with the early warning signal that it's materializing.
Every mitigant must be specific — "management is aware" is not a mitigant.

### 10. Exit Strategy & Hedging
Investment horizon, upside exit triggers (price target hit, valuation stretched),
downside exit triggers (thesis broken, stop-loss). Include specific hedging approaches
for position management.

### 11. Sources
Numbered endnote list. All data claims in the document should reference a source.

---

## Output Requirements

| Attribute | Requirement |
|---|---|
| Format | .docx (use DOCX skill) |
| File name | `[Company]_Investment_Thesis_[YYYY-MM-DD].docx` |
| Length | 6-14 pages |
| Formatting | Cover page, TOC, headers/footers, tables, Arial font |
| Tone | Buy-side equity research — confident, data-driven, concise |
| Sourcing | Numbered endnotes referenced throughout |
| Capital efficiency | ROIC/ROE/ROA table in Section 7 with vs. WACC indicators |
| WACC appendix | Appendix A with full component derivation and sources |

After delivering, provide a 2-3 sentence verbal summary of the recommendation and
the mispricing thesis. Don't over-explain.
