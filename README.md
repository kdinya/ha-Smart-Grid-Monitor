# Smart Grid Monitor

ESPHome firmware and Home Assistant interfaces for an ESP32-C3 + PZEM-004T v3.0 household grid monitor. The project reports live voltage, current, power, frequency, power factor, energy, cost, grid-quality events, PZEM communication outages, diagnostics, configuration controls and safe reset actions.

The repository now provides two supported interface paths. The recommended path is the HACS-installable `Smart Grid Monitor Card`, a responsive dark-neon frontend card. The dependency-free native Lovelace dashboard remains available as a fallback for installations where custom frontend resources are not desired.

The **Parameters** tab contains the power and voltage history charts. The **Energy** tab contains one bar chart with an **Energy / Cost** selector. It distributes increases from Home Assistant history of the cumulative counters into local-time hourly bars for periods under a day and for the Day view, and into one bar per local date for Week, Month and longer custom periods. It includes the final live increment, accounts for counter resets, and converts a Wh energy entity to the chart's kWh display unit. Energy and cost history is limited to data at or after the Statistics start; the Energy period selector remains independent of the Parameters chart.
Energy normalization accepts Wh, kWh and MWh. A missing or unsupported energy unit is reported explicitly instead of being silently treated as kWh.

The visual editor offers UAH/грн, EUR and USD display labels for cost figures. This is a label-only preference: it does not convert the stored UAH amounts, and tariff inputs remain in UAH/kWh.

## Preview

| Home (desktop) | Home (phone) |
| --- | --- |
| ![Home dashboard](docs/screenshots/home-desktop.jpg) | ![Home dashboard on a phone](docs/screenshots/home-mobile.jpg) |

| Parameters | Settings and diagnostics |
| --- | --- |
| ![Parameters tab](docs/screenshots/parameters-desktop.jpg) | ![Settings tab](docs/screenshots/settings-desktop.jpg) |

The previews are rendered from the card with sample data; they are not live Home Assistant captures.

## ESPHome setup and secret safety

1. Copy `esphome/secrets.example.yaml` to `esphome/secrets.yaml`.
2. Replace every `REPLACE_WITH_…` placeholder with your own values before compiling or flashing. Use different passwords for the fallback access point and OTA, each at least 16 characters; do not reuse the template or the Wi-Fi password.
3. Run `python3 esphome/check_secrets.py` from the repository root. The check reports missing or placeholder keys without printing any secret values.
4. Compile and flash with ESPHome after the check passes. The secret preflight uses PyYAML, which is included in an ESPHome Python environment; otherwise install the test dependency with `python3 -m pip install -r requirements-test.txt`.

Run the repository's fast local checks before opening a pull request:

```bash
python3 -m pip install -r requirements-test.txt
node --check grid-monitor-card.js
python3 -m unittest discover -s tests -v
```

After updating the firmware, the communication entities are `binary_sensor.grid_monitor_pzem_online`, `binary_sensor.grid_monitor_pzem_offline`, and `sensor.grid_monitor_power_source_status`. `binary_sensor.grid_monitor_on_inverter` is no longer provided because the project has no independent inverter/ATS input. Update any external automations that relied on the old inferred inverter entity.

## HACS installation

1. Open **HACS → Frontend → Custom repositories**.
2. Add `https://github.com/kdinya/ha-Smart-Grid-Monitor` and select **Dashboard / Lovelace**.
3. Install **Smart Grid Monitor Card**.
4. Refresh the Home Assistant browser or companion app. HACS normally registers the JavaScript resource automatically.
5. Add a manual card with the example below, or use the card picker.

```yaml
type: custom:grid-monitor-card
```

The card uses the default ESPHome prefix `grid_monitor`. If the device has another name, set `prefix` or provide explicit entity overrides:

```yaml
type: custom:grid-monitor-card
language: uk
name: Електрика будинку
prefix: grid_monitor
esp_power_mode: after_avr
```

`language` accepts `uk` or `en`. If omitted, the card follows the Home Assistant language when it can detect it. `currency` accepts `UAH`, `EUR` or `USD`, defaults to `UAH`, and changes the displayed label only; it does not convert values. `esp_power_mode` accepts `grid_shared`, `after_avr` or `independent` and defaults to `after_avr`. It describes how the ESP is powered; PZEM readings remain measurements of the mains in every mode, and the card does not infer the ESP supply from grid sensors. The card safely displays missing, unavailable and unknown entities instead of failing the whole dashboard. Loss of PZEM communication is reported as unavailable telemetry and an unknown power source; it is not treated as proof that the ESP is running from an inverter. The current firmware has no independent ATS/inverter confirmation input. Reset and restart actions ask for confirmation before calling the corresponding ESPHome button service.

### Power-saving mode

On low-end tablets the continuous glow animations and background blur can keep the CPU, GPU and battery busy. Set `performance: true` (or use the *Power-saving mode* switch in the visual editor) to turn off continuous animations, background blur and glow effects; the layout, colours and data are unchanged:

```yaml
type: custom:grid-monitor-card
performance: true
```

The option is off by default. Independently of it, the card follows the system `prefers-reduced-motion` setting. While the page is in the background or the card is out of view, the card pauses its history and statistics requests and resumes them when it becomes visible again. The *statistics start* min/max values are loaded in full once and then refreshed with only the new history.

Card display options such as the name, ESPHome prefix, language, ESP power arrangement and entity overrides belong to the Lovelace dashboard configuration, not to browser-local storage. Storage-mode dashboards keep that configuration in Home Assistant so the same dashboard uses it on each client; YAML-mode dashboards keep it in the dashboard YAML. ESPHome device settings such as voltage thresholds, tariff values and the two-zone switch are separate device entities and already use ESPHome restore settings, so they persist on the controller across restarts. The statistics-start selection is stored by Home Assistant in `input_text.grid_monitor_statistics_start` when the optional package is enabled; that helper ID remains the same even when the ESPHome prefix is customized. See the package instructions below.

## Manual card installation

Download `grid-monitor-card.js` into `<config>/www/`, add `/local/grid-monitor-card.js` as a **JavaScript module** under **Settings → Dashboards → Resources**, then refresh the browser. HACS is preferred because it manages the resource and updates.

## Native dashboard fallback

Copy [`home-assistant/lovelace/grid-monitor-dashboard.yaml`](home-assistant/lovelace/grid-monitor-dashboard.yaml) into a dashboard's raw configuration editor. It uses only built-in Home Assistant cards and has no HACS dependency. Installation details and the optional source-status, health and cross-device statistics helper package are in [`home-assistant/README.md`](home-assistant/README.md).

## Repository layout

```text
esphome/
  grid-monitor.yaml       # ESPHome firmware
  secrets.example.yaml    # safe secret names and placeholders
home-assistant/
  lovelace/                # native dependency-free dashboard
  packages/                # optional source/health sensors and statistics helper
grid-monitor-card.js       # HACS Lovelace card
docs/
  design-grid-monitor.md   # visual sketch and interaction decisions
AGENTS.md                  # repository contribution and AI rules
hacs.json                  # HACS frontend metadata
```

## Coverage

Both interfaces cover the firmware's live electrical values, energy and cost counters, tariff settings, voltage quality, daily minimum and maximum values, PZEM communication outage counts and durations, ESP diagnostics, configuration numbers, two-zone tariff switch, reset buttons (including the daily min/max reset) and restart button. The frontend reads entities exposed by ESPHome; it does not infer inverter operation from a PZEM timeout.

## Statistics start

In the card's **Settings** tab, the **Statistics** section lets you pick a date and time. After applying it, Energy and Cost charts exclude data before that moment; the Parameters chart gets a «From HH:MM» period, and minimum, maximum and peak values on the tiles and range cards are calculated from Home Assistant history since then. Clearing the field returns the charts to their regular ranges and the tiles to firmware daily values. With the optional package enabled, Home Assistant stores the ISO timestamp in `input_text.grid_monitor_statistics_start`, so it follows the dashboard across devices and browser sessions, including cards configured with a custom ESPHome prefix. Without the helper, the selection is session-only and is lost when the card reloads. The setting limits Energy data but does not change the Energy tab's selected hour/day/week/month/custom period.

To delete the card's Recorder history or long-term sensor statistics, use the matching confirmation button in **Settings → Actions**. These buttons use the same layout and styling as the other action buttons, and target only entities referenced by this card; they do not clear the entire Recorder database.

## Physical meter

The **Energy** tab always shows the meter as its own block, right after **Current load** and before the Energy / Cost chart. It shows a lit-up meter faceplate (НІК 2102-02 style): the drum register rolls like a mechanical one, the LED blinks at the real 6400 imp/kWh rate (the higher the load, the faster; capped at 8 blinks per second, and at one blink per 20 s for a tiny load), and voltage, current and the current power are shown below. The drawing follows a photo of the real NIK 2102-02: the ribbed case under a clear cover, the brushed faceplate with the owner sticker, the six black drums with the red tenths drum, the three Земля / Реверс / 6400 imp/kW·h LEDs, the brass screws with twisted-wire seals and the white ribbed terminal cover. When the ESP or the PZEM is unreachable, the drums and the three tiles keep the last valid values instead of dropping to zero, and the note says from what time they are; after a page reload during an outage these last values are read back from Home Assistant's history (raw history of the last two hours, then hourly long-term statistics of the last 30 days). The faceplate labels can be set in the visual editor (**Meter in the Energy section**) or with the card options `meter_model`, `meter_serial`, `meter_year` and `meter_owner`.

Press the gear on the meter to enter the real meter's reading. The ESP firmware, not the card or Home Assistant, stores and calculates the result, so no Home Assistant package or helper is needed: installing the firmware from `main` (ESPHome Builder → **Install**) and the card from HACS delivers everything. The card calls the ESPHome actions `esphome.grid_monitor_meter_calibrate` and `esphome.grid_monitor_meter_set` (field `reading`, sent as text so a ~36000 kWh reading keeps its decimals) and `esphome.grid_monitor_meter_reset`, and reads `sensor.grid_monitor_meter_value`, `sensor.grid_monitor_meter_calibration_status`, `sensor.grid_monitor_meter_correction_percent`, `sensor.grid_monitor_meter_window` and the diagnostic `sensor.grid_monitor_meter_calibration_result`, `sensor.grid_monitor_meter_verified_at`, `sensor.grid_monitor_meter_verified_difference`, `…_difference_percent` and `…_verified_window`. With a custom prefix the sensor IDs use that prefix; the actions keep the ESPHome node name, and the card finds them automatically even when the entity IDs carry an extra prefix (`sensor.home_grid_monitor_…` with `esphome.grid_monitor_meter_calibrate`). If such a prefix is later removed from the entity IDs, a leftover `prefix` in the dashboard falls back to the default `grid_monitor_…` entities. The raw PZEM sensors are never changed.

- The meter value is advanced by the PZEM energy increments × the correction factor, so resetting or replacing the PZEM, an ESP restart or a PZEM outage does not break it.
- The first reading sets the value and the reference point.
- Each later reading corrects the value immediately. The correction factor changes only when the PZEM has counted at least 10 kWh since the reference point; until then the energy keeps accumulating from the same reference point, so frequent verifications still end up updating the factor.
- A ratio outside 0.8–1.25 or a reading below the previous one is rejected and the card shows why, so a typo cannot ruin the factor.
- After the first reading the dialog asks what to do with a new one: **Refine the correction** (the steps above) or **Just change the reading** (`meter_set`). The plain change shows the typed number, may be lower than before to fix a typo, keeps the saved correction factor for every further PZEM increment and starts a new reference point for the next refinement. Firmware without `meter_set` gets only the refinement.
- The values are written to the ESP flash right after each verification.

Older card versions used meter helpers from the Home Assistant package. They are no longer used: the meter part was removed from `home-assistant/packages/grid_monitor.yaml`, and the reading needs to be entered once again after updating the firmware.

## PZEM refresh-rate probe

The firmware polls the PZEM four times per second (`update_interval: 250ms`, with the Modbus `turnaround_time` lowered from ESPHome's 600 ms default to 50 ms so the bus allows that rate) and, once a minute, publishes three diagnostic sensors: `sensor.grid_monitor_pzem_responses_per_minute` (answered polls), `sensor.grid_monitor_pzem_new_readings_per_minute` (answers in which voltage, current or power differ from the previous answer) and `sensor.grid_monitor_pzem_shortest_reading_interval` (shortest time between two new readings, in ms). About 240 responses with about 60 new readings mean the PZEM refreshes its measurements once per second, so faster polling cannot reveal shorter spikes; noticeably more new readings mean it refreshes faster. Values for Home Assistant still pass the same `delta` filters, so repeated identical answers are not recorded. With a perfectly steady load some refreshes look identical, so read the probe while a normal load is running.

## Firmware code in the card

At the bottom of the **Settings** tab, the **ESP firmware** section is collapsed by default. Opening it shows a warning, then downloads the current `esphome/grid-monitor.yaml` from the `main` branch on GitHub into a read-only field with **Select all**, **Copy** and **Refresh from GitHub** buttons, so you can paste it into ESPHome without opening GitHub. It needs internet access from the device that shows the card. The code may differ from the firmware currently running on your ESP.

## Electrical safety

The PZEM module is connected to mains-voltage wiring. Use an enclosed, strain-relieved installation, keep the low-voltage and mains sections isolated, and work only with the breaker disconnected. Have a qualified electrician verify the CT and mains wiring if anything is uncertain.

## Development workflow

Use focused feature branches and pull requests. Run `node --check grid-monitor-card.js`, validate `hacs.json`, run the ESPHome-secret-aware YAML checks when YAML changes, and run `git diff --check` before pushing. Never commit `esphome/secrets.yaml`, credentials or access tokens.

## License

See [LICENSE](LICENSE).
