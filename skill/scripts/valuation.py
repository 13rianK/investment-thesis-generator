#!/usr/bin/env python3
"""Do every calculation in an investment thesis from one JSON file of inputs.

Usage:
    python valuation.py inputs.json                 # print a Markdown summary
    python valuation.py inputs.json --out out.json  # also save every result

The report must quote the numbers printed here. Never do this arithmetic by hand.
Money is in billions of dollars, per-share figures are in dollars, and rates are
decimals (0.03 means 3%). See examples/inputs/ in the repository for full examples.

Steps, in order:
    1. WACC            from the risk-free rate, beta, risk premium and debt
    2. Returns         ROIC, ROE and ROA from the reported figures
    3. Intrinsic value a DCF, or a residual income model for banks
    4. Peers           multiples calculated from each peer's reported figures
    5. Blend           the methods weighted by confidence; this IS the price target
    6. Scenarios       bull, base and bear prices, and reward-to-risk
    7. Rating          BUY, HOLD or SELL from fixed thresholds
    8. Stress test     one assumption changed at a time; a BUY or SELL that does
                       not survive becomes a HOLD
"""
import argparse
import copy
import json
import statistics
import sys

BUY_UPSIDE = 0.15       # BUY needs at least this much upside to the target...
BUY_REWARD_RISK = 2.0   # ...and at least this reward-to-risk ratio
SELL_UPSIDE = -0.15     # SELL when the target is at least this far below the price


class InputError(ValueError):
    """The inputs are missing, inconsistent or impossible."""


def series(value, years, name):
    """Expand a yearly assumption into one number per year.

    Accepts a list with one entry per year, a single number (held flat), or
    {"from": a, "to": b} for a straight line between two values.
    """
    if isinstance(value, dict):
        if years == 1:
            return [value["to"]]
        step = (value["to"] - value["from"]) / (years - 1)
        return [value["from"] + step * i for i in range(years)]
    if isinstance(value, (int, float)):
        return [value] * years
    if len(value) != years:
        raise InputError(f"{name} has {len(value)} entries but the forecast is {years} years")
    return list(value)


def cost_of_capital(w, price, shares):
    """WACC. Beta is pulled a third of the way to 1.0 (the Blume adjustment)."""
    beta = 0.67 * w["beta_raw"] + 0.33 if w.get("adjust_beta", True) else w["beta_raw"]
    equity_cost = w["risk_free"] + beta * w["equity_risk_premium"]
    debt_cost = w.get("pretax_debt_cost", 0) * (1 - w.get("tax_rate", 0))
    market_cap = price * shares
    equity_weight = market_cap / (market_cap + w.get("debt", 0))
    return {
        "beta": beta, "cost_of_equity": equity_cost, "after_tax_debt_cost": debt_cost,
        "market_cap": market_cap, "equity_weight": equity_weight,
        "wacc": equity_weight * equity_cost + (1 - equity_weight) * debt_cost,
    }


def returns_on_capital(r):
    """ROIC, ROE and ROA on average balances, plus the pieces used."""
    avg = lambda key: (r[key] + r[key + "_prior"]) / 2
    out = {
        "roe": r["net_income"] / avg("equity"),
        "roa": r["net_income"] / avg("assets"),
        "average_equity": avg("equity"), "average_assets": avg("assets"),
    }
    if r.get("operating_income") is not None:
        invested = [r["equity" + s] + r["debt" + s] - r["cash" + s] for s in ("", "_prior")]
        nopat = r["operating_income"] * (1 - r["tax_rate"])
        out.update(nopat=nopat, average_invested_capital=sum(invested) / 2,
                   roic=nopat / (sum(invested) / 2))
    return out


def dcf(d, wacc, shares, net_cash, terminal_growth=None):
    """Discounted cash flow with a perpetual-growth terminal value."""
    g = d["terminal_growth"] if terminal_growth is None else terminal_growth
    if wacc <= g:
        raise InputError(f"WACC ({wacc:.1%}) must be above terminal growth ({g:.1%})")
    n = len(d["growth"])
    margin = series(d["operating_margin"], n, "operating_margin")
    da = series(d["depreciation_pct"], n, "depreciation_pct")
    capex = series(d["capex_pct"], n, "capex_pct")
    years, revenue = [], d["base_revenue"]
    for i in range(n):
        previous, revenue = revenue, revenue * (1 + d["growth"][i])
        nopat = revenue * margin[i] * (1 - d["tax_rate"])
        fcf = (nopat + revenue * (da[i] - capex[i])
               - (revenue - previous) * d["working_capital_pct"])
        years.append({"year": d["labels"][i], "growth": d["growth"][i], "revenue": revenue,
                      "operating_margin": margin[i], "ebitda": revenue * (margin[i] + da[i]),
                      "free_cash_flow": fcf, "present_value": fcf / (1 + wacc) ** (i + 1)})
    terminal = years[-1]["free_cash_flow"] * (1 + g) / (wacc - g)
    pv_terminal = terminal / (1 + wacc) ** n
    pv_flows = sum(y["present_value"] for y in years)
    ev = pv_flows + pv_terminal
    return {
        "years": years, "terminal_growth": g, "terminal_value": terminal,
        "pv_cash_flows": pv_flows, "pv_terminal": pv_terminal, "enterprise_value": ev,
        "net_cash": net_cash, "equity_value": ev + net_cash,
        "per_share": (ev + net_cash) / shares, "terminal_share": pv_terminal / ev,
        "implied_exit_ev_ebitda": terminal / years[-1]["ebitda"],
    }


def residual_income(d, cost_of_equity, shares, terminal_growth=None):
    """Value a bank: book equity plus the profit it earns above its cost of equity.

    Deposits are raw material for a bank, so a normal DCF does not work.
    """
    g = d["terminal_growth"] if terminal_growth is None else terminal_growth
    if cost_of_equity <= g:
        raise InputError("Cost of equity must be above terminal growth")
    n = len(d["roe"])
    book, years = d["book_equity"], []
    for i in range(n):
        income = book * d["roe"][i]
        excess = income - book * cost_of_equity
        years.append({"year": d["labels"][i], "opening_equity": book, "roe": d["roe"][i],
                      "net_income": income, "excess_return": excess,
                      "present_value": excess / (1 + cost_of_equity) ** (i + 1)})
        book += income * (1 - d.get("payout", 0))
    # Terminal year: equity has grown to `book`; it earns the final ROE from here on.
    terminal = book * (d["terminal_roe"] - cost_of_equity) / (cost_of_equity - g)
    pv_terminal = terminal / (1 + cost_of_equity) ** n
    equity = d["book_equity"] + sum(y["present_value"] for y in years) + pv_terminal
    return {"years": years, "terminal_growth": g, "terminal_value": terminal,
            "pv_excess_returns": sum(y["present_value"] for y in years),
            "pv_terminal": pv_terminal, "book_equity": d["book_equity"],
            "equity_value": equity, "per_share": equity / shares}


def peer_table(peers):
    """Trailing multiples from each peer's own reported figures."""
    rows = []
    for p in peers:
        row = {"name": p["name"], "why": p["why"], "fiscal_year_end": p["fiscal_year_end"],
               "pe": p["market_cap"] / p["net_income"] if p["net_income"] > 0 else None,
               "pb": p["market_cap"] / p["equity"], "ev_ebitda": None,
               "growth": None, "operating_margin": None,
               "roe": p["net_income"] / ((p["equity"] + p["equity_prior"]) / 2)}
        if p.get("ebitda"):
            row["ev_ebitda"] = (p["market_cap"] + p["debt"] - p["cash"]) / p["ebitda"]
        if p.get("revenue"):
            row["growth"] = p["revenue"] / p["revenue_prior"] - 1
            row["operating_margin"] = p["operating_income"] / p["revenue"]
        rows.append(row)
    median = {}
    for key in ("pe", "pb", "ev_ebitda", "growth", "operating_margin", "roe"):
        values = [r[key] for r in rows if r[key] is not None]
        median[key] = statistics.median(values) if values else None
    return {"rows": rows, "median": median}


def scenario_table(scenarios, price, shares):
    """Price each scenario and compare the weighted gains with the weighted losses."""
    if abs(sum(s["probability"] for s in scenarios) - 1) > 1e-9:
        raise InputError("Scenario probabilities must add up to 100%")
    rows = []
    for s in scenarios:
        eps = s["net_income"] / shares
        value = eps * s["pe"]
        rows.append({**s, "eps": eps, "price": value, "return": value / price - 1})
    expected = sum(r["probability"] * r["price"] for r in rows)
    gain = sum(r["probability"] * max(r["return"], 0) for r in rows)
    loss = sum(r["probability"] * max(-r["return"], 0) for r in rows)
    return {"rows": rows, "expected_price": expected, "expected_return": expected / price - 1,
            "weighted_gain": gain, "weighted_loss": loss,
            "reward_risk": gain / loss if loss else None}


def rate(upside, reward_risk):
    """Turn the numbers into a rating. No loss in any scenario counts as a pass."""
    if upside >= BUY_UPSIDE and (reward_risk is None or reward_risk >= BUY_REWARD_RISK):
        return "BUY"
    return "SELL" if upside <= SELL_UPSIDE else "HOLD"


def alternatives(x):
    """List (name, changed inputs) pairs, each with one reasonable assumption changed."""
    alt = x["alternatives"]
    model = "residual_income" if "residual_income" in x else "dcf"
    cases = []

    def add(name, change):
        y = copy.deepcopy(x)
        change(y)
        cases.append((name, y))

    add("Discount rate 1 point lower", lambda y: y.update(rate_shift=-0.01))
    add("Discount rate 1 point higher", lambda y: y.update(rate_shift=0.01))
    add("Stronger forecast", lambda y: y[model].update(alt["stronger"]))
    add("Weaker forecast", lambda y: y[model].update(alt["weaker"]))
    closest = [p for p in x["peers"] if p["name"] in alt["closest_peers"]]
    if len(closest) != len(alt["closest_peers"]) or not closest:
        raise InputError("closest_peers must name companies in the peers list")
    add("Closest peers only", lambda y: y.update(peers=closest))
    add("All methods weighted equally",
        lambda y: [b.update(weight=1 / len(y["blend"])) for b in y["blend"]])
    return cases


def stress_test(x, rating, price):
    """Check that a BUY or SELL still points the same way in every alternative.

    A BUY stands only if every target stays above the price, and a SELL only if
    every target stays below it. The scenarios are not rerun, so reward-to-risk
    plays no part here.
    """
    rows = []
    for name, y in alternatives(x):
        target = calculate(y)["price_target"]
        rows.append({"name": name, "target": target, "upside": target / price - 1})
    targets = [r["target"] for r in rows]
    stands = {"BUY": min(targets) > price, "SELL": max(targets) < price}.get(rating, True)
    return {"rows": rows, "low": min(targets), "high": max(targets), "stands": stands}


def run(x):
    """Calculate everything for one company, then test how firm the rating is."""
    out = calculate(x)
    out["first_rating"] = rate(out["upside"], out["scenarios"]["reward_risk"])
    out["stress_test"] = stress_test(x, out["first_rating"], x["price"])
    out["rating"] = out["first_rating"] if out["stress_test"]["stands"] else "HOLD"
    return out


def calculate(x):
    """Every step except the rating, for one set of inputs."""
    price, shares, rep = x["price"], x["diluted_shares"], x["reported"]
    capital = cost_of_capital(x["wacc"], price, shares)
    net_cash = rep["cash"] - rep["debt"] if "cash" in rep else None
    out = {"company": x["company"], "ticker": x["ticker"], "as_of": x["as_of"], "price": price,
           "diluted_shares": shares, "wacc": capital, "returns": returns_on_capital(rep),
           "peers": peer_table(x["peers"])}

    if "residual_income" in x:
        kind, model, rate_used = "residual_income", x["residual_income"], capital["cost_of_equity"]
        value = lambda r, g: residual_income(model, r, shares, g)
    else:
        kind, model, rate_used = "dcf", x["dcf"], capital["wacc"]
        value = lambda r, g: dcf(model, r, shares, net_cash, g)
    rate_used += x.get("rate_shift", 0)  # used only by the stress test
    out["intrinsic_method"] = kind
    out["intrinsic"] = value(rate_used, None)
    rates = [rate_used + d for d in (-0.01, -0.005, 0, 0.005, 0.01)]
    growths = [model["terminal_growth"] + d for d in (-0.01, -0.005, 0, 0.005)]
    out["sensitivity"] = {"rates": rates, "growths": growths,
                          "prices": [[value(r, g)["per_share"] for g in growths] for r in rates]}

    median, eps = out["peers"]["median"], x["earnings_per_share"]
    values = {kind: out["intrinsic"]["per_share"], "pe": median["pe"] * eps}
    if rep.get("ebitda") and median["ev_ebitda"]:
        values["ev_ebitda"] = (median["ev_ebitda"] * rep["ebitda"] + net_cash) / shares
    if "book_value_per_share" in x:
        values["pb"] = median["pb"] * x["book_value_per_share"]
    if abs(sum(b["weight"] for b in x["blend"]) - 1) > 1e-9:
        raise InputError("Blend weights must add up to 100%")
    rows = []
    for b in x["blend"]:
        if b["method"] not in values:
            raise InputError(f"Cannot use {b['method']!r}; available: {', '.join(values)}")
        v = values[b["method"]]
        rows.append({**b, "value": v, "contribution": v * b["weight"]})
    target = sum(r["contribution"] for r in rows)
    out["blend"] = rows
    out["price_target"], out["upside"] = target, target / price - 1
    out["trailing_pe"] = price / eps
    out["scenarios"] = scenario_table(x["scenarios"], price, shares)
    return out


def markdown(o):
    """A short summary that is easy to check by eye."""
    i, s, c = o["intrinsic"], o["scenarios"], o["wacc"]
    ratio = "no losing scenario" if s["reward_risk"] is None else f"{s['reward_risk']:.2f} : 1"
    lines = [
        f"# {o['company']} ({o['ticker']}), as of {o['as_of']}", "",
        f"**{o['rating']}**, target ${o['price_target']:,.2f} against a price of "
        f"${o['price']:,.2f} ({o['upside']:+.1%}). Reward-to-risk: {ratio}.", "",
        f"- Adjusted beta {c['beta']:.2f}, cost of equity {c['cost_of_equity']:.2%}, WACC {c['wacc']:.2%}",
        "- " + ", ".join(f"{k.upper()} {o['returns'][k]:.1%}" for k in ("roic", "roe", "roa") if k in o["returns"]),
        "", "| Method | Value | Weight | Contribution |", "|---|---|---|---|"]
    lines += [f"| {b['method']} | ${b['value']:,.2f} | {b['weight']:.0%} | ${b['contribution']:,.2f} |" for b in o["blend"]]
    lines += ["", "| Scenario | Probability | EPS | P/E | Price | Return |", "|---|---|---|---|---|---|"]
    lines += [f"| {r['name']} | {r['probability']:.0%} | ${r['eps']:.2f} | {r['pe']:g}x | ${r['price']:,.2f} | {r['return']:+.1%} |" for r in s["rows"]]
    lines += ["", f"Probability-weighted price: ${s['expected_price']:,.2f} ({s['expected_return']:+.1%})."]
    if o["intrinsic_method"] == "dcf":
        lines += [f"Terminal value is {i['terminal_share']:.0%} of enterprise value, "
                  f"or {i['implied_exit_ev_ebitda']:.1f}x final-year EBITDA."]
    t = o["stress_test"]
    lines += ["", "| One assumption changed | Target | Against the price |", "|---|---|---|"]
    lines += [f"| {r['name']} | ${r['target']:,.2f} | {r['upside']:+.1%} |" for r in t["rows"]]
    verdict = ("There was no BUY or SELL to test." if o["first_rating"] == "HOLD" else
               f"The {o['first_rating']} stands." if t["stands"] else
               f"The {o['first_rating']} does not survive, so the rating is HOLD.")
    lines += ["", f"Range ${t['low']:,.2f} to ${t['high']:,.2f}. {verdict}"]
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("inputs")
    parser.add_argument("--out", help="save every result to this JSON file")
    args = parser.parse_args()
    try:
        with open(args.inputs, encoding="utf-8") as f:
            result = run(json.load(f))
    except KeyError as e:
        sys.exit(f"Missing input: {e}")
    except InputError as e:
        sys.exit(f"Check the inputs: {e}")
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2)
    print(markdown(result))


if __name__ == "__main__":
    main()
