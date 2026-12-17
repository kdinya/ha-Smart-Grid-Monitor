"""Runs the physical-meter verification from home-assistant/packages/grid_monitor.yaml on a simulated state machine.

Home Assistant itself is not available here, so the package templates and the verification script are executed with
Jinja (native types, like Home Assistant) against a dictionary of states. This checks the arithmetic and the guard
conditions, not Home Assistant's own scheduling.
"""
import ast
import datetime
import pathlib
import unittest

import yaml
from jinja2.nativetypes import NativeEnvironment

ROOT = pathlib.Path(__file__).resolve().parents[1]
PACKAGE = yaml.safe_load((ROOT / "home-assistant/packages/grid_monitor.yaml").read_text(encoding="utf-8"))
PZEM = "sensor.grid_monitor_energy_total"
REF_REAL = "input_number.grid_monitor_meter_ref_real"
REF_PZEM = "input_number.grid_monitor_meter_ref_pzem"
FACTOR = "input_number.grid_monitor_meter_factor"
LAST_ERROR = "input_number.grid_monitor_meter_last_error"
LAST_PERCENT = "input_number.grid_monitor_meter_last_error_percent"
LAST_WINDOW = "input_number.grid_monitor_meter_last_window"
UPDATED = "input_boolean.grid_monitor_meter_factor_updated"
VERIFIED_AT = "input_datetime.grid_monitor_meter_calibrated_at"


class ScriptStop(Exception):
    pass


class Home:
    """A tiny state machine that understands exactly the services the package uses."""

    def __init__(self):
        self.states = {
            REF_REAL: "0", REF_PZEM: "-1", FACTOR: "0.5", LAST_ERROR: "0", LAST_PERCENT: "0",
            LAST_WINDOW: "0", UPDATED: "off", VERIFIED_AT: "unknown", PZEM: "100.0",
        }
        self.env = NativeEnvironment()

    def context(self, extra=None):
        context = {
            "states": lambda entity: self.states.get(entity, "unknown"),
            "state_attr": self.state_attr,
            "now": lambda: datetime.datetime(2026, 12, 16, 22, 40, 0),
        }
        context.update(extra or {})
        return context

    def render(self, template, extra=None):
        if not isinstance(template, str):
            return template
        result = self.env.from_string(template).render(self.context(extra))
        if not isinstance(result, str):
            return result
        # Home Assistant strips the rendered text and turns "True", "12.5" or "None" back into native values.
        result = result.strip()
        try:
            parsed = ast.literal_eval(result)
        except (ValueError, SyntaxError):
            return result
        return parsed if isinstance(parsed, (bool, int, float)) or parsed is None else result

    def sensor(self, name):
        for block in PACKAGE["template"]:
            for item in block.get("sensor", []):
                if item["name"] == name:
                    return item
        raise KeyError(name)

    def state_attr(self, entity, attribute):
        if entity == "sensor.grid_monitor_meter_status":
            return self.render(self.sensor("Grid Monitor Meter Status")["attributes"][attribute])
        return None

    def template_state(self, name):
        sensor = self.sensor(name)
        if "availability" in sensor and self.render(sensor["availability"]) is not True:
            return "unavailable"
        return str(self.render(sensor["state"]))

    def attribute(self, name, attribute):
        return self.render(self.sensor(name)["attributes"][attribute])

    def call(self, script, **fields):
        variables = dict(fields)
        for step in PACKAGE["script"][script]["sequence"]:
            self.run_step(step, variables)

    def run_step(self, step, variables):
        if "variables" in step:
            for key, template in step["variables"].items():
                variables[key] = self.render(template, variables)
        elif "if" in step:
            if self.render(step["if"], variables) is True:
                for inner in step["then"]:
                    self.run_step(inner, variables)
        elif "stop" in step:
            raise ScriptStop(step["stop"])
        elif "action" in step:
            action = self.render(step["action"], variables)
            data = {key: self.render(value, variables) for key, value in (step.get("data") or {}).items()}
            entities = step["target"]["entity_id"]
            for entity in entities if isinstance(entities, list) else [entities]:
                if action == "input_number.set_value":
                    self.states[entity] = repr(float(data["value"])) if not float(data["value"]).is_integer() else str(int(data["value"]))
                elif action == "input_boolean.turn_on":
                    self.states[entity] = "on"
                elif action == "input_boolean.turn_off":
                    self.states[entity] = "off"
                elif action == "input_datetime.set_datetime":
                    self.states[entity] = data["datetime"]
                else:
                    raise AssertionError(f"unexpected action {action}")
        else:
            raise AssertionError(f"unexpected step {step}")

    def number(self, entity):
        return float(self.states[entity])


class MeterPackageTests(unittest.TestCase):
    def setUp(self):
        self.home = Home()

    def test_package_declares_every_helper_the_scripts_write(self):
        helpers = {f"input_number.{name}" for name in PACKAGE["input_number"]}
        helpers |= {f"input_boolean.{name}" for name in PACKAGE["input_boolean"]}
        helpers |= {f"input_datetime.{name}" for name in PACKAGE["input_datetime"]}
        written = set()
        for script in PACKAGE["script"].values():
            for step in script["sequence"]:
                if "action" in step:
                    target = step["target"]["entity_id"]
                    written |= set(target if isinstance(target, list) else [target])
        self.assertTrue(written <= helpers, written - helpers)
        for name, helper in PACKAGE["input_number"].items():
            self.assertNotIn("initial", helper, f"{name}: `initial` would overwrite the stored verification on restart")

    def test_status_before_the_first_verification(self):
        self.home.states[REF_PZEM] = "-1"
        self.assertEqual(self.home.template_state("Grid Monitor Meter Status"), "not_calibrated")
        self.assertEqual(self.home.template_state("Grid Monitor Meter Reading"), "unavailable")
        self.assertEqual(self.home.template_state("Grid Monitor Meter Correction"), "unavailable")

    def test_first_verification_stores_the_reference_point_without_a_correction(self):
        self.home.call("grid_monitor_meter_calibrate", reading=36180.2)
        self.assertEqual(self.home.number(REF_REAL), 36180.2)
        self.assertEqual(self.home.number(REF_PZEM), 100.0)
        self.assertEqual(self.home.number(FACTOR), 1)
        self.assertEqual(self.home.number(LAST_ERROR), 0)
        self.assertEqual(self.home.number(LAST_WINDOW), 0)
        self.assertEqual(self.home.states[UPDATED], "off")
        self.assertEqual(self.home.states[VERIFIED_AT], "2026-12-16 22:40:00")
        self.assertEqual(self.home.template_state("Grid Monitor Meter Status"), "ok")
        self.assertEqual(float(self.home.template_state("Grid Monitor Meter Reading")), 36180.2)
        self.assertEqual(float(self.home.template_state("Grid Monitor Meter Correction")), 0)

    def test_reading_follows_the_pzem_total_from_the_verified_point(self):
        self.home.call("grid_monitor_meter_calibrate", reading=1000)
        self.home.states[PZEM] = "112.345"
        self.assertAlmostEqual(float(self.home.template_state("Grid Monitor Meter Reading")), 1012.345, places=3)

    def test_second_verification_calculates_factor_difference_and_percent(self):
        self.home.call("grid_monitor_meter_calibrate", reading=1000)
        self.home.states[PZEM] = "120.0"  # PZEM counted 20 kWh, the real meter 20.8 kWh
        self.home.call("grid_monitor_meter_calibrate", reading=1020.8)
        self.assertAlmostEqual(self.home.number(FACTOR), 1.04, places=5)
        self.assertAlmostEqual(self.home.number(LAST_ERROR), 0.8, places=3)
        self.assertAlmostEqual(self.home.number(LAST_PERCENT), 3.85, places=2)
        self.assertAlmostEqual(self.home.number(LAST_WINDOW), 20.0, places=3)
        self.assertEqual(self.home.states[UPDATED], "on")
        self.assertAlmostEqual(float(self.home.template_state("Grid Monitor Meter Correction")), 4.0, places=2)
        # The new factor is applied to everything counted after the verification.
        self.home.states[PZEM] = "130.0"
        self.assertAlmostEqual(float(self.home.template_state("Grid Monitor Meter Reading")), 1020.8 + 10 * 1.04, places=3)

    def test_short_window_re_anchors_without_changing_the_factor(self):
        self.home.call("grid_monitor_meter_calibrate", reading=1000)
        self.home.states[PZEM] = "120.0"
        self.home.call("grid_monitor_meter_calibrate", reading=1020.8)
        self.home.states[PZEM] = "125.0"  # only 5 kWh since the last verification
        self.home.call("grid_monitor_meter_calibrate", reading=1026.1)
        self.assertAlmostEqual(self.home.number(FACTOR), 1.04, places=5)
        self.assertEqual(self.home.states[UPDATED], "off")
        self.assertEqual(self.home.number(REF_REAL), 1026.1)
        self.assertEqual(self.home.number(REF_PZEM), 125.0)
        self.assertAlmostEqual(self.home.number(LAST_ERROR), 1026.1 - (1020.8 + 5 * 1.04), places=3)

    def test_the_shortest_window_is_defined_only_in_the_status_sensor(self):
        self.assertEqual(self.home.attribute("Grid Monitor Meter Status", "min_window_kwh"), 10)
        script_text = (ROOT / "home-assistant/packages/grid_monitor.yaml").read_text(encoding="utf-8")
        self.assertEqual(script_text.count("min_window_kwh: 10"), 1)

    def test_lower_reading_than_before_is_rejected(self):
        self.home.call("grid_monitor_meter_calibrate", reading=1000)
        self.home.states[PZEM] = "120.0"
        before = dict(self.home.states)
        with self.assertRaises(ScriptStop):
            self.home.call("grid_monitor_meter_calibrate", reading=990)
        self.assertEqual(self.home.states, before)

    def test_implausible_difference_is_rejected_instead_of_clamped(self):
        self.home.call("grid_monitor_meter_calibrate", reading=1000)
        self.home.states[PZEM] = "120.0"
        before = dict(self.home.states)
        with self.assertRaises(ScriptStop):
            self.home.call("grid_monitor_meter_calibrate", reading=1100)  # 100 vs 20 kWh
        self.assertEqual(self.home.states, before)

    def test_invalid_input_or_missing_pzem_total_is_rejected(self):
        for reading in ("abc", -5):
            with self.assertRaises(ScriptStop):
                self.home.call("grid_monitor_meter_calibrate", reading=reading)
        self.home.states[PZEM] = "unavailable"
        with self.assertRaises(ScriptStop):
            self.home.call("grid_monitor_meter_calibrate", reading=1000)

    def test_pzem_reset_marks_the_reading_unavailable_until_the_next_verification(self):
        self.home.call("grid_monitor_meter_calibrate", reading=1000)
        self.home.states[PZEM] = "0.5"  # the PZEM energy counter was reset
        self.assertEqual(self.home.template_state("Grid Monitor Meter Status"), "pzem_reset")
        self.assertEqual(self.home.template_state("Grid Monitor Meter Reading"), "unavailable")
        self.home.call("grid_monitor_meter_calibrate", reading=1003.2)
        self.assertEqual(self.home.template_state("Grid Monitor Meter Status"), "ok")
        self.assertEqual(self.home.number(FACTOR), 1)
        self.assertEqual(float(self.home.template_state("Grid Monitor Meter Reading")), 1003.2)

    def test_reset_returns_to_the_unverified_state(self):
        self.home.call("grid_monitor_meter_calibrate", reading=1000)
        self.home.states[PZEM] = "120.0"
        self.home.call("grid_monitor_meter_calibrate", reading=1020.8)
        self.home.call("grid_monitor_meter_reset")
        self.assertEqual(self.home.template_state("Grid Monitor Meter Status"), "not_calibrated")
        self.assertEqual(self.home.number(FACTOR), 1)
        self.assertEqual(self.home.states[UPDATED], "off")
        self.assertEqual(self.home.template_state("Grid Monitor Meter Reading"), "unavailable")
        # A lower reading is accepted again after the reset, e.g. after the meter was replaced.
        self.home.call("grid_monitor_meter_calibrate", reading=5)
        self.assertEqual(self.home.number(REF_REAL), 5)


if __name__ == "__main__":
    unittest.main()
