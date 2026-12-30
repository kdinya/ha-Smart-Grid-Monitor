import json
import unittest
from pathlib import Path

import yaml
from yaml.nodes import MappingNode, ScalarNode, SequenceNode

ROOT = Path(__file__).resolve().parents[1]


class ESPHomeSafeLoader(yaml.SafeLoader):
    pass


def _unknown_tag(loader, tag_suffix, node):
    if isinstance(node, ScalarNode):
        return loader.construct_scalar(node)
    if isinstance(node, SequenceNode):
        return loader.construct_sequence(node)
    if isinstance(node, MappingNode):
        return loader.construct_mapping(node)
    raise TypeError(f"Unsupported YAML node: {type(node).__name__}")


ESPHomeSafeLoader.add_multi_constructor("!", _unknown_tag)


def _walk(value):
    if isinstance(value, dict):
        yield value
        for nested in value.values():
            yield from _walk(nested)
    elif isinstance(value, list):
        for nested in value:
            yield from _walk(nested)


class RepositoryContractTests(unittest.TestCase):
    def test_esphome_energy_daily_rollover_protection(self):
        yaml_text = (ROOT / "esphome/grid-monitor.yaml").read_text(encoding="utf-8")
        self.assertIn("id: g_day", yaml_text)
        self.assertIn("id: g_month", yaml_text)
        self.assertIn("t.day_of_month != id(g_day)", yaml_text)
        self.assertIn("id(e_today) = 0.0", yaml_text)

    def test_outage_counters_are_flushed_to_flash_on_every_event(self):
        firmware = (ROOT / "esphome" / "grid-monitor.yaml").read_text(encoding="utf-8")
        self.assertIn("id: flush_outage_counters", firmware)
        self.assertIn("global_preferences->sync();", firmware)
        self.assertEqual(firmware.count("id(flush_outage_counters).execute();"), 3, "flush at outage start, at recovery and when the start time becomes known")

    def test_wifi_reboots_after_two_minutes_without_connection(self):
        firmware = (ROOT / "esphome" / "grid-monitor.yaml").read_text(encoding="utf-8")
        self.assertIn("reboot_timeout: 2min", firmware)
        self.assertIn("power_save_mode: light", firmware)
        self.assertIn("reboot_timeout: 5min", firmware)

    def test_firmware_viewer_points_to_the_repository_firmware(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn("raw.githubusercontent.com/kdinya/ha-Smart-Grid-Monitor/main/esphome/grid-monitor.yaml", card)
        self.assertTrue((ROOT / "esphome" / "grid-monitor.yaml").is_file())
        self.assertIn("data-firmware-toggle", card)
        self.assertIn("data-firmware-download", card)
        self.assertIn("_downloadFirmware", card)
        self.assertIn("readonly", card)

    def test_hacs_manifest_is_valid_json(self):
        manifest = json.loads((ROOT / "hacs.json").read_text(encoding="utf-8"))
        self.assertTrue(manifest)

    def test_esphome_and_home_assistant_yaml_parse(self):
        paths = (
            "esphome/grid-monitor.yaml",
            "home-assistant/packages/grid_monitor.yaml",
            "home-assistant/lovelace/grid-monitor-dashboard.yaml",
        )
        for relative in paths:
            with self.subTest(path=relative):
                yaml.load((ROOT / relative).read_text(encoding="utf-8"), Loader=ESPHomeSafeLoader)

    def test_pzem_outage_count_and_duration_update_in_seconds(self):
        firmware = yaml.load((ROOT / "esphome/grid-monitor.yaml").read_text(encoding="utf-8"), Loader=ESPHomeSafeLoader)
        sensors = {sensor.get("name"): sensor for sensor in firmware["sensor"] if isinstance(sensor, dict) and sensor.get("platform") == "template"}
        self.assertEqual(sensors["PZEM Offline Events"]["update_interval"], "2s")
        for name in ("Current PZEM Offline Duration", "Last PZEM Offline Duration"):
            self.assertEqual(sensors[name]["unit_of_measurement"], "s")
            self.assertEqual(sensors[name]["accuracy_decimals"], 0)
            self.assertEqual(sensors[name]["update_interval"], "2s")
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn("if (key === 'uptime' && this._state(key)?.attributes?.unit_of_measurement === 's') return this._formatDuration(n)", card)
        self.assertIn("'inverter_current_duration', 'last_inverter_duration', 'total_inverter_time'", card)

    def test_wide_home_layout_places_tabs_beside_voltage_panel(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        home = card.split("    _home() {", 1)[1].split("    _id(name)", 1)[0]
        side_tabs = "${this._tabs('side')}"
        self.assertIn(side_tabs, home)
        self.assertLess(home.index(side_tabs), home.index('<div class="metrics">'))
        self.assertLess(home.index("${this._headRightHtml(status)}"), home.index(side_tabs))
        self.assertIn("@container (min-width:960px)", card)
        self.assertIn(".shell.home-active>.tabs-top{display:none}", card)
        self.assertIn(".home-view .main-right>.tabs-side{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:0;align-self:stretch;width:100%}", card)
        self.assertIn(".home-view .main-grid>.voltage{grid-column:1;grid-row:1}", card)
        self.assertIn(".home-view .main-right{display:contents}", card)
        self.assertIn(".metric-icon .icon{width:40px;height:40px}", card)
        self.assertIn(".metric-value{font-size:clamp(30px,3.4cqw,46px);margin:0}", card)
        # Status updates must keep home-active, otherwise the top tab bar reappears next to the side tabs.
        self.assertIn("${this._activeTab === 'home' ? ' home-active' : ''}", card)
        self.assertIn("grid-template-rows:auto", card)
        self.assertIn(".voltage:after{display:none}", card)

    def test_home_status_is_top_right_without_wifi_icon_and_gauge_is_10_percent_larger(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn(".voltage-brand{display:flex;align-items:flex-start", card)
        self.assertIn(".voltage-brand .home-status{flex:none;align-self:flex-start;", card)
        self.assertIn("margin-left:auto", card.split(".voltage-brand .home-status{", 1)[1].split("}", 1)[0])
        self.assertIn("<div class=\"headright home-status\">", card)
        self.assertNotIn('data-role="wifi-icon"', card)
        self.assertNotIn("_updateWifiTitle", card)
        self.assertIn(".voltage-gauge{width:min(110%,594px);margin:-4px 0 0}", card)
        self.assertIn(".voltage-gauge{width:min(100%,410px);margin:-7px 0 -4px;transform:translateY(-4px)}", card)

    def test_other_pages_keep_full_width_content_below_the_top_right_menu(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        header = card.split("    _headerHtml() {", 1)[1].split("    _home() {", 1)[0]
        render = card.split("    _render() {", 1)[1].split("    _activeContent()", 1)[0]
        self.assertNotIn("_headRightHtml", header)
        self.assertIn("${this._tabs('top')}", header)
        self.assertIn("${this._activeTab === 'home' ? this._tabs('top') : ''}", render)
        header_call = "${this._activeTab === 'home' ? '' : this._headerHtml()}"
        self.assertLess(render.index(header_call), render.index('<div class="page-layout">'))
        self.assertNotIn("${this._activeTab === 'home' ? '' : this._tabs('side')}", render)
        self.assertIn(".shell:not(.home-active)>.header>.tabs-top{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));flex:0 0 calc((100% - 16px) / 2.2);width:calc((100% - 16px) / 2.2);min-width:0;max-width:none;margin:0 0 0 auto", card)
        self.assertIn("@container (min-width:960px){.shell:not(.home-active)>.header>.tabs-top .tab{padding:15px 8px}}", card)
        self.assertIn(".shell:not(.home-active)>.page-layout{display:block;margin-top:-40px}", card)
        self.assertEqual(card.count(".shell:not(.home-active)>.page-layout{display:block;margin-top:-40px}"), 2)
        self.assertIn(".shell:not(.home-active)>.header{align-items:flex-start;padding:0 0 1px;z-index:2}", card)
        self.assertIn(".shell:not(.home-active)>.page-layout>.tabs-side{display:none}", card)

    def test_energy_tab_has_one_history_chart_with_energy_cost_toggle(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        params_chart = card.split("    _chart() {", 1)[1].split("    _readStatsStart()", 1)[0]
        self.assertIn("['voltage', 'power', 'frequency'].map", params_chart)
        self.assertIn("this._chartMetric = 'voltage';", card)
        self.assertIn("frequency: { digits: 2, plausible: [45, 65]", card)
        self.assertNotIn("energy_total", params_chart)
        self.assertNotIn("cost_total", params_chart)
        energy = card.split("    _energy() {", 1)[1].split("    _energyChartControlsHtml()", 1)[0]
        self.assertIn("${this._energyChart()}", energy)
        self.assertNotIn("${this._energyChart('cost_total')}", energy)
        chart = card.split("    _energyChartControlsHtml()", 1)[1].split("    _energyCoinArt()", 1)[0]
        self.assertIn("['energy_total', 'energy_metric_energy'], ['cost_total', 'energy_metric_cost']", chart)
        self.assertIn("data-energy-metric=\"${key}\"", chart)
        self.assertIn('data-energy-plot="${metricKey}"', chart)
        self.assertIn("this._energyBarSvg(metricKey, this._energyHistory[metricKey]", chart)
        self.assertIn("_energyHistoryBars(history, bounds, range)", card)
        self.assertIn("class=\"energy-bars\" data-chart-scope=\"energy\" data-chart-start=\"${bounds.start}\"", card)
        self.assertIn("data-energy-bar-count=\"${visibleBars.length}\"", card)
        self.assertIn("energy_total: { digits: 3, plausible: [0, 1e7], unit: () => 'kWh' }", card)
        self.assertIn("cost_total: { digits: 2, plausible: [0, 1e9], unit: (lang, currency = 'UAH') => (currency === 'UAH' && lang === 'uk' ? 'грн' : currency) }", card)

    def test_visual_editor_currency_selector_is_persisted_and_explicitly_display_only(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        editor = card.split("class GridMonitorCardEditor", 1)[1].split("customElements.define('grid-monitor-card-editor'", 1)[0]
        self.assertIn('id="sel_currency"', editor)
        self.assertLess(editor.index('id="sel_lang"'), editor.index('id="sel_currency"'))
        self.assertIn("setValue('#sel_currency', ['UAH', 'EUR', 'USD'].includes(this._config.currency) ? this._config.currency : 'UAH')", editor)
        self.assertIn("this._config.currency = e.target.value", editor)
        self.assertIn("Only the label changes; numbers are not converted", card)
        self.assertIn("this._currencyUnit(key, 'UAH')", card)

    def test_night_tariff_is_conditional_in_card_and_native_dashboard(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        settings = card.split("    _settings() {", 1)[1].split("    _chipArt()", 1)[0]
        energy = card.split("    _energy() {", 1)[1].split("    _energyChartControlsHtml()", 1)[0]
        self.assertIn("twoZone ? this._setting('tariff_night'", settings)
        self.assertIn("${twoZone ? `<div class=\"detail tariff-state has-icon\"", energy)
        for removed in ("tariff_compare", "current_rate", "_tariffBars", "energy-visual-grid"):
            self.assertNotIn(removed, energy)

        dashboard = yaml.load(
            (ROOT / "home-assistant/lovelace/grid-monitor-dashboard.yaml").read_text(encoding="utf-8"),
            Loader=ESPHomeSafeLoader,
        )
        conditionals = [node for node in _walk(dashboard) if node.get("type") == "conditional"]
        night_cards = [node for node in conditionals if node.get("card", {}).get("entity") == "number.grid_monitor_tariff_night"]
        self.assertTrue(night_cards)
        self.assertEqual(night_cards[0]["conditions"][0]["entity"], "switch.grid_monitor_two_zone_tariff")
        self.assertEqual(night_cards[0]["conditions"][0]["state"], "on")

    def test_statistics_start_is_stored_in_home_assistant_helper_not_browser_storage(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        package = yaml.load(
            (ROOT / "home-assistant/packages/grid_monitor.yaml").read_text(encoding="utf-8"),
            Loader=ESPHomeSafeLoader,
        )
        self.assertIn("input_text.grid_monitor_statistics_start", card)
        self.assertIn("!PACKAGE_ENTITY_KEYS.has(key)", card)
        self.assertRegex(card, r"PACKAGE_ENTITY_KEYS = new Set\(\[\s*'stats_start'")
        self.assertIn("PACKAGE_ENTITY_KEYS.has(key) ? 'grid_monitor'", card)
        self.assertIn("callService('input_text', 'set_value'", card)
        self.assertNotIn("localStorage?.setItem", card)
        self.assertEqual(card.count("localStorage"), 2)  # read and remove, only for migrating the legacy browser value
        self.assertIn("_migrateStatsStart", card)
        self.assertEqual(package["input_text"]["grid_monitor_statistics_start"]["max"], 32)
        migrate = card[card.index("_migrateStatsStart(allowLegacy) {"):card.index("_canCreateStatsStartHelper() {")]
        # The old browser date is loaded before the helper is required, so it is not dropped while the helper is missing.
        self.assertLess(migrate.index("this._legacyStatsStart()"), migrate.index("!helperReady"))
        self.assertIn("_dropLegacyStatsStart()", migrate)
        # The status line reflects the real helper state on the first render, not only after a later update.
        self.assertIn('data-role="stats-start-sync">${this._escape(this._statsSyncText())}', card)

    def test_period_picker_opens_calendar_immediately_and_requires_two_dates(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        # Both the parameters and energy calendars use the statistics start as their lower bound.
        self.assertNotIn("!isEnergy && Number.isFinite(this._statsStart) ? ` min=", card)
        html = card[card.index("_chartDateRangeHtml(scope = 'params') {"):card.index("_closeChartDateRangePopover(panel = null) {")]
        self.assertIn("data-chart-calendar hidden", html)
        self.assertIn("data-chart-date-toggle", html)
        self.assertIn("data-chart-date-summary", html)
        self.assertIn("data-chart-date-apply data-chart-scope=\"${scope}\" disabled", html)
        self.assertNotIn("chart-date-fields", html)
        self.assertNotIn("chart-date-value", html)
        self.assertNotIn("data-chart-calendar-open", html)
        calendar_limits = card[card.index("_chartCalendarLimits() {"):card.index("_chartCalendarContentHtml(scope, monthKey) {")]
        self.assertIn("this._chartDateRangeMin()", calendar_limits)
        apply_range = card[card.index("_applyChartDateRange(scope = 'params') {"):card.index("_setCustomChartRange(start, end")]
        self.assertIn("if (!startInput?.value || !endInput?.value) return", apply_range)
        self.assertIn("this._clampChartDateInput(startInput)", apply_range)
        self.assertIn("Math.max(start, this._statsStart)", apply_range)
        self.assertNotIn("chart_date_error_earlier", apply_range)
        self.assertIn("addEventListener('focusout'", card)
        self.assertIn("this._openChartDateCalendar(target.dataset.chartScope || 'params')", card)
        outside_handler = card[card.index("_handleChartDateDocumentPointerDown(event) {"):card.index("_handleChartDateDocumentScroll() {")]
        self.assertIn("this._closeChartDateRangePopover()", outside_handler)
        self.assertIn("this._chartDateEventInsidePicker(event)", outside_handler)
        # Applying a custom range highlights the picker button for that chart only.
        controls = card[card.index("_updateChartDateRangeControls(scope = 'params') {"):card.index("_applyChartDateRange(scope = 'params') {")]
        self.assertIn("this._syncChartPeriodHighlight(scope)", controls)

    def test_scroll_to_top_is_fixed_and_smooth_for_home_assistant_scroll_containers(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn('popover="manual" data-scroll-top aria-label=', card)
        self.assertIn("document.addEventListener('scroll', this._scrollVisibilityHandler, { capture: true, passive: true })", card)
        self.assertIn("button.showPopover()", card)
        self.assertIn("this._overlapsVisibleTab(button)", card)
        self.assertIn("window.scrollTo({ top: 0, behavior: 'smooth' })", card)
        self.assertIn("scroller.scrollTo({ top: 0, behavior: 'smooth' })", card)
        self.assertIn(".back-to-top{position:fixed;", card)
        self.assertIn("const tabRects = this._visibleTabRects()", card)

    def test_plug_illustration_uses_rounded_european_pins_and_side_contacts(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        plug = card.split("    _plugArt() {", 1)[1].split("    _tariffBars()", 1)[0]
        self.assertIn('width="7" height="26" rx="3.5"', plug)
        self.assertIn("Side grounding contacts typical of a Schuko-style plug", plug)
        self.assertNotIn("Electric Plasma Arc between prongs", plug)

    def test_date_picker_uses_top_layer_and_online_indicators_are_static(self):
        import re

        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn('popover="auto"', card)
        self.assertIn("panel.showPopover()", card)
        self.assertIn(".chart-date-range-panel:popover-open{display:flex}", card)
        self.assertIn(".chart-date-range-panel{position:fixed;inset:auto;", card)
        self.assertIn("z-index:2147483647", card)
        self.assertNotRegex(card, r"\.dot\{[^}]*animation")
        connection_rules = re.findall(r"\.connection[^{}]*\{[^{}]*\}", card)
        self.assertTrue(connection_rules)
        self.assertTrue(all("animation" not in rule for rule in connection_rules))

    def test_settings_tab_uses_centered_gear_and_places_history_controls_in_actions(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        settings_icon = card.split("    settings: '", 1)[1].split("',", 1)[0]
        self.assertNotIn("transform=", settings_icon)
        self.assertIn("fill-rule=\"evenodd\"", settings_icon)
        self.assertIn("M24 17a7 7 0 1 0 0 14 7 7 0 1 0 0-14Z", settings_icon)
        settings = card.split("    _settings() {", 1)[1].split("    _chipArt()", 1)[0]
        action_grid = settings.split('<div class="action-grid">', 1)[1].split("</div>", 1)[0]
        self.assertIn("${this._historyCleanupActions()}", action_grid)
        self.assertEqual(action_grid.count("this._action("), 5)
        cleanup = card.split("    _historyCleanupActions() {", 1)[1].split("    _updateHistoryCleanupControls()", 1)[0]
        self.assertIn('class="action-button danger"', cleanup)
        self.assertIn("<span>${this._svg(icon)}</span>${this._escape(this._t(labelKey))}", cleanup)
        self.assertIn("data-actions-toggle", settings)
        self.assertIn("${this._actionsOpen ? '' : 'hidden'}", settings)
        self.assertIn("actions_open", card)
        self.assertNotIn("history-delete-button", card)
        self.assertNotIn("history-cleanup-actions", card)
        self.assertIn("history_cleanup_hint", settings)
        self.assertIn(".action-grid{grid-template-columns:repeat(5,minmax(0,1fr))}", card)
        self.assertIn(".action-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;overflow:visible}", card)
        self.assertIn(".action-grid .action-button:nth-child(5){grid-column:1/-1}", card)
        self.assertNotIn("minmax(104px,1fr)", card)

    def test_home_has_no_status_tiles_and_keeps_esp_power_scheme_in_banner(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        home = card.split("    _home() {", 1)[1].split("    _id(", 1)[0]
        for removed in ('class="bottom-status"', 'class="card info', 'data-role="home-mains"', 'data-role="home-source"', 'data-role="home-voltage-quality"'):
            self.assertNotIn(removed, home)
        self.assertNotIn("_updateHomeStatus", card)
        self.assertEqual(home.count('data-role="esp-power-label"'), 1)
        banner = home.split('class="card banner ', 1)[1]
        self.assertIn('data-role="home-banner-label"', banner)
        self.assertIn('data-role="esp-power-label"', banner)
        self.assertIn('data-role="esp-power-note"', banner)

    def test_today_usage_sits_under_gauge_between_label_and_status(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        home = card.split("    _home() {", 1)[1].split("    _id(", 1)[0]
        label = home.index('class="voltage-label"')
        usage = home.index('data-role="gauge-usage"')
        state = home.index('data-role="state-indicator"')
        self.assertLess(label, usage)
        self.assertLess(usage, state)
        self.assertEqual(home.count('data-value-key="energy_today"'), 1)
        self.assertEqual(home.count('data-value-key="cost_today"'), 1)

    def test_mobile_layout_prioritizes_voltage_and_avoids_horizontal_action_scrolling(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn(".home-view .main-grid>.voltage{grid-column:1;grid-row:1}", card)
        self.assertIn(".home-view .main-right>.metrics{grid-column:1;grid-row:2}", card)
        self.assertIn(".voltage-gauge{width:min(100%,410px);margin:-7px 0 -4px;transform:translateY(-4px)}", card)
        self.assertIn(".voltage-brand,.voltage-gauge,.state-indicator{transform:translateY(-4px)}", card)
        self.assertIn(".detail-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}", card)
        self.assertIn(".settings-grid{grid-template-columns:1fr}", card)

    def test_voltage_panel_reduces_vertical_padding_and_lowers_caption(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn('<text x="250" y="298" text-anchor="middle" class="voltage-label">', card)
        self.assertIn('viewBox="0 0 500 342"', card)
        self.assertIn('y="334" text-anchor="middle" class="gauge-end"', card)
        self.assertIn(".voltage{padding:5px 12px 4px;justify-content:space-between}", card)
        self.assertIn("@container (max-width:760px){.voltage{padding:5px 10px 4px}}", card)

    def test_non_home_header_aligns_with_menu_and_reduces_content_gap(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn(".shell:not(.home-active)>.header{align-items:flex-start;padding:0 0 1px;z-index:2}", card)
        self.assertIn("@container (max-width:959px){.shell:not(.home-active)>.header{padding-bottom:8px}.shell:not(.home-active)>.header>.tabs-top{margin-bottom:10px}}", card)
        self.assertIn(".shell:not(.home-active)>.header>.tabs-top{margin:0 0 10px}", card)

    def test_chart_scrubber_shows_full_width_historical_measurements_and_metric_correct_marker(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn("data-role=\"chart-scrubber\"", card)
        self.assertIn("data-role=\"chart-readings\"", card)
        self.assertIn("data-chart-reading=\"${key}\"", card)
        for key in ("current", "power", "apparent_power", "phase_angle", "reactive_power", "power_factor"):
            self.assertIn(f"key: '{key}'", card)
        self.assertIn("const metricKey = this._chartMetric || 'power';", card)
        self.assertIn("this._num(metricKey)", card)
        self.assertIn("chart.dataset.chartMin", card)
        self.assertIn(".chart-reading-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))", card)
        self.assertIn("this._queueChartReadings(point.t)", card)
        self.assertIn(".shell:not(.home-active)>.page-layout{display:block;margin-top:-40px}", card)
        self.assertIn(".shell:not(.home-active)>.page-layout>.tabs-side{display:none}", card)

    def test_daily_voltage_and_power_minima_ignore_invalid_restored_values(self):
        firmware = (ROOT / "esphome/grid-monitor.yaml").read_text(encoding="utf-8")
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn("x < 80.0f || x > 300.0f", firmware)
        self.assertIn("id(grid_voltage).get_raw_state()", firmware)
        pzem = next(s for s in yaml.load(firmware, Loader=ESPHomeSafeLoader)["sensor"] if s.get("platform") == "pzemac")
        for sensor_name in ("current", "power", "power_factor", "frequency"):
            with self.subTest(voltage_gate=sensor_name):
                gate_source = "\n".join(entry.get("lambda", "") for entry in pzem[sensor_name]["filters"] if isinstance(entry, dict))
                self.assertIn("id(grid_voltage).get_raw_state()", gate_source)
                self.assertIn("u < 80.0f || u > 300.0f", gate_source)
        self.assertIn("x < 45.0f || x > 65.0f", firmware)
        self.assertIn("id(g_v_min) <= 150.0f || id(g_v_min) > 300.0f", firmware)
        self.assertIn("v > 150.0f && v <= 300.0f", firmware)
        self.assertIn("id(g_p_min) <= 0.0f || id(g_p_min) > 30000.0f", firmware)
        self.assertIn("x > 0.0f && x < id(g_p_min)", firmware)
        self.assertIn("accuracy_decimals: 1", firmware.split('name: "Power Min Today"', 1)[1].split('name: "Current Min Today"', 1)[0])
        self.assertIn("minDigits: 1, maxDigits: 0", card)
        self.assertIn('data-value-key="power_min" data-value-digits="1"', card)

    def test_gauge_arc_ticks_and_marker_share_one_geometry(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn("const GAUGE = {", card)
        self.assertIn("const gaugeMarker = (progress)", card)
        # The marker used to be computed on a different centre than the arc.
        self.assertNotIn("(180 + progress * 1.8)", card)

    def test_daily_min_max_stats_and_confirmed_reset_are_exposed(self):
        firmware = (ROOT / "esphome/grid-monitor.yaml").read_text(encoding="utf-8")
        dashboard = (ROOT / "home-assistant/lovelace/grid-monitor-dashboard.yaml").read_text(encoding="utf-8")
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        for name in [
            "Power Min Today", "Current Min Today", "Frequency Min Today", "Frequency Max Today",
            "Power Factor Min Today", "Power Factor Max Today", "Reset Daily Min Max Stats",
        ]:
            self.assertIn(f'name: "{name}"', firmware)
        self.assertIn("script.execute: reset_daily_stats", firmware)
        self.assertIn("button.grid_monitor_reset_daily_min_max_stats", card)
        self.assertIn("button.grid_monitor_reset_daily_min_max_stats", dashboard)
        self.assertIn("reset_stats: ['reset_daily_min_max_stats', 'reset_stats']", card)
        self.assertIn("this._action('reset_stats'", card)
        self.assertIn("'reset_stats', 'restart'", card)

    def test_chart_preserves_spikes_and_voltage_minimum_matches_plotted_period(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn("first: null, last: null, min: null, minPositive: null, max: null", card)
        self.assertIn("if (!bucket.min || sample.v < bucket.min.v) bucket.min = sample", card)
        self.assertIn("if (sample.v > 0 && (!bucket.minPositive || sample.v < bucket.minPositive.v)) bucket.minPositive = sample", card)
        self.assertIn("if (!bucket.max || sample.v > bucket.max.v) bucket.max = sample", card)
        self.assertIn("[bucket.first, bucket.min, bucket.minPositive, bucket.max, bucket.last, ...bucket.edges]", card)
        self.assertIn("isEnergy ? plottedPoints : plottedPoints.filter((point) => point.v > 0)", card)
        self.assertIn("this._historyBounds(range)", card)
        self.assertIn("_chartDateRangeHtml()", card)
        self.assertIn('type="hidden" ${startKey}', card)
        self.assertIn('type="hidden" ${endKey}', card)
        self.assertIn('data-chart-date-summary', card)
        self.assertNotIn('chart-date-fields', card)
        self.assertIn('class="chart-calendar-day', card)
        self.assertIn('data-chart-date-apply data-chart-scope=\"${scope}\" disabled', card)
        self.assertIn("isEnergy ? 'data-energy-chart-date-start' : 'data-chart-date-start'", card)
        self.assertNotIn("data-chart-zoom=\"in\"", card)
        self.assertIn('data-chart-zoom-handle=\"${side}\"', card)
        self.assertIn('class=\"chart-pan-axis\" data-chart-pan-axis=\"true\"', card)
        self.assertNotIn('data-chart-history-navigator', card)
        self.assertNotIn('chart-history-navigator', card)
        self.assertIn("const shift = pan.pointerType === 'touch' ? 0", card)
        self.assertIn("chart_date_range", card)
        self.assertIn("this._chartPointerDistance(points)", card)
        self.assertIn("this._setCustomChartRange(start, end)", card)
        self.assertIn("start.setHours(0, 0, 0, 0)", card)
        self.assertIn("start.getDay() + 6", card)
        self.assertIn("start.setDate(1)", card)
        self.assertIn("this._realVoltagePoints(this._voltageHistory, this._historyBounds())", card)
        self.assertIn("data-role=\"voltage-min-period\"", card)
        self.assertNotIn('data-value-key=\"voltage_min\"', card)
        self.assertIn("range_title: 'Діапазон напруги на графіку'", card)

    def test_mobile_period_controls_and_secondary_tabs_have_compact_layout(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertGreaterEqual(card.count('class="periods chart-range-periods"'), 2)
        self.assertGreaterEqual(card.count('class="periods chart-metric-periods"'), 2)
        self.assertIn(".periods.chart-range-periods{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))", card)
        self.assertIn("@container (max-width:959px){\n          .periods.chart-range-periods", card)
        self.assertIn(".periods.chart-range-periods>.chart-date-range{grid-column:1/-1", card)
        self.assertIn('.shell:not(.home-active)>.header>.tabs-top .tab[data-tab="home"] .tab-icon{display:none}', card)
        self.assertIn("document.addEventListener('pointerdown', this._chartDateDocumentPointerDownHandler, true)", card)
        self.assertIn("document.removeEventListener('pointerdown', this._chartDateDocumentPointerDownHandler, true)", card)

    def test_chart_is_measured_and_rescaled_to_the_card_width(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn("new ResizeObserver(() => this._queueChartMeasure())", card)
        self.assertIn("this._chartW", card)
        self.assertIn("hour12: false", card)
        self.assertIn("this._activeTab === 'energy' ? '[data-energy-plot]' : '[data-role=\"chart-plot\"]'", card)
        self.assertIn("if (this._activeTab === 'energy') this._refreshEnergyCharts()", card)

    def test_unavailable_values_use_compact_placeholders(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn(".metric-value.empty{", card)
        self.assertIn(".voltage-value.empty{", card)

    def test_dashboard_energy_today_uses_direct_tile(self):
        dashboard = yaml.load(
            (ROOT / "home-assistant/lovelace/grid-monitor-dashboard.yaml").read_text(encoding="utf-8"),
            Loader=ESPHomeSafeLoader,
        )
        tiles = [node for node in _walk(dashboard) if node.get("entity") == "sensor.grid_monitor_energy_today"]
        self.assertTrue(tiles, "Expected energy_today tile card in dashboard")
        self.assertEqual(tiles[0].get("type"), "tile")

    def test_dashboard_shows_explicit_voltage_status_not_stale_alarm(self):
        dashboard = yaml.load(
            (ROOT / "home-assistant/lovelace/grid-monitor-dashboard.yaml").read_text(encoding="utf-8"),
            Loader=ESPHomeSafeLoader,
        )
        quality_tiles = [node for node in _walk(dashboard) if node.get("name") == "Якість напруги"]
        self.assertTrue(quality_tiles, "Expected a voltage quality tile")
        self.assertEqual(quality_tiles[0].get("entity"), "sensor.grid_monitor_voltage_status")


    def test_pzem_values_are_validated_and_live_values_update_quickly(self):
        firmware = yaml.load(
            (ROOT / "esphome/grid-monitor.yaml").read_text(encoding="utf-8"),
            Loader=ESPHomeSafeLoader,
        )
        pzem = next(sensor for sensor in firmware["sensor"] if sensor.get("platform") == "pzemac")
        self.assertEqual(pzem["update_interval"], "250ms")
        self.assertEqual(firmware["modbus"]["turnaround_time"], "50ms")
        limits = {
            "voltage": "300.0f",
            "current": "100.0f",
            "power": "30000.0f",
            "frequency": "65.0f",
            "power_factor": "1.0f",
            "energy": "10000000.0f",
        }
        for name, maximum in limits.items():
            with self.subTest(sensor=name):
                sensor = pzem[name]
                self.assertNotIn("throttle_average", str(sensor))
                self.assertIn("6s", [entry.get("timeout") for entry in sensor["filters"] if isinstance(entry, dict) and "timeout" in entry])
                filter_source = "\n".join(entry.get("lambda", "") for entry in sensor["filters"] if isinstance(entry, dict))
                self.assertIn("isfinite(x)", filter_source)
                self.assertIn(f"x > {maximum}", filter_source)
        firmware_source = (ROOT / "esphome/grid-monitor.yaml").read_text(encoding="utf-8")
        self.assertIn("std::isfinite(", firmware_source)
        self.assertNotRegex(firmware_source, r"(?<![:\w])isfinite\s*\(")
        self.assertIn("on_value", pzem["voltage"])
        self.assertNotIn("on_raw_value", pzem["voltage"])
        derived = {sensor.get("name"): sensor for sensor in firmware["sensor"] if sensor.get("platform") == "template"}
        derived.update({sensor.get("name"): sensor for sensor in firmware["text_sensor"] if sensor.get("platform") == "template"})
        for name in ("Apparent Power", "Reactive Power", "Phase Angle", "Voltage Deviation", "Cost Rate", "Voltage Status"):
            with self.subTest(derived_sensor=name):
                self.assertEqual(derived[name]["update_interval"], "2s")
        uptime = next(sensor for sensor in firmware["sensor"] if sensor.get("platform") == "uptime")
        self.assertEqual(uptime["update_interval"], "10s")
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn("const HEARTBEAT_TIMEOUT_MS = 30000;", card)

    def test_card_expires_stale_esp_heartbeat_and_hides_old_measurements(self):
        import subprocess
        import textwrap

        script = textwrap.dedent("""
            const assert = require('node:assert/strict');
            const fs = require('node:fs');
            const vm = require('node:vm');
            let Card;
            class HTMLElement {}
            const context = {
              window: { customCards: [] },
              customElements: { define: (name, value) => { if (name === 'grid-monitor-card') Card = value; } },
              HTMLElement,
              Date,
              Intl,
              console,
              setTimeout,
              clearTimeout,
            };
            vm.runInNewContext(fs.readFileSync('grid-monitor-card.js', 'utf8'), context);
            const card = Object.create(Card.prototype);
            card._config = { prefix: 'grid_monitor', entities: {}, language: 'en' };
            card._entityOverrides = {};
            card._hass = { language: 'en', states: {
              'binary_sensor.grid_monitor_esp_status': { state: 'on' },
              'sensor.grid_monitor_uptime': { state: '123', last_updated: new Date(Date.now() - 1000).toISOString() },
              'sensor.grid_monitor_voltage': { state: '238.4', attributes: { unit_of_measurement: 'V' } },
              'sensor.grid_monitor_power_source_status': { state: 'pzem_online_source_unconfirmed' },
              'binary_sensor.grid_monitor_pzem_online': { state: 'on' },
              'binary_sensor.grid_monitor_voltage_out_of_range': { state: 'off' },
            } };
            assert.equal(card._effectiveEspStatus(), 'on');
            assert.equal(card._num('voltage'), 238.4);
            card._hass.states['sensor.grid_monitor_uptime'].last_updated = new Date(Date.now() - 40000).toISOString();
            assert.equal(card._effectiveEspStatus(), 'off');
            assert.equal(card._num('voltage'), null);
            assert.equal(card._formatted('voltage'), 'Unavailable');
            assert.equal(card._displayStatus().status, 'Offline');
        """)
        result = subprocess.run(["node", "-e", script], cwd=ROOT, text=True, capture_output=True, check=False)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_card_shows_live_esp_immediately_despite_clock_skew_and_slow_heartbeat(self):
        import subprocess
        import textwrap

        script = textwrap.dedent("""
            const assert = require('node:assert/strict');
            const fs = require('node:fs');
            const vm = require('node:vm');
            let Card;
            const context = {
              window: { customCards: [] },
              customElements: { define: (name, value) => { if (name === 'grid-monitor-card') Card = value; } },
              HTMLElement: class {}, Date, Intl, console, setTimeout, clearTimeout,
            };
            vm.runInNewContext(fs.readFileSync('grid-monitor-card.js', 'utf8'), context);
            const card = Object.create(Card.prototype);
            card._config = { prefix: 'grid_monitor', entities: {}, language: 'en' };
            card._entityOverrides = {};
            const uptime = { state: '100', last_updated: new Date(Date.now() - 5000).toISOString() };
            card._hass = { language: 'en', states: {
              'binary_sensor.grid_monitor_esp_status': { state: 'on' },
              'sensor.grid_monitor_uptime': uptime,
              'sensor.grid_monitor_power_source_status': { state: 'pzem_online_source_unconfirmed' },
              'binary_sensor.grid_monitor_voltage_out_of_range': { state: 'off' },
            } };
            assert.equal(card._effectiveEspStatus(), 'on', 'a recent heartbeat shows the ESP online on first render');
            assert.equal(card._displayStatus().pzemOnline, true, 'PZEM status is shown together with the ESP');
            // A newly received heartbeat counts from the moment the browser saw it, whatever its server timestamp says.
            card._hass.states['sensor.grid_monitor_uptime'] = { state: '160', last_updated: new Date(Date.parse(uptime.last_updated) + 60000).toISOString() };
            assert.equal(card._effectiveEspStatus(), 'on');
            // Older firmware with a 60 s heartbeat is tolerated once two beats were observed.
            assert.equal(card._heartbeatTimeoutMs(), 150000);
        """)
        result = subprocess.run(["node", "-e", script], cwd=ROOT, text=True, capture_output=True, check=False)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_house_neutral_scene_and_tower_artwork_without_sheen(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        # Tower artwork must not contain the left diagonal sheen glare streak
        self.assertNotIn("id('sheen')", card)
        self.assertNotIn("sheen", card)
        # House artwork is a neutral scene: no night sky, stars or moon
        self.assertIn("house-scene", card)
        for night in ("house-night-scene", "houseSky", "houseWindowWarm", "Crescent Moon", "Stars"):
            self.assertNotIn(night, card)
        # House is a raster scene with lighting overlays driven by ESP/PZEM availability
        for token in ("HOUSE_IMAGE", "house-street-off", "house-room-off", "house-glass-off", "interior-off", "exterior-off", "_houseLighting"):
            self.assertIn(token, card)
        self.assertIn(".shell.eco .house-smoke,.shell.eco .house-canopy{animation:none!important}", card)


    def test_params_and_energy_detail_blocks_have_icons(self):
        import re
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        params = card.split("    _params() {", 1)[1].split("    _energy() {", 1)[0]
        energy = card.split("    _energy() {", 1)[1].split("    _energyChartControlsHtml()", 1)[0]
        for section in (params, energy):
            total = section.count("this._detail(")
            with_icon = len(re.findall(r"this\._detail\('\w+', this\._t\(.*?\), \d, '[a-z_]+'\)", section))
            self.assertGreater(total, 0)
            self.assertEqual(total, with_icon)
        self.assertEqual(len(re.findall(r"_voltageRangeDetail\('(?:min|max)', this\._t\('\w+'\), '[a-z_]+'\)", params)), 2)
        self.assertIn(".energy-panel .energy-grid{margin-top:14px}", card)


    def test_tabs_menu_aligned_consistently_with_home_layout(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        # Desktop navigation matches the 2-column main-grid right track
        self.assertIn("flex:0 0 calc((100% - 16px) / 2.2);width:calc((100% - 16px) / 2.2)", card)
        self.assertIn(".shell:not(.home-active)>.header{align-items:flex-start;padding:0 0 1px;z-index:2}", card)
        # Mobile/tablet navigation matches home tab bar position at top of card
        self.assertIn("order:-1;flex:1 0 100%;width:100%;min-width:0;max-width:none;margin:0 0 10px;grid-template-columns:repeat(4,minmax(0,1fr))", card)

    def test_chart_zoom_handles_coalesce_pointer_moves_and_cache_dom_nodes(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        pointermove = card.split("this.shadowRoot.addEventListener('pointermove'", 1)[1].split("this.shadowRoot.addEventListener('pointerup'", 1)[0]
        zoom_move = card.split("    _queueChartZoomSelectionMove(event)", 1)[1].split("    _applyChartZoomSelection()", 1)[0]
        self.assertIn("this._queueChartZoomSelectionMove(event)", pointermove)
        self.assertIn("window.requestAnimationFrame(renderLatest)", zoom_move)
        self.assertIn("drag.pendingX = event.clientX", zoom_move)
        self.assertIn("nodes: {", card)
        self.assertIn("setAttributeIfChanged", card)
        self.assertNotIn("_refreshChart(", zoom_move)
        self.assertNotIn("_render(", zoom_move)

    def test_chart_pan_move_only_previews_and_defers_history_refresh(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        pointer_move = card.split("    _chartPointerMove(event)", 1)[1].split("    _queueChartPanPreview(pan)", 1)[0]
        preview = card.split("    _chartPanPreview(pan = this._chartPan)", 1)[1].split("    _chartPointerEnd(event)", 1)[0]
        self.assertIn("this._queueChartPanPreview(pan)", pointer_move)
        self.assertNotIn("_refreshChart(", pointer_move)
        self.assertNotIn("_panEnsureBuffer", card)
        self.assertNotIn("toLocale", preview)
        self.assertIn("group.setAttribute('transform', transform)", preview)
        self.assertIn("this._flushDeferredChartUpdates()", card)
        self.assertIn("this._chartGestureChangedKeys.add(key)", card)

    def test_pan_release_queues_one_final_chart_update(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        finish = card.split("    _finishChartPan() {", 1)[1].split("    _chartHistoryKey() {", 1)[0]
        self.assertIn("this._chartRefreshPending = true", finish)
        self.assertIn("this._setCustomChartRange(start, end, pan.scope, true, true)", finish)
        self.assertIn("this._energyChartRefreshPending = true", finish)
        self.assertIn("this._chartRefreshPending = true", finish)
        self.assertNotIn("_refreshChart(", finish)
        self.assertNotIn("_refreshEnergyCharts(", finish)

    def test_energy_time_axis_labels_match_parameter_chart_contrast(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn('class="chart-axis-label"', card)
        self.assertIn('.chart-grid text,.energy-bars .chart-axis-label{fill:#8fa9c9;stroke:none;font-size:12.5px;letter-spacing:.2px}', card)

    def test_zoom_handles_drop_expensive_filter_during_drag(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn('.chart-gesture-active .chart-zoom-handle{will-change:transform}', card)
        self.assertIn('.chart-gesture-active .chart-zoom-handle-mark{filter:none!important}', card)

    def test_chart_pan_strip_is_a_jog_roller_on_both_chart_types(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertEqual(card.count("this._chartPanAxisHtml(x0, x1, panStripY, panStripHeight, "), 2)
        for token in ("data-roller-pattern", "chart-roller-rim", "_setRollerPhase", "patternTransform"):
            self.assertIn(token, card)
        # The old text hint is gone; the roller itself shows that the strip can be dragged.
        self.assertNotIn("chart-pan-hint", card)
        self.assertNotIn("chart_pan_hint", card)
        self.assertGreaterEqual(card.count("const panStripHeight = 34;"), 2)

    def test_one_finger_on_the_chart_only_moves_the_marker(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        # A horizontal one-finger drag over the plot is never turned into a pan any more.
        self.assertNotIn("_beginChartPan(candPlot, 'drag'", card)
        self.assertNotIn("_chartPointerCandidate = {", card)
        # Marker moves are batched per animation frame and use per-gesture cached nodes.
        for token in ("_queueChartScrub(event.clientX)", "_chartScrubContext(true)", "_nearestChartPointByX", "_flushChartScrubFrame()"):
            self.assertIn(token, card)

    def test_detail_header_house_moves_right_and_scales_without_affecting_home_art(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertEqual(card.count("transform:translateX(20px) scale(1.1818);transform-origin:center center"), 2)
        self.assertIn(".header>.header-house .house-scene", card)
        self.assertIn("width:264px;transform:translateX(20px) scale(1.1818)", card)
        self.assertIn("width:174px;transform:translateX(20px) scale(1.1818)", card)

    def test_support_coffee_card_contract_and_localization(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn('data-support-open', card)
        self.assertIn('data-support-card', card)
        self.assertIn('data-support-dismiss', card)
        self.assertIn('data-support-donate', card)
        self.assertIn('this._supportCardOpen = false', card)
        self.assertIn('_handleSupportDocumentPointerDown(event)', card)
        self.assertNotIn('sgm_support_dismissed', card)
        self.assertIn('https://send.monobank.ua/jar/e9Z2mHngN', card)
        self.assertIn('.support-card{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));', card)
        self.assertIn('distance < 150', card)
        self.assertIn('class="support-trigger" popover="manual"', card)
        self.assertIn('element.hidden = false;', card)
        self.assertIn('support_badge:', card)
        self.assertIn('Тепла підтримка', card)
        self.assertIn('Кава для автора? ☕', card)
        self.assertIn('Якщо Smart Grid Monitor допомагає тобі тримати мережу під контролем', card)
        self.assertIn('Може, потім', card)
        self.assertIn('Пригостити кавою', card)
        self.assertNotIn('ШоПоСвітлу', card)
        self.assertNotIn('ShoPoSvitlu', card)
        self.assertIn('If Smart Grid Monitor helps you keep your power grid under control', card)
        self.assertIn('Warm support', card)
        self.assertIn('Coffee for the author? ☕', card)
        self.assertIn('Buy a coffee', card)

    def test_chart_range_summary_extreme_handles_and_reset(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        self.assertIn('data-chart-range-reset', card)
        self.assertIn('_resetChartZoomSelectionAndSetDay()', card)
        self.assertIn("this._setHistoryPeriod('day')", card)
        self.assertIn('const isExtreme = bounds && Number.isFinite(currentStart) && Number.isFinite(currentEnd)', card)
        self.assertIn('const selected = Boolean((!isExtreme && this._chartZoomWindow?.dirty) || this._chartRangeSummaryApplied);', card)
        self.assertIn('[data-chart-zoom-apply], [data-chart-range-reset], [data-chart-date-toggle]', card)

    def test_metric_switch_keeps_zoomed_range_and_summary(self):
        card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
        handler = card.split("if (target.dataset.metric) {", 1)[1].split("if (target.dataset.energyMetric) {", 1)[0]
        self.assertNotIn("_resetChartZoomSelection()", handler)
        self.assertNotIn("_chartRangeSummaryApplied = false", handler)
        self.assertNotIn("_historyCustomRange = null", handler)

class RecorderLoadAndRestartTests(unittest.TestCase):
    def setUp(self):
        self.source = (ROOT / "esphome/grid-monitor.yaml").read_text(encoding="utf-8")
        self.firmware = yaml.load(self.source, Loader=ESPHomeSafeLoader)

    def test_home_assistant_receives_changes_and_a_heartbeat(self):
        pzem = next(sensor for sensor in self.firmware["sensor"] if sensor.get("platform") == "pzemac")
        for key in ("voltage", "current", "power", "frequency", "power_factor"):
            with self.subTest(raw=key):
                self.assertTrue(pzem[key].get("internal"), "raw per-second values stay inside the ESP")
        copies = {sensor["name"]: sensor for sensor in self.firmware["sensor"] if sensor.get("platform") == "copy"}
        expected = {"Voltage": 0.09, "Current": 0.009, "Power": 0.9, "Frequency": 0.09, "Power Factor": 0.009}
        for name, delta in expected.items():
            with self.subTest(copy=name):
                rules = copies[name]["filters"][0]["or"]
                self.assertIn({"delta": delta}, rules)
                self.assertIn({"throttle": "60s"}, rules)

    def test_outage_survives_an_esp_restart(self):
        globals_ = {item["id"]: item for item in self.firmware["globals"]}
        self.assertTrue(globals_["outage_persist"]["restore_value"])
        self.assertTrue(globals_["outage_start_epoch"]["restore_value"])
        self.assertIn("!id(pzem_seen) && now_ms >= 15000", self.source, "boot without PZEM starts an event after 15 s")
        self.assertIn("start_outage(0, false);", self.source, "a restored event continues without a second count")
        self.assertIn("start_outage(0, true);", self.source)


class PhysicalMeterCardTests(unittest.TestCase):
    def setUp(self):
        self.card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")

    def test_energy_tab_has_a_meter_view_with_a_gear_and_blinking_led(self):
        for marker in ("data-energy-meter-view", "data-meter-gear", "@keyframes meterBlink", "METER_IMPULSES_PER_KWH = 6400"):
            with self.subTest(marker=marker):
                self.assertIn(marker, self.card)
        self.assertNotIn("data-energy-meter-toggle", self.card, "the meter is always shown, not behind a chart button")
        self.assertNotIn("_energyMeterOpen", self.card)

    def test_energy_tab_shows_the_meter_after_the_current_load_and_before_the_chart(self):
        import subprocess
        import textwrap
        script = textwrap.dedent("""
            const assert = require('node:assert/strict');
            const fs = require('node:fs');
            const vm = require('node:vm');
            let Card;
            class HTMLElement {}
            const context = { window: { customCards: [] }, customElements: { define: (name, value) => { if (name === 'grid-monitor-card') Card = value; } },
              HTMLElement, Date, Intl, console, setTimeout, clearTimeout };
            vm.runInNewContext(fs.readFileSync('grid-monitor-card.js', 'utf8'), context);
            const card = Object.create(Card.prototype);
            card._config = { prefix: 'grid_monitor', entities: {}, language: 'uk' };
            card._entityOverrides = {};
            card._energyHistory = { energy_total: [], cost_total: [] };
            card._energyHistoryLoading = {};
            card._energyHistoryRange = 'day';
            card._energyChartMetric = 'energy_total';
            card._hass = { language: 'uk', services: {}, states: {
              'sensor.grid_monitor_voltage': { state: '229.4', attributes: {} },
              'sensor.grid_monitor_current': { state: '3.21', attributes: {} },
              'sensor.grid_monitor_power': { state: '712', attributes: {} },
            } };
            const html = card._energy();
            const load = html.indexOf('energy-load');
            const meter = html.indexOf('energy-meter-card');
            const chart = html.indexOf('energy-history-card');
            const grid = html.indexOf('energy-grid');
            assert.ok(load > 0 && load < meter && meter < chart && chart < grid, 'current load, meter, energy/cost chart, totals');
            assert.ok(!html.includes('data-energy-meter-toggle'));
            assert.ok(!html.slice(meter, chart).includes(' hidden'), 'the meter is visible');
            const tiles = html.slice(html.indexOf('meter-tiles'), chart);
            for (const key of ['voltage', 'current', 'power']) assert.ok(tiles.includes(`data-meter-tile="${key}"`), key);
            assert.ok(!tiles.includes('data-value-key="energy_today"'));
            assert.ok(tiles.includes('Потужність'));
        """)
        result = subprocess.run(["node", "-e", script], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr or result.stdout)

    def test_card_only_sends_the_reading_and_the_firmware_calculates(self):
        self.assertIn("esphome.grid_monitor_meter_calibrate", self.card)
        self.assertIn("esphome.grid_monitor_meter_reset", self.card)
        self.assertIn("reading: String(value)", self.card)
        self.assertNotIn("d_pzem", self.card, "the correction factor is calculated in the firmware, not in the card")
        self.assertNotIn("script.grid_monitor_meter", self.card)
        self.assertNotIn("input_number.grid_monitor_meter", self.card)

    def test_meter_entities_follow_the_esphome_prefix(self):
        self.assertIn("const PACKAGE_ENTITY_KEYS = new Set(['stats_start']);", self.card)
        for entity in (
            "sensor.grid_monitor_meter_value", "sensor.grid_monitor_meter_calibration_status",
            "sensor.grid_monitor_meter_correction_percent", "sensor.grid_monitor_meter_calibration_result",
            "sensor.grid_monitor_meter_verified_at",
        ):
            with self.subTest(entity=entity):
                self.assertIn(entity, self.card)

    def test_dialog_offers_correction_or_plain_reading_change(self):
        for marker in ("esphome.grid_monitor_meter_set", "name=\"meter-mode\" value=\"correct\" checked", "value=\"set\"",
                       "this._meterService(mode === 'set' ? 'meter_set' : 'meter_calibrate')", "_meterServiceReady('meter_set')",
                       "meter_result_set", "meter_dialog_first_hint"):
            with self.subTest(marker=marker):
                self.assertIn(marker, self.card)

    def test_meter_matches_the_reference_faceplate_and_stays_light(self):
        import re
        for marker in ("_meterHeaderHtml", "Made in Ukraine", "METER_QR_URL = 'https://github.com/kdinya/ha-Smart-Grid-Monitor'", "data-meter-config", "tone-violet"):
            with self.subTest(marker=marker):
                self.assertIn(marker, self.card)
        for removed in ("Изготовлено в Украине", "Кіровоградобленерго", "meter_owner", "mtCover", "meter_serial", "НІК 2102-02", "labels.brand"):
            with self.subTest(removed=removed):
                self.assertNotIn(removed, self.card)
        header = self.card[self.card.index("_meterHeaderHtml() {"):self.card.index("_energyMeterViewHtml() {")]
        self.assertNotIn("<small>${", header, "the meter name is on the faceplate only")
        drawing = self.card[self.card.index("_meterSvg(positions) {"):self.card.index("_meterHeaderHtml() {")]
        self.assertRegex(drawing, r'<text x="672" y="556"[^>]*>220 V</text><text x="845" y="556"[^>]*>5\(60\) A</text><text x="1048" y="556"[^>]*>50 Hz</text>')
        register = drawing[drawing.index('<g class="meter-register"'):drawing.index('kW·h</text>')]
        self.assertIn("scale(${METER_REGISTER_SCALE})", register, "the register window is enlarged as a whole, its design unchanged")
        self.assertIn('<g class="meter-drums">', register)
        leds = drawing[drawing.index('<g class="meter-leds"'):drawing.index("this._meterBarcode()")]
        for marker in ("translate(${METER_LED_SHIFT} 0)", 'data-role="meter-led"', "Земля", "Реверс", "6400 imp/kW·h"):
            with self.subTest(marker=marker):
                self.assertIn(marker, leds, "the LEDs move together with their labels")
        for marker in ("mtScrewHead", "mtWasher", "mtSlot", "mtRimLight", "mtRimDark"):
            with self.subTest(marker=marker):
                self.assertIn(marker, drawing)
        self.assertIn("cols(640, 1780, 100, 128, 10)", drawing, "the ribbed frame runs along the top and bottom too")
        case_rule = re.search(r"\.meter-case\{[^}]*\}", self.card).group(0)
        self.assertNotIn("filter", case_rule, "a filter over the animated drums and LED repaints the whole meter every frame")

    def test_meter_shows_dashes_without_pzem_and_keeps_the_register(self):
        import subprocess
        import textwrap
        script = textwrap.dedent("""
            const assert = require('node:assert/strict');
            const fs = require('node:fs');
            const vm = require('node:vm');
            let Card;
            class HTMLElement {}
            const context = { window: { customCards: [] }, customElements: { define: (name, value) => { if (name === 'grid-monitor-card') Card = value; } },
              HTMLElement, Date, Intl, console, setTimeout, clearTimeout };
            vm.runInNewContext(fs.readFileSync('grid-monitor-card.js', 'utf8'), context);
            const make = (states) => {
              const card = Object.create(Card.prototype);
              card._config = { prefix: 'grid_monitor', entities: {}, language: 'uk' };
              card._entityOverrides = {};
              card._hass = { language: 'uk', services: {}, states };
              return card;
            };
            const online = make({
              'binary_sensor.grid_monitor_pzem_online': { state: 'on', attributes: {} },
              'sensor.grid_monitor_voltage': { state: '229.4', attributes: { unit_of_measurement: 'V' } },
              'sensor.grid_monitor_current': { state: '3.2', attributes: { unit_of_measurement: 'A' } },
              'sensor.grid_monitor_power': { state: '712', attributes: { unit_of_measurement: 'W' } },
              'sensor.grid_monitor_meter_value': { state: '36180.4', attributes: {} },
              'sensor.grid_monitor_meter_calibration_status': { state: 'ok', attributes: {} },
            });
            assert.equal(online._meterTileText('voltage', 0), '229 В');
            assert.equal(online._meterTileText('current', 1), '3,2 А');
            assert.equal(online._meterTileText('power', 0), '712 Вт');
            assert.equal(online._meterValue().value, 36180.4);
            assert.equal(online._meterStale(), false);
            assert.equal(online._meterRollDuration(36180.4), 1200);
            // Another card on the same page while the ESP and PZEM are unreachable: the tiles show dashes, the drums keep the last reading.
            const offline = make({
              'binary_sensor.grid_monitor_pzem_online': { state: 'unavailable', attributes: {} },
              'sensor.grid_monitor_voltage': { state: 'unavailable', attributes: {} },
              'sensor.grid_monitor_current': { state: 'unavailable', attributes: {} },
              'sensor.grid_monitor_power': { state: 'unavailable', attributes: {} },
              'sensor.grid_monitor_meter_value': { state: 'unavailable', attributes: {} },
              'sensor.grid_monitor_meter_calibration_status': { state: 'unavailable', attributes: {} },
            });
            assert.equal(offline._meterTileText('voltage', 0), '—');
            assert.equal(offline._meterTileText('current', 1), '—');
            assert.equal(offline._meterTileText('power', 0), '—');
            assert.equal(offline._meterValue().value, 36180.4, 'the drums stay on the last reading');
            assert.equal(offline._meterStale(), true);
            assert.match(offline._meterNoteText(), /останній показ/);
            assert.ok(offline._energyMeterViewHtml().includes('meter-stale'));
        """)
        result = subprocess.run(["node", "-e", script], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr or result.stdout)

    def test_meter_reads_the_last_register_from_history_after_a_reload(self):
        import subprocess
        import textwrap
        script = textwrap.dedent("""
            const assert = require('node:assert/strict');
            const fs = require('node:fs');
            const vm = require('node:vm');
            let Card;
            class HTMLElement {}
            const context = { window: { customCards: [] }, customElements: { define: (name, value) => { if (name === 'grid-monitor-card') Card = value; } },
              HTMLElement, Date, Intl, console, setTimeout, clearTimeout };
            vm.runInNewContext(fs.readFileSync('grid-monitor-card.js', 'utf8'), context);
            const card = Object.create(Card.prototype);
            card._config = { prefix: 'reloaded_meter', entities: {}, language: 'uk' };
            card._entityOverrides = {};
            card.shadowRoot = { querySelector: () => null, querySelectorAll: () => [] };
            const unavailable = { state: 'unavailable', attributes: {} };
            card._hass = { language: 'uk', services: {}, states: {
              'binary_sensor.reloaded_meter_pzem_online': unavailable, 'sensor.reloaded_meter_voltage': unavailable,
              'sensor.reloaded_meter_current': unavailable, 'sensor.reloaded_meter_power': unavailable,
              'sensor.reloaded_meter_meter_value': unavailable, 'sensor.reloaded_meter_energy_total': unavailable,
            },
              callApi: async () => [
                [{ entity_id: 'sensor.reloaded_meter_voltage', state: '231.2', last_changed: '2026-12-17T18:00:00Z' }, { state: 'unavailable', last_changed: '2026-12-17T18:05:00Z' }],
                [{ entity_id: 'sensor.reloaded_meter_meter_value', state: '36181.7', last_changed: '2026-12-17T18:00:00Z' }],
              ],
              callWS: async (msg) => ({
                'sensor.reloaded_meter_current': [{ end: Date.parse('2026-12-17T17:00:00Z'), mean: 4.5 }],
                'sensor.reloaded_meter_power': [{ end: Date.parse('2026-12-17T17:00:00Z'), mean: 980 }, { end: Date.parse('2026-12-17T18:00:00Z'), mean: null }],
              }),
            };
            assert.equal(card._meterTileText('voltage', 0), '—');
            (async () => {
              await card._loadMeterLastFromHistory();
              assert.equal(card._meterTileText('voltage', 0), '—', 'old measurements are never shown as live');
              assert.equal(card._meterTileText('current', 1), '—');
              assert.equal(card._meterTileText('power', 0), '—');
              assert.equal(card._meterValue().value, 36181.7);
              assert.equal(card._meterValue().verified, true);
            })().catch((error) => { console.error(error); process.exit(1); });
        """)
        result = subprocess.run(["node", "-e", script], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr or result.stdout)

    def test_meter_labels_and_set_result(self):
        import subprocess
        import textwrap
        script = textwrap.dedent("""
            const assert = require('node:assert/strict');
            const fs = require('node:fs');
            const vm = require('node:vm');
            let Card;
            class HTMLElement {}
            const context = { window: { customCards: [] }, customElements: { define: (name, value) => { if (name === 'grid-monitor-card') Card = value; } },
              HTMLElement, Date, Intl, console, setTimeout, clearTimeout };
            vm.runInNewContext(fs.readFileSync('grid-monitor-card.js', 'utf8'), context);
            const card = Object.create(Card.prototype);
            card._config = { prefix: 'grid_monitor', entities: {}, language: 'uk' };
            card._entityOverrides = {};
            card._hass = { language: 'uk', services: { esphome: { grid_monitor_meter_set: {} } }, states: {
              'sensor.grid_monitor_meter_correction_percent': { state: '1.25' },
            } };
            const labels = card._meterLabels();
            assert.equal(labels.ownerLines, undefined, 'the owner plate is replaced by the repository QR code');
            assert.equal(labels.model, 'KDinya Lab');
            assert.equal(labels.year, '2026');
            assert.equal(labels.version, '', 'no HACS update entity, no version');
            card._hass.states['update.smart_grid_monitor_card'] = { state: 'off', attributes: { installed_version: '2026.11.3', release_url: 'https://github.com/kdinya/ha-Smart-Grid-Monitor/releases/tag/2026.11.3' } };
            card._hass.states['update.other_card'] = { state: 'off', attributes: { installed_version: '9.9.9', release_url: 'https://github.com/someone/other/releases/tag/9.9.9' } };
            assert.equal(card._meterLabels().version, '2026.11.3', 'the faceplate shows the installed repository version');
            assert.ok(card._meterServiceReady('meter_set'));
            assert.ok(!card._meterServiceReady('meter_calibrate'));
            assert.ok(card._meterResultText('set').includes('+1,25%'), card._meterResultText('set'));
            card._hass.states['sensor.grid_monitor_meter_correction_percent'].state = '0';
            assert.ok(card._meterResultText('set').includes('Поправки ще немає'));
        """)
        result = subprocess.run(["node", "-e", script], cwd=ROOT, text=True, capture_output=True, check=False)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_meter_actions_resolve_with_an_extra_entity_prefix(self):
        import subprocess
        import textwrap
        script = textwrap.dedent("""
            const assert = require('node:assert/strict');
            const fs = require('node:fs');
            const vm = require('node:vm');
            let Card;
            class HTMLElement {}
            const context = { window: { customCards: [] }, customElements: { define: (name, value) => { if (name === 'grid-monitor-card') Card = value; } },
              HTMLElement, Date, Intl, console, setTimeout, clearTimeout };
            vm.runInNewContext(fs.readFileSync('grid-monitor-card.js', 'utf8'), context);
            const card = Object.create(Card.prototype);
            card._config = { prefix: 'home_grid_monitor', entities: {}, language: 'uk' };
            card._entityOverrides = {};
            card._hass = { language: 'uk', services: { esphome: {
              grid_monitor_meter_calibrate: {}, grid_monitor_meter_set: {}, grid_monitor_meter_reset: {},
            } }, states: { 'sensor.home_grid_monitor_meter_calibration_status': { state: 'not_calibrated' } } };
            assert.equal(card._meterService('meter_calibrate').service, 'grid_monitor_meter_calibrate');
            assert.equal(card._meterService('meter_reset').service, 'grid_monitor_meter_reset');
            assert.ok(card._meterPackageReady());
            assert.ok(card._meterServiceReady('meter_set'));
            assert.ok(card._meterNoteText().includes('ще не звірено'), card._meterNoteText());
            card._hass.services.esphome = {};
            assert.ok(!card._meterPackageReady());
            card._hass.services.esphome = { grid_monitor_meter_calibrate: {} };
            card._hass.states = { 'sensor.grid_monitor_meter_calibration_status': { state: 'ok' }, 'sensor.grid_monitor_power': { state: '386' } };
            card._entityPlanCache = null;
            assert.equal(card._entity('meter_status'), 'sensor.grid_monitor_meter_calibration_status');
            assert.equal(card._entity('power'), 'sensor.grid_monitor_power');
            assert.ok(card._meterPackageReady());
        """)
        result = subprocess.run(["node", "-e", script], cwd=ROOT, text=True, capture_output=True, check=False)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_card_shows_firmware_rejections_and_waits_for_a_new_result(self):
        for marker in ("_waitForMeterResult", "'processing'", "meter_reject_lower", "meter_reject_ratio", "meter_reject_timeout"):
            with self.subTest(marker=marker):
                self.assertIn(marker, self.card)


class PhysicalMeterFirmwareTests(unittest.TestCase):
    def setUp(self):
        self.firmware = (ROOT / "esphome/grid-monitor.yaml").read_text(encoding="utf-8")
        self.config = yaml.load(self.firmware, Loader=ESPHomeSafeLoader)

    def test_calibration_actions_are_exposed_by_the_device(self):
        actions = {item["action"]: item for item in self.config["api"]["actions"]}
        self.assertEqual({"meter_calibrate", "meter_set", "meter_reset"}, set(actions))
        self.assertEqual({"reading": "string"}, actions["meter_calibrate"]["variables"])
        self.assertEqual({"reading": "string"}, actions["meter_set"]["variables"])
        self.assertIn("std::strtod", self.firmware)
        self.assertIn("MIN_WINDOW_KWH = 10.0", self.firmware)
        self.assertIn("ratio < 0.8 || ratio > 1.25", self.firmware)

    def test_meter_state_is_restored_double_precision(self):
        globals_by_id = {item["id"]: item for item in self.config["globals"]}
        for key in ("m_value", "m_ref_real", "m_last_real", "m_window", "m_factor"):
            with self.subTest(key=key):
                self.assertEqual("double", globals_by_id[key]["type"])
                self.assertTrue(globals_by_id[key]["restore_value"])

    def test_meter_advances_by_pzem_increments_not_the_raw_total(self):
        self.assertIn("id(m_value) += (double) d * id(m_factor);", self.firmware)
        self.assertIn("id(m_window) += (double) d;", self.firmware)

    def test_pzem_refresh_rate_probe_is_published_and_shown(self):
        sensors = {item.get("name"): item for item in self.config["sensor"]}
        for name, entity, key in (
            ("PZEM Responses Per Minute", "sensor.grid_monitor_pzem_responses_per_minute", "pzem_responses"),
            ("PZEM New Readings Per Minute", "sensor.grid_monitor_pzem_new_readings_per_minute", "pzem_readings"),
            ("PZEM Shortest Reading Interval", "sensor.grid_monitor_pzem_shortest_reading_interval", "pzem_min_interval"),
        ):
            with self.subTest(name=name):
                self.assertEqual(sensors[name]["entity_category"], "diagnostic")
                self.assertEqual(sensors[name]["update_interval"], "never")
                self.assertNotIn("state_class", sensors[name])
                dashboard = (ROOT / "home-assistant/lovelace/grid-monitor-dashboard.yaml").read_text(encoding="utf-8")
                self.assertIn(entity, dashboard)
                card = (ROOT / "grid-monitor-card.js").read_text(encoding="utf-8")
                self.assertIn(f"{key}: '{entity}'", card)
                self.assertIn(f"this._detail('{key}'", card)
        firmware = (ROOT / "esphome/grid-monitor.yaml").read_text(encoding="utf-8")
        self.assertIn("id(probe_responses_sensor).publish_state", firmware)
        self.assertIn("id(probe_changes) = 0;", firmware)

    def test_meter_entities_exist_and_are_on_the_native_dashboard(self):
        names = {item.get("name") for section in ("sensor", "text_sensor") for item in self.config[section]}
        for name in ("Meter Value", "Meter Correction Percent", "Meter Window", "Meter Calibration Status",
                     "Meter Calibration Result", "Meter Verified At"):
            with self.subTest(name=name):
                self.assertIn(name, names)
        dashboard = (ROOT / "home-assistant/lovelace/grid-monitor-dashboard.yaml").read_text(encoding="utf-8")
        self.assertIn("sensor.grid_monitor_meter_value", dashboard)

    def test_meter_set_keeps_the_correction_and_allows_fixing_a_typo(self):
        actions = {item["action"]: item for item in self.config["api"]["actions"]}
        lambdas = "\n".join(step["lambda"] for step in actions["meter_set"]["then"] if "lambda" in step)
        self.assertNotIn('"lower"', lambdas, "a plain reading change may go below the previous one")
        self.assertNotIn("id(m_factor) = std::round", lambdas, "a plain reading change never recalculates the factor")
        self.assertIn("if (!calibrated) id(m_factor) = 1.0;", lambdas)
        self.assertIn("id(m_ref_real) = value;", lambdas)
        self.assertIn("id(m_window) = 0.0;", lambdas)
        self.assertIn('result = calibrated ? "set" : "first";', lambdas)

    def test_package_no_longer_defines_meter_helpers(self):
        package = (ROOT / "home-assistant/packages/grid_monitor.yaml").read_text(encoding="utf-8")
        self.assertNotIn("meter", package)


if __name__ == "__main__":
    unittest.main()
