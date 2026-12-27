"""Checks for skill/scripts/valuation.py. Run: python -m unittest discover tests"""
import copy
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "skill" / "scripts"))
import valuation as v  # noqa: E402


def example(ticker):
    return json.loads((ROOT / "examples" / "inputs" / f"{ticker}.json").read_text())


def flat_model(growth=0.0):
    """100 of revenue, 20% margin, no tax, capex equal to depreciation: cash flow is 20."""
    return {"labels": ["1", "2", "3"], "base_revenue": 100, "growth": [growth] * 3,
            "operating_margin": 0.2, "tax_rate": 0, "depreciation_pct": 0.05,
            "capex_pct": 0.05, "working_capital_pct": 0, "terminal_growth": growth}


class Valuation(unittest.TestCase):
    def test_dcf_matches_the_perpetuity_formula(self):
        # Constant cash flow of 20 at 10% is worth 200, however many years are listed.
        self.assertAlmostEqual(v.dcf(flat_model(), 0.10, 10, 0)["per_share"], 20)
        # Growing 2% a year from 20.4 next year: 20.4 / (0.10 - 0.02) = 255.
        self.assertAlmostEqual(v.dcf(flat_model(0.02), 0.10, 10, 0)["equity_value"], 255)

    def test_net_cash_is_added_once(self):
        self.assertAlmostEqual(v.dcf(flat_model(), 0.10, 10, 50)["per_share"], 25)

    def test_bank_earning_its_cost_of_equity_is_worth_book_value(self):
        m = {"labels": ["1", "2"], "book_equity": 100, "roe": [0.1, 0.1], "terminal_roe": 0.1, "terminal_growth": 0.03}
        self.assertAlmostEqual(v.residual_income(m, 0.10, 10)["per_share"], 10)

    def test_bank_growing_at_its_retained_roe_matches_the_formula(self):
        # Value = book x (ROE - g) / (cost - g), with growth equal to ROE x (1 - payout).
        m = {"labels": ["1", "2"], "book_equity": 100, "roe": [0.12, 0.12], "payout": 0.75,
             "terminal_roe": 0.12, "terminal_growth": 0.03}
        self.assertAlmostEqual(v.residual_income(m, 0.10, 1)["equity_value"], 100 * 0.09 / 0.07)

    def test_wacc(self):
        w = {"risk_free": 0.04, "equity_risk_premium": 0.05, "beta_raw": 1.0, "debt": 100, "pretax_debt_cost": 0.05, "tax_rate": 0.2}
        self.assertAlmostEqual(v.cost_of_capital(w, 10, 30)["wacc"], 0.75 * 0.09 + 0.25 * 0.04)

    def test_base_case_below_the_price_counts_as_a_loss(self):
        s = [{"name": "Bull", "probability": 0.5, "net_income": 12, "pe": 10}, {"name": "Base", "probability": 0.5, "net_income": 9, "pe": 10}]
        self.assertAlmostEqual(v.scenario_table(s, 100, 1)["reward_risk"], 2.0)

    def test_rating_rule(self):
        self.assertEqual([v.rate(0.2, 2.5), v.rate(0.2, 1.0), v.rate(0.0, 9), v.rate(-0.2, 9)], ["BUY", "HOLD", "HOLD", "SELL"])

    def test_bad_inputs_are_refused(self):
        for change in (lambda x: x["blend"][0].update(weight=0.9), lambda x: x["scenarios"][0].update(probability=0.9),
                       lambda x: x["dcf"].update(terminal_growth=0.5), lambda x: x["dcf"]["growth"].pop()):
            x = copy.deepcopy(example("nvda"))
            change(x)
            with self.assertRaises(v.InputError):
                v.run(x)

    def test_a_rating_that_does_not_survive_becomes_hold(self):
        r = v.run(example("sofi"))
        self.assertEqual((r["first_rating"], r["stress_test"]["stands"], r["rating"]), ("SELL", False, "HOLD"))
        self.assertGreater(r["stress_test"]["high"], r["price"])

    def test_a_rating_that_survives_is_kept(self):
        r = v.run(example("cost"))
        self.assertLess(r["stress_test"]["high"], r["price"])
        self.assertEqual(r["rating"], "SELL")

    def test_buy_needs_every_target_above_the_price(self):
        x = example("msft")
        targets = [q["target"] for q in v.run(x)["stress_test"]["rows"]]
        self.assertTrue(v.stress_test(x, "BUY", min(targets) - 1)["stands"])
        self.assertFalse(v.stress_test(x, "BUY", min(targets) + 1)["stands"])

    def test_stress_test_leaves_the_inputs_alone(self):
        x = example("nvda")
        before = copy.deepcopy(x)
        v.run(x)
        self.assertEqual(x, before)

    def test_discount_rate_change_matches_the_sensitivity_table(self):
        x = example("nvda")
        x["blend"] = [{"method": "dcf", "weight": 1, "confidence": "High"}]
        r = v.run(x)
        self.assertAlmostEqual(r["stress_test"]["rows"][0]["target"], r["sensitivity"]["prices"][0][2])

    def test_examples_are_consistent(self):
        for ticker in ("nvda", "msft", "cost", "sofi"):
            with self.subTest(ticker):
                x, r = example(ticker), v.run(example(ticker))
                self.assertAlmostEqual(r["price_target"], sum(b["value"] * b["weight"] for b in r["blend"]))
                # The middle of the sensitivity table is the base case.
                self.assertAlmostEqual(r["sensitivity"]["prices"][2][2], r["intrinsic"]["per_share"])
                self.assertEqual(r["first_rating"], v.rate(r["price_target"] / x["price"] - 1, r["scenarios"]["reward_risk"]))


if __name__ == "__main__":
    unittest.main()
