/* Smart Grid Monitor Card — live Home Assistant dashboard, no external dependencies. */
(() => {
  window.customCards = window.customCards || [];
  if (!window.customCards.some((card) => card.type === 'grid-monitor-card')) {
    window.customCards.push({
      type: 'grid-monitor-card',
      name: 'Smart Grid Monitor Card',
      description: 'Live Ukrainian/English ESPHome energy dashboard',
      preview: true,
      documentationURL: 'https://github.com/kdinya/ha-Smart-Grid-Monitor',
    });
  }

  const ALIAS_SUFFIXES = {
    voltage: ['voltage', 'grid_voltage', 'pzem_voltage', 'pzem0_voltage'],
    current: ['current', 'grid_current', 'pzem_current', 'pzem0_current'],
    power: ['power', 'grid_power', 'pzem_power', 'pzem0_power'],
    frequency: ['frequency', 'grid_freq', 'grid_frequency', 'pzem_frequency'],
    power_factor: ['power_factor', 'grid_pf', 'pzem_power_factor'],
    energy_total: ['energy_total', 'grid_energy', 'energy', 'pzem_energy'],
    energy_today: ['energy_today', 'grid_energy_today'],
    energy_month: ['energy_month', 'grid_energy_month'],
    cost_today: ['cost_today'],
    cost_month: ['cost_month'],
    cost_total: ['cost_total'],
    tariff: ['current_tariff', 'cur_tariff', 'tariff'],
    cost_rate: ['cost_rate'],
    apparent_power: ['apparent_power'],
    reactive_power: ['reactive_power'],
    phase_angle: ['phase_angle'],
    voltage_deviation: ['voltage_deviation'],
    voltage_average: ['voltage_5min_average', 'voltage_average'],
    voltage_min: ['voltage_min_today', 'voltage_min', 'min_voltage'],
    voltage_max: ['voltage_max_today', 'voltage_max', 'max_voltage'],
    current_max: ['current_max_today', 'current_max', 'max_current'],
    power_peak: ['power_peak_today', 'power_peak', 'peak_power'],
    sag_count: ['sag_count'],
    swell_count: ['swell_count'],
    inverter_events: ['pzem_offline_events', 'inverter_events', 'outage_count'],
    inverter_current_duration: ['current_pzem_offline_duration', 'inverter_current_duration'],
    last_inverter_duration: ['last_pzem_offline_duration', 'last_inverter_duration', 'last_outage_s'],
    total_inverter_time: ['total_pzem_offline_time', 'total_inverter_time', 'outage_total_s'],
    wifi_signal: ['wifi_signal', 'wifi_rssi', 'rssi'],
    uptime: ['uptime', 'esp_uptime'],
    esp_temperature: ['esp_temperature', 'internal_temperature', 'temperature'],
    ip_address: ['ip_address', 'wifi_ip_address'],
    ssid: ['connected_ssid', 'wifi_ssid', 'ssid'],
    pzem_responses: ['pzem_responses_per_minute'],
    pzem_readings: ['pzem_new_readings_per_minute'],
    pzem_min_interval: ['pzem_shortest_reading_interval'],
    voltage_status: ['voltage_status'],
    source_status: ['power_source_status'],
    mains: ['pzem_online', 'mains_present', 'bin_mains_present', 'grid_present'],
    inverter: ['pzem_offline', 'on_inverter', 'bin_on_inverter', 'inverter_active'],
    esp_status: ['esp_status', 'status'],
    voltage_alarm: ['voltage_out_of_range', 'bin_v_out_of_range'],
    sag_threshold: ['sag_threshold', 'th_low', 'sag_limit'],
    swell_threshold: ['swell_threshold', 'th_high', 'swell_limit'],
    nominal_voltage: ['nominal_voltage', 'v_nominal'],
    tariff_day: ['tariff_day', 'th_tariff_day'],
    tariff_night: ['tariff_night', 'th_tariff_night'],
    two_zone: ['two_zone_tariff', 'sw_two_zone'],
    reset_energy: ['reset_pzem_energy', 'reset_energy'],
    reset_events: ['reset_event_counters', 'reset_events'],
    reset_cost: ['reset_cost_counters', 'reset_cost'],
    power_min: ['power_min_today', 'power_min'],
    current_min: ['current_min_today', 'current_min'],
    frequency_min: ['frequency_min_today', 'frequency_min'],
    frequency_max: ['frequency_max_today', 'frequency_max'],
    pf_min: ['power_factor_min_today', 'pf_min'],
    pf_max: ['power_factor_max_today', 'pf_max'],
    reset_stats: ['reset_daily_min_max_stats', 'reset_stats'],
    restart: ['restart'],
    stats_start: ['statistics_start'],
  };

  const DEFAULTS = {
    voltage: 'sensor.grid_monitor_voltage', current: 'sensor.grid_monitor_current',
    power: 'sensor.grid_monitor_power', frequency: 'sensor.grid_monitor_frequency',
    power_factor: 'sensor.grid_monitor_power_factor', voltage_status: 'sensor.grid_monitor_voltage_status',
    source_status: 'sensor.grid_monitor_power_source_status',
    mains: 'binary_sensor.grid_monitor_pzem_online', inverter: 'binary_sensor.grid_monitor_pzem_offline',
    esp_status: 'binary_sensor.grid_monitor_esp_status', voltage_alarm: 'binary_sensor.grid_monitor_voltage_out_of_range',
    energy_total: 'sensor.grid_monitor_energy_total', energy_today: 'sensor.grid_monitor_energy_today', energy_month: 'sensor.grid_monitor_energy_month',
    cost_today: 'sensor.grid_monitor_cost_today', cost_month: 'sensor.grid_monitor_cost_month', cost_total: 'sensor.grid_monitor_cost_total',
    tariff: 'sensor.grid_monitor_current_tariff', cost_rate: 'sensor.grid_monitor_cost_rate',
    apparent_power: 'sensor.grid_monitor_apparent_power', reactive_power: 'sensor.grid_monitor_reactive_power',
    phase_angle: 'sensor.grid_monitor_phase_angle', voltage_deviation: 'sensor.grid_monitor_voltage_deviation', voltage_average: 'sensor.grid_monitor_voltage_5min_average',
    voltage_min: 'sensor.grid_monitor_voltage_min_today', voltage_max: 'sensor.grid_monitor_voltage_max_today', current_max: 'sensor.grid_monitor_current_max_today', power_peak: 'sensor.grid_monitor_power_peak_today',
    sag_count: 'sensor.grid_monitor_sag_count', swell_count: 'sensor.grid_monitor_swell_count', inverter_events: 'sensor.grid_monitor_pzem_offline_events',
    inverter_current_duration: 'sensor.grid_monitor_current_pzem_offline_duration', last_inverter_duration: 'sensor.grid_monitor_last_pzem_offline_duration', total_inverter_time: 'sensor.grid_monitor_total_pzem_offline_time',
    wifi_signal: 'sensor.grid_monitor_wifi_signal', uptime: 'sensor.grid_monitor_uptime', esp_temperature: 'sensor.grid_monitor_esp_temperature', ip_address: 'sensor.grid_monitor_ip_address', ssid: 'sensor.grid_monitor_connected_ssid',
    pzem_responses: 'sensor.grid_monitor_pzem_responses_per_minute', pzem_readings: 'sensor.grid_monitor_pzem_new_readings_per_minute', pzem_min_interval: 'sensor.grid_monitor_pzem_shortest_reading_interval',
    sag_threshold: 'number.grid_monitor_sag_threshold', swell_threshold: 'number.grid_monitor_swell_threshold', nominal_voltage: 'number.grid_monitor_nominal_voltage', tariff_day: 'number.grid_monitor_tariff_day', tariff_night: 'number.grid_monitor_tariff_night', two_zone: 'switch.grid_monitor_two_zone_tariff',
    power_min: 'sensor.grid_monitor_power_min_today', current_min: 'sensor.grid_monitor_current_min_today',
    frequency_min: 'sensor.grid_monitor_frequency_min_today', frequency_max: 'sensor.grid_monitor_frequency_max_today',
    pf_min: 'sensor.grid_monitor_power_factor_min_today', pf_max: 'sensor.grid_monitor_power_factor_max_today',
    reset_stats: 'button.grid_monitor_reset_daily_min_max_stats',
    reset_energy: 'button.grid_monitor_reset_pzem_energy', reset_events: 'button.grid_monitor_reset_event_counters', reset_cost: 'button.grid_monitor_reset_cost_counters', restart: 'button.grid_monitor_restart',
    stats_start: 'input_text.grid_monitor_statistics_start',
    // Meter view: the firmware stores and calculates the verification; the card only calls its ESPHome actions.
    meter_reading: 'sensor.grid_monitor_meter_value', meter_status: 'sensor.grid_monitor_meter_calibration_status', meter_correction: 'sensor.grid_monitor_meter_correction_percent',
    meter_window: 'sensor.grid_monitor_meter_window', meter_result: 'sensor.grid_monitor_meter_calibration_result',
    meter_last_error: 'sensor.grid_monitor_meter_verified_difference', meter_last_error_percent: 'sensor.grid_monitor_meter_verified_difference_percent',
    meter_last_window: 'sensor.grid_monitor_meter_verified_window', meter_calibrated_at: 'sensor.grid_monitor_meter_verified_at',
    meter_calibrate: 'esphome.grid_monitor_meter_calibrate', meter_set: 'esphome.grid_monitor_meter_set', meter_reset: 'esphome.grid_monitor_meter_reset',
  };

  // Package helpers always use the grid_monitor slug, whatever ESPHome prefix the card is configured with.
  const PACKAGE_ENTITY_KEYS = new Set(['stats_start']);
  // Shortest PZEM energy between verifications that may change the correction; must match MIN_WINDOW_KWH in the firmware.
  const METER_MIN_WINDOW_KWH = 10;
  // Printed on the meter's faceplate; the LED flashes at this rate per kWh. The visible rate is limited so it stays readable.
  const METER_IMPULSES_PER_KWH = 6400;
  const METER_LED_MAX_HZ = 8;
  const METER_LED_MAX_PERIOD_S = 20;
  const METER_INTEGER_DRUMS = 6;
  // The drums roll between two readings for the time between them, within these limits.
  const METER_ROLL_MIN_MS = 1200;
  const METER_ROLL_MAX_MS = 12000;
  // Faceplate labels of the real meter; each can be overridden in the card options.
  const METER_DEFAULTS = { model: 'KDinya Lab', year: '2026' };
  const METER_REPOSITORY = 'kdinya/ha-Smart-Grid-Monitor';
  const METER_QR_URL = 'https://github.com/kdinya/ha-Smart-Grid-Monitor';
  // QR code of METER_QR_URL (33×33 modules, error correction M), one path unit per module.
  const METER_QR_SIZE = 33;
  const METER_QR_PATH = 'M0 0h7v1h-7zM8 0h1v1h-1zM12 0h2v1h-2zM16 0h1v1h-1zM18 0h1v1h-1zM23 0h1v1h-1zM26 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h2v1h-2zM12 1h3v1h-3zM16 1h1v1h-1zM18 1h3v1h-3zM22 1h1v1h-1zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM10 2h1v1h-1zM12 2h1v1h-1zM14 2h2v1h-2zM17 2h2v1h-2zM20 2h5v1h-5zM26 2h1v1h-1zM28 2h3v1h-3zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h1v1h-1zM12 3h1v1h-1zM16 3h2v1h-2zM23 3h2v1h-2zM26 3h1v1h-1zM28 3h3v1h-3zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h2v1h-2zM11 4h3v1h-3zM16 4h2v1h-2zM19 4h1v1h-1zM23 4h1v1h-1zM26 4h1v1h-1zM28 4h3v1h-3zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM14 5h2v1h-2zM18 5h1v1h-1zM20 5h2v1h-2zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h7v1h-7zM8 7h5v1h-5zM14 7h1v1h-1zM17 7h7v1h-7zM0 8h1v1h-1zM4 8h1v1h-1zM6 8h4v1h-4zM15 8h1v1h-1zM17 8h1v1h-1zM20 8h2v1h-2zM23 8h1v1h-1zM25 8h5v1h-5zM32 8h1v1h-1zM0 9h1v1h-1zM5 9h1v1h-1zM7 9h3v1h-3zM12 9h1v1h-1zM14 9h2v1h-2zM17 9h2v1h-2zM21 9h1v1h-1zM23 9h1v1h-1zM25 9h1v1h-1zM29 9h2v1h-2zM0 10h2v1h-2zM4 10h3v1h-3zM10 10h1v1h-1zM13 10h3v1h-3zM18 10h1v1h-1zM20 10h1v1h-1zM23 10h1v1h-1zM25 10h1v1h-1zM29 10h1v1h-1zM31 10h1v1h-1zM0 11h1v1h-1zM4 11h1v1h-1zM8 11h6v1h-6zM15 11h2v1h-2zM19 11h1v1h-1zM21 11h1v1h-1zM23 11h1v1h-1zM32 11h1v1h-1zM0 12h2v1h-2zM3 12h4v1h-4zM9 12h1v1h-1zM12 12h2v1h-2zM16 12h1v1h-1zM21 12h6v1h-6zM28 12h2v1h-2zM31 12h2v1h-2zM5 13h1v1h-1zM7 13h2v1h-2zM10 13h1v1h-1zM14 13h1v1h-1zM17 13h7v1h-7zM25 13h1v1h-1zM27 13h1v1h-1zM29 13h2v1h-2zM0 14h1v1h-1zM5 14h2v1h-2zM8 14h2v1h-2zM12 14h1v1h-1zM14 14h2v1h-2zM18 14h1v1h-1zM20 14h1v1h-1zM23 14h1v1h-1zM25 14h2v1h-2zM28 14h2v1h-2zM31 14h1v1h-1zM0 15h4v1h-4zM7 15h2v1h-2zM13 15h5v1h-5zM21 15h2v1h-2zM24 15h4v1h-4zM29 15h1v1h-1zM1 16h1v1h-1zM3 16h1v1h-1zM5 16h3v1h-3zM10 16h3v1h-3zM14 16h1v1h-1zM17 16h1v1h-1zM19 16h6v1h-6zM26 16h1v1h-1zM28 16h1v1h-1zM31 16h1v1h-1zM1 17h2v1h-2zM4 17h2v1h-2zM7 17h2v1h-2zM11 17h2v1h-2zM15 17h2v1h-2zM23 17h1v1h-1zM25 17h1v1h-1zM29 17h2v1h-2zM0 18h1v1h-1zM4 18h3v1h-3zM10 18h1v1h-1zM13 18h5v1h-5zM20 18h1v1h-1zM22 18h2v1h-2zM25 18h3v1h-3zM29 18h1v1h-1zM31 18h1v1h-1zM0 19h1v1h-1zM3 19h2v1h-2zM8 19h1v1h-1zM10 19h3v1h-3zM15 19h11v1h-11zM27 19h1v1h-1zM31 19h1v1h-1zM1 20h8v1h-8zM10 20h1v1h-1zM12 20h1v1h-1zM14 20h2v1h-2zM18 20h1v1h-1zM20 20h1v1h-1zM24 20h1v1h-1zM26 20h1v1h-1zM28 20h2v1h-2zM31 20h2v1h-2zM0 21h1v1h-1zM2 21h2v1h-2zM7 21h2v1h-2zM12 21h2v1h-2zM16 21h2v1h-2zM19 21h1v1h-1zM23 21h1v1h-1zM25 21h3v1h-3zM29 21h1v1h-1zM31 21h1v1h-1zM6 22h2v1h-2zM12 22h1v1h-1zM14 22h1v1h-1zM16 22h2v1h-2zM19 22h1v1h-1zM22 22h4v1h-4zM27 22h1v1h-1zM31 22h1v1h-1zM2 23h2v1h-2zM5 23h1v1h-1zM7 23h2v1h-2zM10 23h3v1h-3zM17 23h5v1h-5zM24 23h5v1h-5zM31 23h2v1h-2zM0 24h2v1h-2zM4 24h1v1h-1zM6 24h3v1h-3zM10 24h1v1h-1zM13 24h3v1h-3zM17 24h1v1h-1zM20 24h9v1h-9zM30 24h1v1h-1zM8 25h1v1h-1zM10 25h2v1h-2zM15 25h4v1h-4zM20 25h2v1h-2zM23 25h2v1h-2zM28 25h1v1h-1zM30 25h2v1h-2zM0 26h7v1h-7zM8 26h1v1h-1zM10 26h1v1h-1zM15 26h1v1h-1zM18 26h1v1h-1zM20 26h1v1h-1zM24 26h1v1h-1zM26 26h1v1h-1zM28 26h2v1h-2zM31 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM9 27h1v1h-1zM12 27h2v1h-2zM20 27h1v1h-1zM22 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM31 27h1v1h-1zM0 28h1v1h-1zM2 28h3v1h-3zM6 28h1v1h-1zM8 28h3v1h-3zM13 28h1v1h-1zM15 28h2v1h-2zM22 28h1v1h-1zM24 28h6v1h-6zM0 29h1v1h-1zM2 29h3v1h-3zM6 29h1v1h-1zM11 29h4v1h-4zM18 29h4v1h-4zM23 29h2v1h-2zM26 29h6v1h-6zM0 30h1v1h-1zM2 30h3v1h-3zM6 30h1v1h-1zM10 30h2v1h-2zM15 30h1v1h-1zM17 30h1v1h-1zM20 30h1v1h-1zM23 30h2v1h-2zM26 30h3v1h-3zM30 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM15 31h4v1h-4zM21 31h1v1h-1zM23 31h4v1h-4zM0 32h7v1h-7zM8 32h1v1h-1zM10 32h2v1h-2zM13 32h1v1h-1zM17 32h8v1h-8zM26 32h1v1h-1zM29 32h1v1h-1zM32 32h1v1h-1z';
  // The meter drawing uses the proportions of the real NIK 2102-02 (case, faceplate, seals and terminal cover),
  // in a 1570×1480 coordinate space; the drum window layout below is in the same units.
  const METER_VIEWBOX = '270 40 1880 1170';
  const METER_DRUM_CELL = 100;
  const METER_DRUM_Y = 342;
  const METER_DRUM_X0 = 688;
  const METER_DRUM_STEP = 76;
  const METER_DRUM_WIDTH = 64;
  const METER_RED_X = 1162;
  const METER_RED_WIDTH = 88;
  // The register window is drawn at its reference size and scaled up as a whole; the LEDs with their labels sit further right.
  const METER_REGISTER_SCALE = 1.16;
  const METER_LED_SHIFT = 50;
  // Last valid meter readings per ESPHome prefix, shared by every card on the page: a lost PZEM link shows them
  // instead of blanks or zeros. After a page reload they are read back from Home Assistant's history.
  const METER_LAST = new Map();

  const SETTING_ENTITY_KEYS = new Set(['sag_threshold', 'swell_threshold', 'nominal_voltage', 'tariff_day', 'tariff_night']);
  const TIMESTAMP_ENTITY_KEYS = new Set(['voltage', 'power', 'current', 'uptime']);
  // Firmware publishes Uptime every 10 s; three missed beats mark the ESP offline.
  const HEARTBEAT_TIMEOUT_MS = 30000;
  const HEARTBEAT_MAX_TIMEOUT_MS = 180000;
  // Visible chart ranges longer than this are drawn from long-term statistics; 5-minute rows are kept for about 10 days.
  const HISTORY_STATISTICS_MIN_SPAN_MS = 24 * 3600e3 + 60e3;
  const HISTORY_FIVE_MINUTE_RETENTION_MS = 9.5 * 24 * 3600e3;
  // A voltage sample older than this, followed by an unavailable state, belongs to a device that had already lost power.
  const VOLTAGE_STALE_MS = 30000;
  const MAX_PLAUSIBLE_POWER_W = 30000;
  const LIVE_MEASUREMENT_KEYS = new Set([
    'voltage', 'current', 'power', 'frequency', 'power_factor', 'apparent_power',
    'reactive_power', 'phase_angle', 'voltage_deviation', 'voltage_average', 'cost_rate',
  ]);
  const LIVE_DISPLAY_KEYS = new Set([...LIVE_MEASUREMENT_KEYS, 'voltage_status']);
  // Мін/макс за добу, які показуються дрібним шрифтом під значенням кожної плитки.
  const METRIC_RANGE = {
    power: { min: 'power_min', max: 'power_peak', minDigits: 1, maxDigits: 0 },
    current: { min: 'current_min', max: 'current_max', digits: 2 },
    frequency: { min: 'frequency_min', max: 'frequency_max', digits: 2 },
    power_factor: { min: 'pf_min', max: 'pf_max', digits: 2 },
  };
  const METRIC_INFO = {
    power: { label: 'power', description: 'info_power' },
    current: { label: 'current', description: 'info_current' },
    frequency: { label: 'frequency', description: 'info_frequency' },
    power_factor: { label: 'pf', description: 'info_power_factor' },
    apparent_power: { label: 'apparent', description: 'info_apparent_power' },
    reactive_power: { label: 'reactive', description: 'info_reactive_power' },
    phase_angle: { label: 'phase', description: 'info_phase_angle' },
  };

  // «Мін/макс за добу» з прошивки, які від вибраного моменту рахуються з історії Home Assistant.
  const STATS_OVERRIDES = {
    voltage_min: ['voltage', 'min'], voltage_max: ['voltage', 'max'],
    current_min: ['current', 'min'], current_max: ['current', 'max'],
    power_min: ['power', 'min'], power_peak: ['power', 'max'],
    frequency_min: ['frequency', 'min'], frequency_max: ['frequency', 'max'],
    pf_min: ['power_factor', 'min'], pf_max: ['power_factor', 'max'],
  };
  const STATS_METRICS = {
    voltage: { plausible: [50, 400] },
    current: { plausible: [0, 100], positiveMin: true },
    power: { plausible: [0, MAX_PLAUSIBLE_POWER_W], positiveMin: true },
    frequency: { plausible: [45, 65] },
    power_factor: { plausible: [0, 1], positiveMin: true },
  };
  const STATS_METRIC_KEYS = Object.keys(STATS_METRICS);

  const TEXT = {
    uk: {
      title: 'Мережева напруга', subtitle: 'PZEM-004T v3.0 · Grid Monitor', online: 'Онлайн', offline: 'Офлайн', updated: 'Оновлено',
      home: 'Головна', params_tab: 'Параметри', energy_tab: 'Енергія', settings_tab: 'Налаштування',
      network: 'PZEM онлайн', inverter: 'Джерело невідоме', no_power: 'PZEM не відповідає', detecting: 'Очікування PZEM', unknown: 'Невідомо', unavailable: 'Недоступно',
      healthy: 'PZEM онлайн; якість напруги в межах порогів', quality_unknown: 'Якість напруги невідома', alarm_banner: 'Напруга поза заданим діапазоном', offline_banner: 'ESP недоступна',
      pzem_online: 'Дані PZEM доступні', pzem_offline: 'PZEM офлайн', source_unconfirmed: 'Джерело живлення не підтверджене', source_unknown: 'Джерело живлення невідоме', pzem_source_offline: 'PZEM офлайн; джерело живлення невідоме', pzem_offline_banner: 'PZEM не відповідає; джерело живлення невідоме',
      voltage: 'Напруга мережі', sag_state: 'Просідання', swell_state: 'Перенапруга', current: 'Струм', power: 'Потужність', frequency: 'Частота', pf: 'Коеф. потужності', normal: 'Норма', alarm: 'Поза нормою',
      meter_heading: 'Лічильник електроенергії', meter_unit: 'кВт·год',
      meter_tile_voltage: 'Напруга', meter_tile_current: 'Струм', meter_tile_power: 'Потужність',
      meter_gear: 'Звірити з реальним лічильником', meter_updated: 'Оновлено', meter_live: 'Дані наживо', meter_esp_offline: 'ESP офлайн', meter_last_data: 'Останні дані', meter_status_hint: 'Чи надходять зараз вимірювання з PZEM через ESP. Без даних напруга, струм і потужність показані прочерками, а табло тримає останній показ.',
      meter_note_ok: 'Показ звірено {date}. Поправка до PZEM: {corr}.', meter_note_not_calibrated: 'Показ ще не звірено: на барабані показ PZEM. Натисніть шестерню й введіть показ реального лічильника.',
      meter_note_waiting: 'Очікуємо дані PZEM…', meter_note_stale: 'Немає даних з PZEM: на табло останній показ ({time}).',
      meter_note_package: 'Прошивка ESP ще без звірки лічильника: в ESPHome Builder натисніть Install для Grid Monitor. До того на барабані показ PZEM.',
      meter_dialog_title: 'Звірка з реальним лічильником', meter_dialog_hint: 'Введіть показ лічильника в кВт·год так, як на барабані, з десятими. Поправку розрахує й збереже ESP.',
      meter_dialog_window: 'Накопичено для поправки', meter_dialog_offline: 'ESP зараз недоступна: звірку можна зберегти, коли вона буде в мережі.',
      meter_reject_invalid: 'ESP не прийняла показ: це не число.', meter_reject_lower: 'Показ менший, ніж при попередній звірці. Якщо раніше ввели помилку, виберіть «Просто змінити показ»; якщо лічильник замінили, скиньте звірку.',
      meter_reject_ratio: 'Лічильник і PZEM розходяться більше ніж на 20–25%. Перевірте введений показ.', meter_reject_timeout: 'ESP не відповіла. Перевірте, що вона в мережі, і спробуйте ще раз.',
      meter_dialog_input: 'Показ реального лічильника, кВт·год', meter_dialog_estimate: 'Показ картки зараз', meter_dialog_correction: 'Поточна поправка', meter_dialog_last: 'Остання звірка',
      meter_dialog_last_diff: 'Різниця тоді', meter_dialog_never: 'ще не було', meter_dialog_diff: 'Різниця з показом картки',
      meter_dialog_save: 'Зберегти показ', meter_dialog_reset: 'Скинути звірку', meter_dialog_saving: 'Зберігаємо…', meter_dialog_close: 'Закрити',
      meter_reset_title: 'Скинути звірку?', meter_reset_message: 'Поправка повернеться до 1, а показ знову стане показом PZEM, доки ви не введете показ реального лічильника.',
      meter_invalid: 'Введіть число, наприклад 36180,2.', meter_error: 'Не вдалося надіслати показ',
      meter_result_first: 'Точку відліку збережено. Поправка з’явиться після наступної звірки, коли PZEM порахує щонайменше {min} кВт·год.',
      meter_result_updated: 'Готово. Різниця була {diff} кВт·год ({pct}). Нова поправка: {corr}.',
      meter_result_kept: 'Показ збережено, поправку не змінено: від точки відліку PZEM порахував {window} з {min} кВт·год, енергія накопичується далі. Різниця: {diff} кВт·год ({pct}).',
      meter_result_saved: 'Показ збережено.', meter_result_reset: 'Звірку скинуто. На барабані знову показ PZEM.',
      meter_mode_label: 'Що зробити з введеним показом?', meter_mode_correct: 'Уточнити поправку', meter_mode_correct_hint: 'Порівняти з тим, що порахував PZEM, і уточнити поправку. Далі всі заміри рахуються з новою поправкою.',
      meter_mode_set: 'Просто змінити показ', meter_mode_set_hint: 'Барабан покаже введене число, поправка {corr} не зміниться і далі множить кожен замір. Підходить, щоб виправити помилку.',
      meter_dialog_first_hint: 'Введіть показ лічильника один раз, з десятими, як на барабані. Далі ESP сама додає до нього кожен замір PZEM.',
      meter_result_set: 'Показ змінено. Поправка {corr} залишилась, і далі всі заміри рахуються з нею.', meter_result_set_plain: 'Показ змінено. Поправки ще немає: вона з’явиться після уточнення.',
      meter_note_set_missing: 'Щоб просто змінювати показ без поправки, оновіть прошивку ESP (ESPHome Builder → Install).',
      editor_meter: 'Лічильник у розділі «Енергія»', editor_meter_model: 'Модель', editor_meter_year: 'Рік випуску', editor_meter_hint: 'Лише написи на лицьовій панелі. Показ і поправка зберігаються в ESP.',
      chart_title: 'Детальний графік', energy_chart_title: 'Споживання електроенергії', cost_chart_title: 'Вартість електроенергії', energy_metric_group: 'Показати', energy_metric_energy: 'Енергія', energy_metric_cost: 'Вартість', energy_selected_interval: 'Вибраний інтервал', chart_period: 'Період графіків', since: 'Період', stats_title: 'Статистика', stats_start_label: 'Початок статистики',
      stats_hint: 'Оберіть дату й час: графіки та мінімум/максимум рахуватимуться від цього моменту. Без значення діють добові дані.', stats_shared_hint: 'Для синхронізації між пристроями потрібен helper input_text.grid_monitor_statistics_start.', stats_sync_saved: 'Збережено в Home Assistant; налаштування синхронізується між пристроями.', stats_sync_missing: 'Helper не знайдено: значення діє лише до перезавантаження. Створіть його кнопкою нижче або ввімкніть пакет.',
      stats_create_helper: 'Створити helper', stats_create_helper_confirm: 'Створити input_text.grid_monitor_statistics_start у Home Assistant? Потрібні права адміністратора. Після створення виберіть дату початку й натисніть «Застосувати».', stats_helper_created: 'Helper створено. Тепер виберіть дату початку статистики й натисніть «Застосувати», щоб зберегти її в Home Assistant.', stats_helper_error: 'Не вдалося створити helper. Переконайтеся, що ви ввійшли як адміністратор. Або створіть Text helper вручну в Settings → Devices & services → Helpers.',
      stats_active: 'Графіки та мін/макс рахуються від', stats_apply: 'Застосувати', stats_clear: 'Скинути', chart_date_error_earlier: 'Дата не може бути раніше виставленого початку статистики',
      history_cleanup_title: 'Історія та статистика Home Assistant', history_cleanup_hint: 'Перед видаленням створіть резервну копію. Кнопки нижче очищують лише сутності, пов’язані з цією карткою, а не всю базу Recorder.',
      history_purge_button: 'Видалити історію Recorder', history_stats_button: 'Видалити статистику HA', firmware_title: 'Прошивка ESP', firmware_show: 'Показати код прошивки', firmware_hide: 'Сховати код прошивки', firmware_warning_title: 'Код прошивки', firmware_warning: 'Буде завантажено актуальний код прошивки з GitHub (гілка main). Він може відрізнятися від прошивки, яка зараз працює на вашому ESP. Паролі та ключі в коді задані через !secret: впишіть свої значення у secrets.yaml, а не в сам код.', firmware_open: 'Показати', firmware_hint: 'Код тільки для читання. Виділіть його вручну або кнопкою, скопіюйте й вставте в ESPHome. Не змінюйте його тут.', firmware_select: 'Виділити все', firmware_copy: 'Копіювати', firmware_reload: 'Оновити з GitHub', firmware_loading: 'Завантаження з GitHub…', firmware_loaded: 'Завантажено з GitHub (main)', firmware_copied: 'Скопійовано в буфер обміну', firmware_copy_failed: 'Не вдалося скопіювати автоматично: код виділено, натисніть Ctrl+C', firmware_error: 'Не вдалося завантажити код з GitHub. Перевірте інтернет і натисніть «Оновити з GitHub».', firmware_label: 'Код прошивки ESPHome (тільки читання)', actions_show: 'Показати дії', actions_hide: 'Сховати дії', actions_open: 'Відкрити', actions_warning_title: 'Увага: небезпечні дії', actions_warning: 'У розділі «Дії» є скидання лічильників і подій, перезавантаження пристрою та видалення історії й статистики Home Assistant для сенсорів цієї картки. Видалені дані без резервної копії відновити неможливо, а скинуті лічильники починаються з нуля. Відкрити розділ?',
      history_purge_confirm: 'Буде видалено всю збережену історію станів Recorder для {count} сутностей цієї картки. Цю дію не можна скасувати без резервної копії. Продовжити?',
      history_stats_confirm: 'Буде видалено короткострокову й довготривалу статистику Home Assistant для {count} сенсорів цієї картки. Цю дію не можна скасувати без резервної копії. Продовжити?',
      history_purge_done: 'Запит на очищення історії Recorder для {count} сутностей виконано.', history_stats_done: 'Статистику Home Assistant для {count} сенсорів видалено.',
      history_delete_error: 'Не вдалося видалити дані. Переконайтеся, що ви ввійшли як адміністратор, Recorder доступний і резервну копію створено.', history_delete_empty: 'Не знайдено сутностей цієї картки, для яких можна видалити дані.',
      stats_error: 'Вкажіть коректні дату й час у минулому.', stats_note: 'Мін/макс від', power_range_period: 'Діапазон потужності за період', max_current_period: 'Максимальний струм за період', peak_power_period: 'Пікова потужність за період', stat_min: 'Мін.', stat_avg: 'Сер.', stat_max: 'Макс.', hour: 'Год', day: 'День', week: 'Тиждень', month: 'Місяць', loading: 'Завантаження історії…', no_history: 'Історія поки недоступна',
      chart_select_time: 'Повзунком вибирайте час на графіку', chart_zoom_selection: 'Перетягніть мітки на графіку', chart_zoom_apply: 'Застосувати', chart_zoom_start: 'Початок', chart_zoom_end: 'Кінець', chart_date_range: 'Вибрати період', chart_from: 'Від', chart_to: 'До', chart_apply: 'Показати', chart_calendar_previous: 'Попередній місяць', chart_calendar_next: 'Наступний місяць', chart_date_error: 'Перевірте дати: кінець має бути пізніше початку й не в майбутньому', chart_zoom_in: 'Збільшити масштаб', chart_zoom_out: 'Зменшити масштаб', chart_readings: 'Дані на вибраний час', chart_readings_loading: 'Завантаження вимірювань…', chart_readings_unavailable: 'Історія вимірювань недоступна', chart_range_title: 'Аналіз вибраного проміжку', chart_range_duration: 'Тривалість', chart_range_active_power: 'Активна потужність', chart_range_voltage: 'Напруга', chart_range_energy: 'Спожита енергія', chart_range_cost: 'Орієнтовна вартість', chart_range_current: 'Орієнтовний струм', chart_range_apparent_reactive: 'Повна / реактивна', chart_range_pf: 'Коефіцієнт потужності', chart_range_outages: 'Перебої в мережі', chart_range_no_outages: 'Без перебоїв (100% аптайм)', chart_range_outage_events: 'відключень', chart_range_outage_time: 'Час без напруги', chart_range_apply: 'Масштабувати графік', chart_range_reset: 'Скинути виділення', chart_range_deviation: 'від номіналу', firmware_download: 'Завантажити .yaml', firmware_downloaded: 'Файл grid-monitor.yaml завантажено', firmware_download_failed: 'Помилка завантаження файлу', chart_live: 'Зараз', active_power: 'Активна потужність',
      mains: 'Зв’язок з PZEM', has_voltage: 'Дані доступні', no_voltage: 'Дані недоступні', source: 'Живлення ESP', from_mains: 'Мережа (не підтверджено)', from_inverter: 'Джерело невідоме', pzem_link: 'Зв’язок з PZEM', active: 'Онлайн', inactive: 'Офлайн', today_consumption: 'Споживання сьогодні',
      esp_power_connection: 'Схема живлення ESP', esp_power_shared: 'Від мережі разом із модулем', esp_power_after_avr: 'Після АВР', esp_power_independent: 'Незалежне живлення', esp_power_avr_note: 'ESP може живитися від інвертора', pzem_grid_note: 'PZEM вимірює мережу в усіх режимах',
      params_title: 'Електричні параметри', range_title: 'Діапазон напруги на графіку', range_now: 'Зараз', energy_title: 'Енергія та вартість', settings_title: 'Налаштування та діагностика',
      apparent: 'Повна потужність', reactive: 'Реактивна потужність', phase: 'Кут фази', deviation: 'Відхилення напруги', average: 'Середня напруга за 5 хв', min_voltage: 'Мін. на графіку', max_voltage: 'Макс. на графіку', max_current: 'Максимальний струм сьогодні', peak_power: 'Пікова потужність сьогодні', voltage_state: 'Статус напруги',
      today: 'Сьогодні', energy_month: 'Споживання за місяць', energy_total: 'Загальна енергія PZEM', cost_today: 'Вартість сьогодні', cost_month: 'Вартість за місяць', cost_total: 'Загальна розрахована вартість', tariff: 'Поточний тариф', cost_rate: 'Вартість за годину', two_zone: 'Двозонний облік',
      estimated_cost: 'Орієнтовна вартість', current_load: 'Поточне навантаження', night: 'Ніч', device_name: 'Grid Monitor · ESP32-C3', device_description: 'Контролер ESPHome · PZEM-004T', diagnostics: 'Діагностика', pzem_responses: 'Відповідей PZEM за хвилину', pzem_readings: 'Нових показань PZEM за хвилину', pzem_min_interval: 'Найкоротший інтервал між показаннями PZEM',
      sag: 'Поріг просідання', swell: 'Поріг перенапруги', nominal: 'Номінальна напруга', tariff_day: 'Денний тариф', tariff_night: 'Нічний тариф', wifi: 'Сигнал Wi‑Fi', temperature: 'Температура ESP32', uptime: 'Час роботи ESP32', ip: 'IP-адреса', ssid: 'Wi‑Fi мережа',
      outage_scope_today: 'сьогодні', outage_scope_since: 'з', events: 'Переривання зв’язку з PZEM', inverter_events: 'Кількість переривань PZEM', current_duration: 'Час без PZEM', last_duration: 'Остання тривалість без PZEM', total_duration: 'Загальний час без PZEM', sag_events: 'Просідання напруги', swell_events: 'Перенапруги', save: 'Зберегти', on: 'Увімкнено', off: 'Вимкнено',
            editor_title: 'Налаштування Smart Grid Monitor',
      editor_device_select: 'Вибір пристрою ESP32 / Префікс',
      editor_device_hint: 'Показано лише пристрої ESPHome. За потреби введіть власний префікс нижче.',
      editor_entity_hint: 'Почніть вводити назву або виберіть сутність зі списку. Порожнє поле використовує стандартну сутність.',
      editor_prefix: 'Префікс сутностей ESP',
      editor_prefix_hint: 'Наприклад: grid_monitor (якщо сутності мають вигляд sensor.grid_monitor_voltage)',
      editor_autodetect: 'Автовиявлення',
      editor_autodetect_success: 'Знайдено найкращий збіг:',
      editor_language: 'Мова інтерфейсу',
      editor_lang_auto: 'Авто (налаштування Home Assistant)',
      editor_lang_uk: 'Українська',
      editor_lang_en: 'English',
      editor_currency: 'Валюта відображення (без перерахунку)',
      editor_currency_hint: 'Змінюється лише позначення. Числа не перераховуються; тарифні сутності в Home Assistant залишаються в UAH.',
      editor_currency_uah: 'UAH · грн',
      editor_currency_eur: 'EUR',
      editor_currency_usd: 'USD',
      editor_power_mode: 'Схема живлення ESP',
      editor_power_mode_hint: 'PZEM підключений до мережі в усіх режимах.',
      editor_power_grid_shared: 'Від мережі разом із модулем',
      editor_power_after_avr: 'Після АВР',
      editor_power_independent: 'Незалежне живлення',
      editor_performance: 'Режим економії',
      editor_performance_hint: 'Для слабких планшетів: вимикає постійні анімації, розмиття фону та ефекти світіння. Менше навантаження на процесор і батарею.',
      editor_entities_detected: 'сенсорів знайдено',
      editor_custom_entities: 'Точне налаштування окремих сенсорів',
      editor_custom_prefix: 'Вказати інший префікс вручну...',
      actions: 'Дії', reset_energy: 'Скинути енергію PZEM', reset_events: 'Скинути події', reset_cost: 'Скинути облік', reset_stats: 'Скинути мін/макс за день', power_range_title: 'Діапазон потужності сьогодні', restart: 'Перезапустити ESP', confirm: 'Виконати цю дію?', invalid_number: 'Введіть коректне число в допустимому діапазоні.',
      dialog_confirm_title: 'Підтвердьте дію', dialog_error_title: 'Перевірте значення', dialog_confirm: 'Виконати', dialog_cancel: 'Скасувати', dialog_close: 'Зрозуміло',
      energy_unit_unsupported: 'Одиниця енергії не підтримується. Графік підтримує Wh, kWh і MWh.',
      energy_max_hour: 'Макс. за годину', energy_max_day: 'Макс. за день',
      metric_info_button: 'Пояснення показника',
      info_power: 'Активна потужність, яку вимірює прилад. Вказує на потужність, що передається навантаженню; одиниця — ват (Вт).',
      info_current: 'Сила електричного струму у вимірюваній лінії. Одиниця — ампер (А).',
      info_frequency: 'Частота змінної напруги мережі. Вимірюється в герцах (Гц); номінальне значення для мережі України — 50 Гц.',
      info_power_factor: 'Коефіцієнт потужності — відношення активної потужності до повної. Це безрозмірний показник: значення, ближче до 1, означає ефективніше використання потужності мережі.',
      info_apparent_power: 'Повна потужність показує загальне електричне навантаження, обчислене за діючими значеннями напруги й струму. Одиниця — вольт-ампер (ВА).',
      info_reactive_power: 'Реактивна потужність описує обмін енергією між мережею та індуктивними або ємнісними навантаженнями. Вимірюється у варах (вар) і створює додаткове навантаження на мережу.',
      info_phase_angle: 'Кут зсуву фаз між напругою та струмом, у градусах (°). Він пов’язаний із коефіцієнтом потужності; сам по собі не є значенням потужності чи енергії.',
      scroll_to_top: 'На початок сторінки',
      support_badge: 'Тепла підтримка',
      support_title: 'Кава для автора? ☕',
      support_text: 'Якщо Smart Grid Monitor допомагає тобі тримати мережу під контролем — пригости автора кавою! Навіть маленька чашечка додає сил розвивати проєкт і робити його ще кориснішим 💛',
      support_dismiss: 'Може, потім',
      support_donate: 'Пригостити кавою',
      support_close: 'Закрити',
    },
    en: {
      title: 'Grid voltage', subtitle: 'PZEM-004T v3.0 · Grid Monitor', online: 'Online', offline: 'Offline', updated: 'Updated',
      home: 'Home', params_tab: 'Parameters', energy_tab: 'Energy', settings_tab: 'Settings',
      network: 'PZEM online', inverter: 'Source unknown', no_power: 'PZEM is not responding', detecting: 'Waiting for PZEM', unknown: 'Unknown', unavailable: 'Unavailable',
      healthy: 'PZEM online; voltage is within configured thresholds', quality_unknown: 'Voltage quality is unknown', alarm_banner: 'Voltage is outside the configured range', offline_banner: 'ESP is offline',
      pzem_online: 'PZEM data available', pzem_offline: 'PZEM offline', source_unconfirmed: 'Power source is not confirmed', source_unknown: 'Power source unknown', pzem_source_offline: 'PZEM offline; power source unknown', pzem_offline_banner: 'PZEM is not responding; power source is unknown',
      voltage: 'Grid voltage', sag_state: 'Sag', swell_state: 'Swell', current: 'Current', power: 'Power', frequency: 'Frequency', pf: 'Power factor', normal: 'Normal', alarm: 'Out of range',
      meter_heading: 'Electricity meter', meter_unit: 'kWh',
      meter_tile_voltage: 'Voltage', meter_tile_current: 'Current', meter_tile_power: 'Power',
      meter_gear: 'Verify against the real meter', meter_updated: 'Updated', meter_live: 'Live data', meter_esp_offline: 'ESP offline', meter_last_data: 'Last data', meter_status_hint: 'Whether PZEM measurements are arriving through the ESP right now. Without data voltage, current and power show dashes and the register keeps the last reading.',
      meter_note_ok: 'Reading verified {date}. Correction to PZEM: {corr}.', meter_note_not_calibrated: 'The reading is not verified yet: the drum shows the PZEM total. Press the gear and enter your real meter reading.',
      meter_note_waiting: 'Waiting for PZEM data…', meter_note_stale: 'No PZEM data: the register shows the last reading ({time}).',
      meter_note_package: 'The ESP firmware has no meter verification yet: press Install for Grid Monitor in ESPHome Builder. Until then the drum shows the PZEM total.',
      meter_dialog_title: 'Verify against the real meter', meter_dialog_hint: 'Enter the meter reading in kWh as shown on the drum, with tenths. The ESP calculates and stores the correction.',
      meter_dialog_window: 'Counted for the correction', meter_dialog_offline: 'The ESP is offline: the verification can be saved once it is back online.',
      meter_reject_invalid: 'The ESP rejected the reading: it is not a number.', meter_reject_lower: 'The reading is lower than at the previous verification. If an earlier reading was a typo, choose «Just change the reading»; if the meter was replaced, reset the verification.',
      meter_reject_ratio: 'The meter and PZEM differ by more than 20-25%. Check the typed reading.', meter_reject_timeout: 'The ESP did not answer. Make sure it is online and try again.',
      meter_dialog_input: 'Real meter reading, kWh', meter_dialog_estimate: 'Card reading now', meter_dialog_correction: 'Current correction', meter_dialog_last: 'Last verification',
      meter_dialog_last_diff: 'Difference then', meter_dialog_never: 'never', meter_dialog_diff: 'Difference from the card reading',
      meter_dialog_save: 'Save reading', meter_dialog_reset: 'Reset verification', meter_dialog_saving: 'Saving…', meter_dialog_close: 'Close',
      meter_reset_title: 'Reset the verification?', meter_reset_message: 'The correction returns to 1 and the reading shows the PZEM total again until you enter a real meter reading.',
      meter_invalid: 'Enter a number, for example 36180.2.', meter_error: 'Could not send the reading',
      meter_result_first: 'The reference point is saved. A correction appears after the next verification, once PZEM has counted at least {min} kWh.',
      meter_result_updated: 'Done. The difference was {diff} kWh ({pct}). New correction: {corr}.',
      meter_result_kept: 'Reading saved, correction unchanged: PZEM has counted {window} of {min} kWh since the reference point and keeps counting. Difference: {diff} kWh ({pct}).',
      meter_result_saved: 'Reading saved.', meter_result_reset: 'The verification was reset. The drum shows the PZEM total again.',
      meter_mode_label: 'What should happen with this reading?', meter_mode_correct: 'Refine the correction', meter_mode_correct_hint: 'Compare it with what PZEM counted and refine the correction. All further measurements use the new correction.',
      meter_mode_set: 'Just change the reading', meter_mode_set_hint: 'The drum shows the typed number; the correction {corr} stays and keeps scaling every measurement. Use it to fix a mistake.',
      meter_dialog_first_hint: 'Enter the meter reading once, with tenths, as shown on the drum. From then on the ESP adds every PZEM measurement to it.',
      meter_result_set: 'Reading changed. The correction {corr} stays and all further measurements use it.', meter_result_set_plain: 'Reading changed. There is no correction yet: it appears after a refinement.',
      meter_note_set_missing: 'To change the reading without a correction, update the ESP firmware (ESPHome Builder → Install).',
      editor_meter: 'Meter in the Energy section', editor_meter_model: 'Model', editor_meter_year: 'Year of manufacture', editor_meter_hint: 'Faceplate labels only. The reading and correction are stored on the ESP.',
      chart_title: 'Detailed chart', energy_chart_title: 'Electricity consumption', cost_chart_title: 'Electricity cost', energy_metric_group: 'Show', energy_metric_energy: 'Energy', energy_metric_cost: 'Cost', energy_selected_interval: 'Selected interval', chart_period: 'Chart period', since: 'Period', stats_title: 'Statistics', stats_start_label: 'Statistics start',
      stats_hint: 'Pick a date and time: charts and min/max will be calculated from that moment. Empty means daily values.', stats_shared_hint: 'To sync this setting across devices, the input_text.grid_monitor_statistics_start helper is required.', stats_sync_saved: 'Saved in Home Assistant; this setting syncs across devices.', stats_sync_missing: 'Helper not found: this setting lasts only until reload. Create it with the button below or enable the package.',
      stats_create_helper: 'Create helper', stats_create_helper_confirm: 'Create input_text.grid_monitor_statistics_start in Home Assistant? Administrator permissions are required. After creation, select the statistics start date and press Apply.', stats_helper_created: 'The helper was created. Select a statistics start date and press Apply to save it in Home Assistant.', stats_helper_error: 'Could not create the helper. Make sure you are signed in as a Home Assistant administrator, or create a Text helper manually under Settings → Devices & services → Helpers.',
      stats_active: 'Charts and min/max are calculated from', stats_apply: 'Apply', stats_clear: 'Reset', chart_date_error_earlier: 'Date cannot be earlier than the statistics start time',
      history_cleanup_title: 'Home Assistant history and statistics', history_cleanup_hint: 'Create a backup before deleting data. These buttons target only entities referenced by this card, not the entire Recorder database.',
      history_purge_button: 'Delete Recorder history', history_stats_button: 'Delete HA statistics', firmware_title: 'ESP firmware', firmware_show: 'Show firmware code', firmware_hide: 'Hide firmware code', firmware_warning_title: 'Firmware code', firmware_warning: 'The current firmware code is downloaded from GitHub (main branch). It may differ from the firmware currently running on your ESP. Passwords and keys in the code use !secret: put your values into secrets.yaml, not into the code.', firmware_open: 'Show', firmware_hint: 'Read-only code. Select it by hand or with the button, copy it and paste it into ESPHome. Do not edit it here.', firmware_select: 'Select all', firmware_copy: 'Copy', firmware_reload: 'Refresh from GitHub', firmware_loading: 'Loading from GitHub…', firmware_loaded: 'Loaded from GitHub (main)', firmware_copied: 'Copied to clipboard', firmware_copy_failed: 'Could not copy automatically: the code is selected, press Ctrl+C', firmware_error: 'Could not load the code from GitHub. Check your internet connection and press “Refresh from GitHub”.', firmware_label: 'ESPHome firmware code (read-only)', actions_show: 'Show actions', actions_hide: 'Hide actions', actions_open: 'Open', actions_warning_title: 'Warning: risky actions', actions_warning: 'The Actions section can reset counters and events, restart the device, and delete Home Assistant history and statistics for this card\'s sensors. Deleted data cannot be restored without a backup, and reset counters start from zero. Open the section?',
      history_purge_confirm: 'All saved Recorder state history for {count} entities used by this card will be deleted. This cannot be undone without a backup. Continue?',
      history_stats_confirm: 'Home Assistant short-term and long-term statistics for {count} sensors used by this card will be deleted. This cannot be undone without a backup. Continue?',
      history_purge_done: 'Recorder history cleanup was requested for {count} entities.', history_stats_done: 'Home Assistant statistics were deleted for {count} sensors.',
      history_delete_error: 'Could not delete the data. Make sure you are signed in as an administrator, Recorder is available, and a backup exists.', history_delete_empty: 'No entities used by this card were found to clean up.',
      stats_error: 'Enter a valid date and time in the past.', stats_note: 'Min/max since', power_range_period: 'Power range for the period', max_current_period: 'Peak current for the period', peak_power_period: 'Peak power for the period', stat_min: 'Min', stat_avg: 'Avg', stat_max: 'Max', hour: 'Hour', day: 'Day', week: 'Week', month: 'Month', loading: 'Loading history…', no_history: 'History is not available yet',
      chart_select_time: 'Select a time on the chart', chart_zoom_selection: 'Drag the handles on the chart', chart_zoom_apply: 'Apply', chart_zoom_start: 'Start', chart_zoom_end: 'End', chart_date_range: 'Select period', chart_from: 'From', chart_to: 'To', chart_apply: 'Show', chart_calendar_previous: 'Previous month', chart_calendar_next: 'Next month', chart_date_error: 'Check dates: the end must be after the start and not in the future', chart_zoom_in: 'Zoom in', chart_zoom_out: 'Zoom out', chart_readings: 'Readings at selected time', chart_readings_loading: 'Loading readings…', chart_readings_unavailable: 'Measurement history is unavailable', chart_range_title: 'Selected interval analysis', chart_range_duration: 'Duration', chart_range_active_power: 'Active power', chart_range_voltage: 'Voltage', chart_range_energy: 'Energy consumed', chart_range_cost: 'Estimated cost', chart_range_current: 'Estimated current', chart_range_apparent_reactive: 'Apparent / reactive', chart_range_pf: 'Power factor', chart_range_outages: 'Grid outages', chart_range_no_outages: 'No outages (100% uptime)', chart_range_outage_events: 'outages', chart_range_outage_time: 'Outage time', chart_range_apply: 'Zoom to selection', chart_range_reset: 'Clear selection', chart_range_deviation: 'from nominal', firmware_download: 'Download .yaml', firmware_downloaded: 'File grid-monitor.yaml downloaded', firmware_download_failed: 'Failed to download file', chart_live: 'Now', active_power: 'Active power',
      mains: 'PZEM connection', has_voltage: 'Data available', no_voltage: 'Data unavailable', source: 'ESP power source', from_mains: 'Mains (not confirmed)', from_inverter: 'Source unknown', pzem_link: 'PZEM connection', active: 'Online', inactive: 'Offline', today_consumption: 'Consumption today',
      esp_power_connection: 'ESP power arrangement', esp_power_shared: 'Mains shared with the module', esp_power_after_avr: 'After AVR', esp_power_independent: 'Independent power', esp_power_avr_note: 'ESP may be powered by the inverter', pzem_grid_note: 'PZEM measures mains in every mode',
      params_title: 'Electrical parameters', range_title: 'Voltage range on chart', range_now: 'Now', energy_title: 'Energy and cost', settings_title: 'Settings and diagnostics',
      apparent: 'Apparent power', reactive: 'Reactive power', phase: 'Phase angle', deviation: 'Voltage deviation', average: '5-minute average voltage', min_voltage: 'Chart minimum', max_voltage: 'Chart maximum', max_current: 'Maximum current today', peak_power: 'Peak power today', voltage_state: 'Voltage status',
      today: 'Today', energy_month: 'Consumption this month', energy_total: 'Total PZEM energy', cost_today: 'Cost today', cost_month: 'Cost this month', cost_total: 'Total calculated cost', tariff: 'Current tariff', cost_rate: 'Cost per hour', two_zone: 'Two-zone tariff',
      estimated_cost: 'Estimated cost', current_load: 'Current load', night: 'Night', device_name: 'Grid Monitor · ESP32-C3', device_description: 'ESPHome controller · PZEM-004T', diagnostics: 'Diagnostics', pzem_responses: 'PZEM responses per minute', pzem_readings: 'New PZEM readings per minute', pzem_min_interval: 'Shortest interval between PZEM readings',
      sag: 'Sag threshold', swell: 'Swell threshold', nominal: 'Nominal voltage', tariff_day: 'Day tariff', tariff_night: 'Night tariff', wifi: 'Wi-Fi signal', temperature: 'ESP32 temperature', uptime: 'ESP32 uptime', ip: 'IP address', ssid: 'Wi-Fi network',
      outage_scope_today: 'today', outage_scope_since: 'since', events: 'PZEM communication outages', inverter_events: 'PZEM outage count', current_duration: 'Current time without PZEM', last_duration: 'Last PZEM outage duration', total_duration: 'Total time without PZEM', sag_events: 'Voltage sags', swell_events: 'Voltage swells', save: 'Save', on: 'On', off: 'Off',
            editor_title: 'Smart Grid Monitor Settings',
      editor_device_select: 'ESP32 Device / Prefix Selection',
      editor_device_hint: 'Only ESPHome devices are listed. Enter a custom prefix below if needed.',
      editor_entity_hint: 'Start typing a name or choose an entity from the list. Leave blank to use the default entity.',
      editor_prefix: 'ESPHome Entity Prefix',
      editor_prefix_hint: 'E.g.: grid_monitor (if sensors are named like sensor.grid_monitor_voltage)',
      editor_autodetect: 'Auto-detect',
      editor_autodetect_success: 'Best match detected:',
      editor_language: 'Interface Language',
      editor_lang_auto: 'Auto (from Home Assistant)',
      editor_lang_uk: 'Ukrainian',
      editor_lang_en: 'English',
      editor_currency: 'Display currency (no conversion)',
      editor_currency_hint: 'Only the label changes; numbers are not converted. Home Assistant tariff entities remain in UAH.',
      editor_currency_uah: 'UAH · грн',
      editor_currency_eur: 'EUR',
      editor_currency_usd: 'USD',
      editor_power_mode: 'ESP power arrangement',
      editor_power_mode_hint: 'PZEM remains connected to the mains in every mode.',
      editor_power_grid_shared: 'Mains shared with the module',
      editor_power_after_avr: 'After AVR',
      editor_power_independent: 'Independent power',
      editor_performance: 'Power-saving mode',
      editor_performance_hint: 'For low-end tablets: turns off continuous animations, background blur and glow effects to reduce CPU and battery use.',
      editor_entities_detected: 'sensors detected',
      editor_custom_entities: 'Fine-tune Individual Entities',
      editor_custom_prefix: 'Enter custom prefix manually...',
      actions: 'Actions', reset_energy: 'Reset PZEM energy', reset_events: 'Reset events', reset_cost: 'Reset accounting', reset_stats: 'Reset daily min/max', power_range_title: 'Power range today', restart: 'Restart ESP', confirm: 'Run this action?', invalid_number: 'Enter a valid number within the allowed range.',
      dialog_confirm_title: 'Confirm action', dialog_error_title: 'Check the value', dialog_confirm: 'Continue', dialog_cancel: 'Cancel', dialog_close: 'Got it',
      energy_unit_unsupported: 'Energy unit is unsupported. The chart supports Wh, kWh, and MWh.',
      energy_max_hour: 'Max per hour', energy_max_day: 'Max per day',
      metric_info_button: 'Explain this metric',
      info_power: 'Active power measured by the meter. It indicates the power transferred to the load; measured in watts (W).',
      info_current: 'Electric current flowing through the measured line; measured in amperes (A).',
      info_frequency: 'Frequency of the AC mains voltage, measured in hertz (Hz). The nominal mains frequency in Ukraine is 50 Hz.',
      info_power_factor: 'Power factor is the ratio of active power to apparent power. It is dimensionless; a value closer to 1 means the mains capacity is being used more effectively.',
      info_apparent_power: 'Apparent power represents the total electrical load, calculated from the RMS voltage and current. Measured in volt-amperes (VA).',
      info_reactive_power: 'Reactive power describes energy exchanged between the mains and inductive or capacitive loads. Measured in vars (var), it still adds load to the electrical system.',
      info_phase_angle: 'The phase shift between voltage and current, measured in degrees (°). It is related to power factor; by itself it is not a power or energy value.',
      scroll_to_top: 'Back to top',
      support_badge: 'Warm support',
      support_title: 'Coffee for the author? ☕',
      support_text: 'If Smart Grid Monitor helps you keep your power grid under control — treat the author to coffee! Even a small cup gives energy to keep developing the project and making it even better 💛',
      support_dismiss: 'Maybe later',
      support_donate: 'Buy a coffee',
      support_close: 'Close',
    },
  };

  const RANGES = { hour: 1 };
  const CHART_METRICS = {
    power: { digits: 0, plausible: [0, MAX_PLAUSIBLE_POWER_W], unit: (lang) => (lang === 'uk' ? 'Вт' : 'W') },
    voltage: { digits: 1, plausible: [50, 400], unit: (lang) => (lang === 'uk' ? 'В' : 'V') },
    frequency: { digits: 2, plausible: [45, 65], unit: (lang) => (lang === 'uk' ? 'Гц' : 'Hz') },
    energy_total: { digits: 3, plausible: [0, 1e7], unit: () => 'kWh' },
    cost_total: { digits: 2, plausible: [0, 1e9], unit: (lang, currency = 'UAH') => (currency === 'UAH' && lang === 'uk' ? 'грн' : currency) },
  };
  const CHART_READINGS = [
    { key: 'current', label: 'current', digits: 2, plausible: [0, 100] },
    { key: 'power', label: 'active_power', digits: 1, plausible: [0, MAX_PLAUSIBLE_POWER_W] },
    { key: 'apparent_power', label: 'apparent', digits: 1, plausible: [0, MAX_PLAUSIBLE_POWER_W] },
    { key: 'phase_angle', label: 'phase', digits: 1, plausible: [0, 180] },
    { key: 'reactive_power', label: 'reactive', digits: 1, plausible: [0, MAX_PLAUSIBLE_POWER_W] },
    { key: 'power_factor', label: 'pf', digits: 2, plausible: [0, 1] },
  ];
  // One shared geometry keeps the arc, ticks, tower and marker concentric.
  const GAUGE = { cx: 250, cy: 205, r: 185, start: 150, span: 240, min: 150, max: 280 };
  const gaugePoint = (degrees, radius = GAUGE.r) => {
    const angle = degrees * Math.PI / 180;
    return [GAUGE.cx + radius * Math.cos(angle), GAUGE.cy + radius * Math.sin(angle)];
  };
  const gaugeArcPath = (radius = GAUGE.r) => {
    const [x1, y1] = gaugePoint(GAUGE.start, radius);
    const [x2, y2] = gaugePoint(GAUGE.start + GAUGE.span, radius);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${radius} ${radius} 0 1 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const gaugeProgress = (voltage) => (voltage === null ? 0 : Math.max(0, Math.min(100, ((voltage - GAUGE.min) / (GAUGE.max - GAUGE.min)) * 100)));
  const gaugeMarker = (progress) => gaugePoint(GAUGE.start + (progress / 100) * GAUGE.span);
  const HOUSE_IMAGE = 'data:image/webp;base64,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';
  const HOUSE_FX = '<svg class="house-fx" viewBox="0 0 1498 1014" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><filter id="hsBlur"><feGaussianBlur stdDeviation="5"/></filter><clipPath id="hsGlass"><path d="M574 411 L653 344 L653 467 L574 467 Z M663 344 L764 411 L764 467 L663 467 Z M578 552 L628 552 L628 718 L578 718 Z M640 552 L723 552 L723 718 L640 718 Z M735 552 L777 552 L777 718 L735 718 Z M789 552 L818 552 L818 718 L789 718 Z M1019 551 L1126 551 L1126 677 L1019 677 Z"/></clipPath><linearGradient id="hsGlassNight" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1a2c40"/><stop offset=".55" stop-color="#0a1626"/><stop offset="1" stop-color="#040910"/></linearGradient><linearGradient id="hsGlint" x1="0" y1="0" x2="1" y2="1"><stop offset=".15" stop-color="#9ccfff" stop-opacity=".0"/><stop offset=".32" stop-color="#9ccfff" stop-opacity=".2"/><stop offset=".5" stop-color="#9ccfff" stop-opacity=".0"/><stop offset=".72" stop-color="#9ccfff" stop-opacity=".1"/><stop offset=".9" stop-color="#9ccfff" stop-opacity=".0"/></linearGradient><radialGradient id="hsFade"><stop stop-color="#06111f" stop-opacity=".97"/><stop offset=".5" stop-color="#08172a" stop-opacity=".7"/><stop offset="1" stop-color="#08172a" stop-opacity="0"/></radialGradient><radialGradient id="hsSpill"><stop stop-color="#06111f" stop-opacity=".62"/><stop offset=".6" stop-color="#08172a" stop-opacity=".3"/><stop offset="1" stop-color="#08172a" stop-opacity="0"/></radialGradient></defs><g class="house-street-off"><ellipse cx="433" cy="354" rx="46" ry="50" fill="url(#hsFade)"/><ellipse cx="433" cy="354" rx="13" ry="13" fill="#263344"/><ellipse cx="529" cy="578" rx="38" ry="45" fill="url(#hsFade)"/><ellipse cx="850" cy="578" rx="38" ry="45" fill="url(#hsFade)"/><ellipse cx="1168" cy="585" rx="38" ry="45" fill="url(#hsFade)"/><ellipse cx="340" cy="755" rx="46" ry="58" fill="url(#hsFade)"/><ellipse cx="438" cy="782" rx="54" ry="64" fill="url(#hsFade)"/><ellipse cx="692" cy="780" rx="54" ry="64" fill="url(#hsFade)"/><ellipse cx="978" cy="796" rx="56" ry="67" fill="url(#hsFade)"/></g><g class="house-room-off"><ellipse cx="700" cy="640" rx="190" ry="140" fill="url(#hsSpill)"/><ellipse cx="1072" cy="614" rx="100" ry="85" fill="url(#hsSpill)"/><ellipse cx="710" cy="415" rx="120" ry="80" fill="url(#hsSpill)"/><ellipse cx="760" cy="760" rx="170" ry="40" fill="url(#hsSpill)"/></g><g clip-path="url(#hsGlass)" class="house-glass-off"><rect x="550" y="320" width="600" height="420" fill="url(#hsGlassNight)"/><rect x="550" y="320" width="600" height="420" fill="url(#hsGlint)"/></g><path class="house-smoke" d="M866 211 C830 176 900 153 868 119 C847 96 875 73 888 43"/><path class="house-smoke two" d="M891 210 C925 176 878 153 908 120 C927 98 909 79 902 62"/><g class="house-canopy" fill="#a5f58b" opacity=".42"><ellipse cx="260" cy="485" rx="28" ry="10"/><ellipse cx="344" cy="510" rx="23" ry="8"/><ellipse cx="210" cy="570" rx="20" ry="8"/></g><g class="house-canopy right" fill="#a5f58b" opacity=".42"><ellipse cx="1254" cy="530" rx="25" ry="9"/><ellipse cx="1290" cy="600" rx="19" ry="7"/></g></svg>';
  const ICONS = {
    drop: '<path d="M24 4C17 14 10 21 10 29a14 14 0 0 0 28 0c0-8-7-15-14-25z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/><path d="M26.5 17 19 30h5.5l-2 9 8.5-13H25z" fill="currentColor"/>',
    bolt: '<path d="M28 3 10 26h12l-2 19 19-26H26z" fill="currentColor"/>',
    current: '<path d="M4 25h10l6-17 9 33 6-18h9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    frequency: '<path d="M5 27c5-18 13-18 19 0s14 18 19 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    pf: '<path d="M7 34a17 17 0 1 1 34 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="m24 31 9-10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="31" r="3" fill="currentColor"/>',
    home: '<path d="m5 22 19-16 19 16v20H29V29H19v13H5z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
    source: '<path d="M24 4v15m0 0c-7 0-12 5-12 12v3h24v-3c0-7-5-12-12-12ZM16 39h16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    shield: '<path d="M24 4 41 11v12c0 11-7 18-17 22C14 41 7 34 7 23V11z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="m16 24 6 6 12-13" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    energy: '<path d="M24 3 8 25h12l-2 20 22-28H27z" fill="currentColor"/>',
    chart: '<path d="M7 40V25h8v15zm13 0V9h8v31zm13 0V18h8v22z" fill="currentColor"/>',
    params: '<path d="M7 11h34M7 24h34M7 37h34" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="11" r="5" fill="#14243a" stroke="currentColor" stroke-width="3"/><circle cx="31" cy="24" r="5" fill="#14243a" stroke="currentColor" stroke-width="3"/><circle cx="15" cy="37" r="5" fill="#14243a" stroke="currentColor" stroke-width="3"/>',
    settings: '<path d="M21.2 8.2 L20.4 3.3 L27.6 3.3 L26.8 8.2 L33.2 10.9 L36 6.8 L41.2 12 L37.1 14.8 L39.8 21.2 L44.7 20.4 L44.7 27.6 L39.8 26.8 L37.1 33.2 L41.2 36 L36 41.2 L33.2 37.1 L26.8 39.8 L27.6 44.7 L20.4 44.7 L21.2 39.8 L14.8 37.1 L12 41.2 L6.8 36 L10.9 33.2 L8.2 26.8 L3.3 27.6 L3.3 20.4 L8.2 21.2 L10.9 14.8 L6.8 12 L12 6.8 L14.8 10.9Z M24 17a7 7 0 1 0 0 14 7 7 0 1 0 0-14Z" fill="currentColor" fill-rule="evenodd"/>',
    wifi: '<path d="M5 17a29 29 0 0 1 38 0M11 24a20 20 0 0 1 26 0m-20 7a10 10 0 0 1 14 0m-7 8h.1" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    coin: '<path d="M24 5c-10 0-17 3-17 7s7 7 17 7 17-3 17-7-7-7-17-7Zm-17 7v8c0 4 7 7 17 7s17-3 17-7v-8m-34 8v8c0 4 7 7 17 7s17-3 17-7v-8m-34 8v8c0 4 7 7 17 7s17-3 17-7v-8" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
    check: '<path d="m11 25 9 9 18-20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    gear: '<path d="M24 7v5m0 24v5M7 24h5m24 0h5M12 12l4 4m16 16 4 4m0-24-4 4m-16 16-4 4" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="12" fill="none" stroke="currentColor" stroke-width="4"/>',
    plug: '<path d="M17 7v12m14-12v12M12 19h24v3a12 12 0 0 1-12 12v8m0-8a12 12 0 0 1-12-12z" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    arrow_up: '<path d="M24 7 9 22l3.2 3.2L21.7 16v25h4.6V16l9.5 9.2L39 22z" fill="currentColor"/>',
    arrow_down: '<path d="M24 41 9 26l3.2-3.2L21.7 32V7h4.6v25l9.5-9.2L39 26z" fill="currentColor"/>',
    angle: '<path d="M8 38h32M8 38 30 12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M21 38a13 13 0 0 1-3-9" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
    deviation: '<path d="M24 6v18M15 15h18M14 36h20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    average: '<path d="M5 24h38" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 5"/><path d="M5 30c5-18 9-18 14 0s9 18 14 0l5-8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    peak: '<path d="M4 40 15 21l8 9 10-22 11 32" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    clock: '<circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="4"/><path d="M24 14v10l7 5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    alert: '<path d="M24 6 4 40h40z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M24 19v10M24 35h.1" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    sag: '<path d="M5 12l14 14 8-8 14 14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M31 34h10V24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    swell: '<path d="M5 36l14-14 8 8 14-14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M31 14h10v10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    calendar: '<rect x="6" y="9" width="36" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><path d="M6 20h36M15 5v8M33 5v8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    sum: '<path d="M37 9H12l13 15-13 15h25" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    tag: '<path d="M6 8h18l18 18-16 16L8 26z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><circle cx="16" cy="17" r="2.6" fill="currentColor"/>',
    gauge: '<path d="M6 36a18 18 0 1 1 36 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M24 36l9-12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  };

  const DETAIL_ICON_SHIFT = { frequency: [0, -3], deviation: [0, 3], average: [0, -6], gauge: [0, -3], sag: [1, 1], swell: [1, -1], alert: [0, 1], calendar: [0, 1], angle: [0, -1], tag: [0, -1] };

  class GridMonitorCardEditor extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._config = {};
      this._hass = null;
      this._hasRendered = false;
      this._renderedLanguage = null;
    }

    setConfig(config) {
      const previousLanguage = this._renderedLanguage;
      this._config = { ...config };
      if (!this._hasRendered || previousLanguage !== this._lang()) {
        this._render();
        return;
      }
      this._syncConfigToDom();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._hasRendered || this._renderedLanguage !== this._lang()) {
        this._render();
        return;
      }
      this._refreshPickers();
      this._updateCandidateStatus();
    }

    _lang() {
      const forced = this._config?.language;
      if (forced === 'uk' || forced === 'en') return forced;
      const locale = this._hass?.locale?.language || this._hass?.language || 'uk';
      return String(locale).toLowerCase().startsWith('uk') ? 'uk' : 'en';
    }

    _t(key) {
      return TEXT[this._lang()]?.[key] || TEXT.en?.[key] || key;
    }

    _hasActivePicker() {
      const active = this.shadowRoot?.activeElement;
      return Boolean(active && (active.tagName === 'SELECT' || active.matches?.('input[list]')));
    }

    _syncConfigToDom() {
      if (!this.shadowRoot) return;
      const active = this.shadowRoot.activeElement;
      const setValue = (selector, value) => {
        const element = this.shadowRoot.querySelector(selector);
        if (element && element !== active) element.value = value;
      };
      setValue('#inp_name', this._config.name || '');
      setValue('#inp_prefix', this._config.prefix || 'grid_monitor');
      setValue('#sel_device', this._config.prefix || 'grid_monitor');
      setValue('#sel_lang', this._config.language || '');
      setValue('#sel_currency', ['UAH', 'EUR', 'USD'].includes(this._config.currency) ? this._config.currency : 'UAH');
      setValue('#sel_power_mode', this._config.esp_power_mode || 'after_avr');
      const performance = this.shadowRoot.querySelector('#chk_performance');
      if (performance && performance !== active) performance.checked = this._config.performance === true;
      this.shadowRoot.querySelectorAll('input[data-entity-key]').forEach((input) => {
        const key = input.getAttribute('data-entity-key');
        if (input !== active) input.value = this._config.entities?.[key] || '';
      });
      if (!this._hasActivePicker()) this._refreshPickers();
      this._updateCandidateStatus();
    }

    _refreshPickers() {
      if (!this.shadowRoot || this._hasActivePicker()) return;
      const currentPrefix = this._config.prefix || 'grid_monitor';
      const candidates = this._getCandidates();
      const device = this.shadowRoot.getElementById('sel_device');
      if (device) {
        const html = candidates.map((candidate) => {
          const star = candidate.count >= 4 ? ' ★' : '';
          return `<option value="${this._escape(candidate.prefix)}">${this._escape(candidate.prefix)} (${candidate.count} ${this._t('editor_entities_detected')})${star}</option>`;
        }).join('');
        const options = `${html}<option value="__custom__">${this._escape(this._t('editor_custom_prefix'))}</option>`;
        if (device.innerHTML !== options) device.innerHTML = options;
        device.value = candidates.some((candidate) => candidate.prefix === currentPrefix) ? currentPrefix : '__custom__';
      }
      for (const key of ['voltage', 'current', 'power', 'frequency', 'power_factor', 'energy_today', 'cost_today', 'mains', 'inverter']) {
        const datalist = this.shadowRoot.getElementById(`entity_options_${key}`);
        if (datalist) {
          const options = this._getEntityDatalistOptions(key);
          if (datalist.innerHTML !== options) datalist.innerHTML = options;
        }
      }
      const prefix = this.shadowRoot.getElementById('inp_prefix');
      if (prefix && prefix !== this.shadowRoot.activeElement) prefix.value = currentPrefix;
    }

    _updateCandidateStatus() {
      const status = this.shadowRoot?.querySelector('[data-role="candidate-status"]');
      if (!status) return;
      const prefix = this._config.prefix || 'grid_monitor';
      const candidate = this._getCandidates().find((item) => item.prefix === prefix);
      const count = candidate?.count || 0;
      const total = Object.keys(DEFAULTS).length;
      const dot = status.querySelector('.status-dot');
      const label = status.querySelector('[data-role="candidate-count"]');
      const color = count > 0 ? '#35ed91' : '#ffb51b';
      if (dot) {
        dot.style.background = color;
        dot.style.boxShadow = `0 0 8px ${color}`;
      }
      if (label) label.textContent = `${count} / ${total} ${this._t('editor_entities_detected')} (${prefix})`;
    }

    _getEspHomeEntityIds() {
      const states = this._hass?.states;
      const entities = this._hass?.entities;
      if (!states || !entities || typeof entities !== 'object') return [];

      return Object.keys(entities).filter((entityId) =>
        Boolean(states[entityId]) && String(entities[entityId]?.platform || '').toLowerCase() === 'esphome'
      );
    }

    _getCandidates() {
      if (!this._hass?.states) return [];
      const espHomeEntityIds = this._getEspHomeEntityIds();
      const espHomeEntitySet = new Set(espHomeEntityIds);
      const prefixSet = new Set();

      const suffixes = [
        '_voltage', '_current', '_power', '_frequency', '_power_factor',
        '_energy_total', '_pzem_online', '_pzem_offline', '_power_source_status', '_mains_present', '_on_inverter', '_esp_status',
        '_voltage_out_of_range', '_pzem_offline_events', '_sag_threshold', '_tariff_day'
      ];

      espHomeEntityIds.forEach((id) => {
        const name = id.split('.')[1] || '';
        suffixes.forEach((suffix) => {
          if (name.endsWith(suffix)) {
            const prefix = name.slice(0, -suffix.length);
            if (prefix) prefixSet.add(prefix);
          }
        });
      });

      // Keep the configured/default prefix visible, but only count entities registered by ESPHome.
      prefixSet.add(this._config.prefix || 'grid_monitor');

      const candidates = [];
      const totalKeys = Object.keys(DEFAULTS).length;

      prefixSet.forEach((prefix) => {
        let matchCount = 0;
        let hasCore = false;

        for (const [key, defId] of Object.entries(DEFAULTS)) {
          const domain = defId.split('.')[0];
          const suffix = defId.split('.').slice(1).join('.').replace(/^grid_monitor_/, '');
          const candidate = `${domain}.${prefix}_${suffix}`;
          const hasCandidate = espHomeEntitySet.has(candidate);
          const hasAlias = !hasCandidate && (ALIAS_SUFFIXES[key] || []).some((alias) =>
            espHomeEntitySet.has(`${domain}.${prefix}_${alias}`)
          );

          if (hasCandidate || hasAlias) {
            matchCount++;
            if (key === 'voltage' || key === 'power' || key === 'current') hasCore = true;
          }
        }

        let weight = matchCount;
        if (prefix === 'grid_monitor') weight += 6;
        if (prefix.toLowerCase().includes('grid')) weight += 5;
        if (prefix.toLowerCase().includes('pzem')) weight += 5;
        if (prefix.toLowerCase().includes('monitor')) weight += 3;
        if (hasCore) weight += 6;

        candidates.push({ prefix, count: matchCount, total: totalKeys, weight });
      });

      candidates.sort((a, b) => b.weight - a.weight || b.count - a.count);
      return candidates;
    }

    _getEntityDatalistOptions(key) {
      const states = this._hass?.states || {};
      const domain = DEFAULTS[key]?.split('.')[0];
      if (!domain) return '';

      const available = Object.keys(states)
        .filter((entityId) => entityId.startsWith(`${domain}.`))
        .map((entityId) => {
          const registryName = this._hass?.entities?.[entityId]?.name;
          const friendlyName = states[entityId]?.attributes?.friendly_name;
          return { entityId, label: friendlyName || registryName || entityId };
        })
        .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }));

      const configured = this._config.entities?.[key];
      if (configured && !available.some((item) => item.entityId === configured)) {
        available.unshift({ entityId: configured, label: `${configured} (${this._t('unavailable')})` });
      }

      return available.map(({ entityId, label }) =>
        `<option value="${this._escape(entityId)}" label="${this._escape(label)}"></option>`
      ).join('');
    }

    _autoDetect() {
      const best = this._getCandidates().find((candidate) => candidate.count > 0);
      if (best) {
        this._config.prefix = best.prefix;
        const prefixInput = this.shadowRoot.getElementById('inp_prefix');
        if (prefixInput) prefixInput.value = best.prefix;
        this._fireChanged();
        this._refreshPickers();
        this._updateCandidateStatus();
      }
    }

    _fireChanged() {
      this.dispatchEvent(new CustomEvent('config-changed', {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      }));
    }

    _render() {
      if (!this.shadowRoot) return;
      const candidates = this._getCandidates();
      const currentPrefix = this._config.prefix || 'grid_monitor';
      const activeCandidate = candidates.find((c) => c.prefix === currentPrefix) || { prefix: currentPrefix, count: 0, total: Object.keys(DEFAULTS).length };
      const lang = this._config.language || '';
      const currency = ['UAH', 'EUR', 'USD'].includes(this._config.currency) ? this._config.currency : 'UAH';
      const name = this._config.name || '';
      const powerMode = this._config.esp_power_mode || 'after_avr';

      const deviceOptions = candidates.map((c) => {
        const isSel = c.prefix === currentPrefix;
        const star = c.count >= 4 ? ' ★' : '';
        return `<option value="${c.prefix}" ${isSel ? 'selected' : ''}>${c.prefix} (${c.count} ${this._t('editor_entities_detected')})${star}</option>`;
      }).join('');

      this.shadowRoot.innerHTML = `
        <style>
          :host {
            display: block;
            color-scheme: dark;
            font-family: var(--primary-font-family, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
            color: #e6f1ff;
            background: #0b172a;
            padding: 16px;
            border-radius: 14px;
            border: 1px solid #1c385c;
          }
          .editor-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 16px;
            padding-bottom: 12px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }
          .editor-header h3 {
            margin: 0;
            font-size: 1.15rem;
            color: #12b5ff;
            font-weight: 600;
          }
          .field {
            margin-bottom: 16px;
          }
          .field label {
            display: block;
            font-size: 0.85rem;
            font-weight: 600;
            margin-bottom: 6px;
            color: #9cb3d9;
          }
          .field input, .field select {
            width: 100%;
            color-scheme: dark;
            box-sizing: border-box;
            background: rgba(14, 27, 49, 0.95);
            border: 1px solid rgba(18, 181, 255, 0.3);
            border-radius: 8px;
            color: #fff;
            padding: 10px 12px;
            font-size: 0.95rem;
            outline: none;
            transition: border-color 0.2s, box-shadow 0.2s;
          }
          .field select option {
            background: #0e1b31;
            color: #fff;
          }
          .field input:focus, .field select:focus {
            border-color: #12b5ff;
            box-shadow: 0 0 0 2px rgba(18, 181, 255, 0.2);
          }
          .field label.check {
            display: flex;
            align-items: center;
            gap: 10px;
            margin: 0;
            color: #e6f1ff;
            cursor: pointer;
          }
          .field .check input {
            width: 18px;
            height: 18px;
            padding: 0;
            margin: 0;
            flex: none;
            accent-color: #12b5ff;
          }
          .hint {
            font-size: 0.75rem;
            color: #6c8db5;
            margin-top: 4px;
            line-height: 1.3;
          }
          .prefix-row {
            display: flex;
            gap: 8px;
          }
          .btn-detect {
            flex-shrink: 0;
            background: linear-gradient(135deg, #078de9, #025cb8);
            border: none;
            border-radius: 8px;
            color: #fff;
            font-weight: 600;
            font-size: 0.82rem;
            padding: 0 14px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 6px;
            transition: all 0.2s;
          }
          .btn-detect:hover {
            background: linear-gradient(135deg, #12b5ff, #078de9);
            box-shadow: 0 2px 8px rgba(18, 181, 255, 0.3);
          }
          .status-badge {
            display: flex;
            align-items: center;
            gap: 8px;
            background: rgba(18, 181, 255, 0.08);
            border: 1px solid rgba(18, 181, 255, 0.2);
            padding: 10px 14px;
            border-radius: 8px;
            margin-bottom: 16px;
            font-size: 0.85rem;
          }
          .status-dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: ${activeCandidate.count > 0 ? '#35ed91' : '#ffb51b'};
            box-shadow: 0 0 8px ${activeCandidate.count > 0 ? '#35ed91' : '#ffb51b'};
          }
          details {
            margin-top: 16px;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 8px;
            padding: 10px 14px;
          }
          summary {
            font-weight: 600;
            font-size: 0.85rem;
            color: #9cb3d9;
            cursor: pointer;
            outline: none;
          }
          .custom-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-top: 12px;
          }
          @media (max-width: 480px) {
            .custom-grid { grid-template-columns: 1fr; }
          }
        </style>

        <div class="editor-header">
          <svg viewBox="0 0 48 48" width="22" height="22" fill="#12b5ff">${ICONS.gear}</svg>
          <h3>${this._t('editor_title')}</h3>
        </div>

        <div class="field">
          <label>${this._t('title')} (Card Name)</label>
          <input type="text" id="inp_name" value="${this._escape(name)}" placeholder="Smart Grid Monitor">
        </div>

        <!-- Manual ESP32 Device Selection Dropdown -->
        <div class="field">
          <label>${this._t('editor_device_select')}</label>
          <select id="sel_device">
            ${deviceOptions}
            <option value="__custom__">${this._t('editor_custom_prefix') || 'Вказати інший префікс вручну...'}</option>
          </select>
          <div class="hint">${this._t('editor_device_hint')}</div>
        </div>

        <!-- Direct Prefix Input with Auto-detect button -->
        <div class="field">
          <label>${this._t('editor_prefix')}</label>
          <div class="prefix-row">
            <input type="text" id="inp_prefix" value="${this._escape(currentPrefix)}" placeholder="grid_monitor">
            <button type="button" class="btn-detect" id="btn_detect">
              <svg viewBox="0 0 48 48" width="16" height="16" fill="currentColor">${ICONS.wifi}</svg>
              ${this._t('editor_autodetect')}
            </button>
          </div>
          <div class="hint">${this._t('editor_prefix_hint')}</div>
        </div>

        <div class="status-badge" data-role="candidate-status">
          <span class="status-dot"></span>
          <span data-role="candidate-count">${activeCandidate.count} / ${activeCandidate.total} ${this._t('editor_entities_detected')} (${currentPrefix})</span>
        </div>

        <div class="field">
          <label>${this._t('editor_language')}</label>
          <select id="sel_lang">
            <option value="" ${lang === '' ? 'selected' : ''}>${this._t('editor_lang_auto')}</option>
            <option value="uk" ${lang === 'uk' ? 'selected' : ''}>${this._t('editor_lang_uk')}</option>
            <option value="en" ${lang === 'en' ? 'selected' : ''}>${this._t('editor_lang_en')}</option>
          </select>
        </div>

        <div class="field">
          <label>${this._t('editor_currency')}</label>
          <select id="sel_currency">
            <option value="UAH" ${currency === 'UAH' ? 'selected' : ''}>${this._t('editor_currency_uah')}</option>
            <option value="EUR" ${currency === 'EUR' ? 'selected' : ''}>${this._t('editor_currency_eur')}</option>
            <option value="USD" ${currency === 'USD' ? 'selected' : ''}>${this._t('editor_currency_usd')}</option>
          </select>
          <div class="hint">${this._t('editor_currency_hint')}</div>
        </div>

        <div class="field">
          <label>${this._t('editor_power_mode')}</label>
          <select id="sel_power_mode">
            <option value="grid_shared" ${powerMode === 'grid_shared' ? 'selected' : ''}>${this._t('editor_power_grid_shared')}</option>
            <option value="after_avr" ${powerMode === 'after_avr' ? 'selected' : ''}>${this._t('editor_power_after_avr')}</option>
            <option value="independent" ${powerMode === 'independent' ? 'selected' : ''}>${this._t('editor_power_independent')}</option>
          </select>
          <div class="hint">${this._t('editor_power_mode_hint')}</div>
        </div>

        <div class="field">
          <label class="check"><input type="checkbox" id="chk_performance" ${this._config.performance === true ? 'checked' : ''}><span>${this._t('editor_performance')}</span></label>
          <div class="hint">${this._t('editor_performance_hint')}</div>
        </div>

        <details>
          <summary>${this._t('editor_meter')}</summary>
          <div class="custom-grid">
            ${[['meter_model', 'editor_meter_model', METER_DEFAULTS.model], ['meter_year', 'editor_meter_year', METER_DEFAULTS.year]].map(([key, label, placeholder]) => `
              <div class="field" style="margin-bottom:8px">
                <label style="font-size:0.75rem">${this._escape(this._t(label))}</label>
                <input type="text" data-meter-config="${key}" value="${this._escape(this._config[key] || '')}" placeholder="${this._escape(placeholder)}">
              </div>
            `).join('')}
          </div>
          <div class="hint">${this._t('editor_meter_hint')}</div>
        </details>

        <details>
          <summary>${this._t('editor_custom_entities')}</summary>
          <div class="custom-grid">
            ${['voltage', 'current', 'power', 'frequency', 'power_factor', 'energy_today', 'cost_today', 'mains', 'inverter'].map((k) => `
              <div class="field" style="margin-bottom:8px">
                <label style="font-size:0.75rem">${this._escape(k === 'mains' ? this._t('pzem_link') : k === 'inverter' ? this._t('pzem_offline') : k)}</label>
                <input type="text" data-entity-key="${k}" list="entity_options_${k}" value="${this._escape(this._config.entities?.[k] || '')}" placeholder="${DEFAULTS[k] || ''}">
                <datalist id="entity_options_${k}">${this._getEntityDatalistOptions(k)}</datalist>
              </div>
            `).join('')}
          </div>
          <div class="hint">${this._t('editor_entity_hint')}</div>
        </details>
      `;

      this._bindEvents();
      this._hasRendered = true;
      this._renderedLanguage = this._lang();
    }

    _escape(val) {
      return String(val ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    _bindEvents() {
      const root = this.shadowRoot;
      root.getElementById('inp_name').addEventListener('input', (e) => {
        this._config.name = e.target.value;
        this._fireChanged();
      });

      root.getElementById('sel_device').addEventListener('change', (e) => {
        const val = e.target.value;
        if (val !== '__custom__') {
          this._config.prefix = val;
          root.getElementById('inp_prefix').value = val;
          this._fireChanged();
          this._updateCandidateStatus();
        } else {
          root.getElementById('inp_prefix').focus();
        }
      });

      root.getElementById('inp_prefix').addEventListener('input', (e) => {
        this._config.prefix = e.target.value.trim();
        this._fireChanged();
      });

      root.getElementById('btn_detect').addEventListener('click', () => {
        this._autoDetect();
      });

      root.getElementById('sel_lang').addEventListener('change', (e) => {
        this._config.language = e.target.value || undefined;
        this._fireChanged();
      });

      root.getElementById('sel_currency').addEventListener('change', (e) => {
        this._config.currency = e.target.value;
        this._fireChanged();
      });

      root.getElementById('sel_power_mode').addEventListener('change', (e) => {
        this._config.esp_power_mode = e.target.value;
        this._fireChanged();
      });

      root.querySelectorAll('[data-meter-config]').forEach((field) => field.addEventListener('input', (e) => {
        const key = e.target.dataset.meterConfig;
        const value = e.target.value.trim();
        if (value) this._config[key] = value;
        else delete this._config[key];
        this._fireChanged();
      }));

      root.getElementById('chk_performance').addEventListener('change', (e) => {
        if (e.target.checked) this._config.performance = true;
        else delete this._config.performance;
        this._fireChanged();
      });

      root.querySelectorAll('input[data-entity-key]').forEach((input) => {
        input.addEventListener('change', (e) => {
          const key = e.target.getAttribute('data-entity-key');
          const val = e.target.value.trim();
          this._config.entities = this._config.entities || {};
          if (val) {
            this._config.entities[key] = val;
          } else {
            delete this._config.entities[key];
          }
          this._fireChanged();
        });
      });
    }
  }

  customElements.define('grid-monitor-card-editor', GridMonitorCardEditor);


  const DEFAULT_KEYS = Object.keys(DEFAULTS);
  const FIRMWARE_URL = 'https://raw.githubusercontent.com/kdinya/ha-Smart-Grid-Monitor/main/esphome/grid-monitor.yaml';
  const STATS_REFRESH_OVERLAP_MS = 120e3;

  let CARD_SEQUENCE = 0;

  class GridMonitorCard extends HTMLElement {
    static getConfigElement() {
      return document.createElement('grid-monitor-card-editor');
    }

    static getStubConfig(hass) {
      let foundPrefix = 'grid_monitor';
      if (hass?.states && hass?.entities) {
        const prefixCounts = {};
        Object.keys(hass.entities).forEach((id) => {
          if (hass.entities[id]?.platform !== 'esphome' || !hass.states[id]) return;
          if (id.includes('_voltage') || id.includes('_power')) {
            const m = id.match(/^(?:sensor|binary_sensor)\.([a-zA-Z0-9_]+)_(?:voltage|power)/);
            if (m && m[1]) {
              prefixCounts[m[1]] = (prefixCounts[m[1]] || 0) + 1;
            }
          }
        });
        const sorted = Object.entries(prefixCounts).sort((a, b) => b[1] - a[1]);
        if (sorted.length && sorted[0][1] >= 1) {
          foundPrefix = sorted[0][0];
        }
      }
      return {
        type: 'custom:grid-monitor-card',
        name: 'Smart Grid Monitor',
        prefix: foundPrefix,
        esp_power_mode: 'after_avr',
      };
    }

    constructor() {
      super();
      this._instanceId = ++CARD_SEQUENCE;
      this._hasRendered = false;
      this.attachShadow({ mode: 'open' });
      this._config = null;
      this._hass = null;
      this._activeTab = 'home';
      this._historyRange = 'hour';
      this._energyHistoryRange = 'day';
      this._energyChartMetric = 'energy_total';
      this._energySelectedBar = null;
      this._energyCustomRange = null;
      this._energyReturnRange = 'day';
      this._chartCalendarState = null;
      this._energyHistory = { energy_total: [], cost_total: [] };
      this._energyHistoryKeys = { energy_total: '', cost_total: '' };
      this._energyHistoryAt = { energy_total: 0, cost_total: 0 };
      this._energyHistoryBufferStart = { energy_total: 0, cost_total: 0 };
      this._energyHistoryBufferEnd = { energy_total: 0, cost_total: 0 };
      this._energyHistoryLoading = { energy_total: false, cost_total: false };
      this._energyHistoryRequests = { energy_total: 0, cost_total: 0 };
      this._statsStart = null;
      this._statsStartApplied = false;
      this._statsNeedsPersist = false;
      this._actionsOpen = false;
      this._firmwareOpen = false;
      this._firmwareCode = '';
      this._firmwareStatus = '';
      this._statsExtremes = null;
      this._statsExtremesKey = '';
      this._statsExtremesAt = 0;
      this._statsExtremesLoading = false;
      this._statsExtremesToken = '';
      this._statsExtremesRequest = 0;
      this._statsExtremesCursor = NaN;
      this._inView = true;
      this._intersectionObserver = null;
      this._visibilityHandler = null;
      this._hassDirty = false;
      this._appliedHass = null;
      this._entityPlanCache = null;
      this._historyCustomRange = null;
      this._historyReturnRange = 'hour';
      this._chartPointers = new Map();
      this._chartPointerPlots = new Map();
      this._chartZoomDrag = null;
      this._chartPan = null;
      this._chartRefreshPending = false;
      this._energyChartRefreshPending = false;
      this._chartFullRenderPending = false;
      this._statsExtremesApplyPending = false;
      this._chartGestureChangedKeys = new Set();
      this._chartZoomWindow = null;
      this._chartZoomConfirmHandle = null;
      this._chartZoomAnimation = null;
      this._chartTouchScrubbing = null;
      this._chartPointerCandidate = null;
      this._supportCardOpen = false;
      this._chartMetric = 'voltage';
      this._history = [];
      this._historyKey = '';
      this._historyAt = 0;
      this._historyBufferStart = 0;
      this._historyBufferEnd = 0;
      this._historyLoading = false;
      this._historyError = false;
      this._historyRequest = 0;
      this._voltageHistory = [];
      this._voltageHistoryKey = '';
      this._powerHistoryKey = '';
      this._voltageHistoryAt = 0;
      this._voltageHistoryLoading = false;
      this._voltageHistoryRequest = 0;
      this._powerHistory = [];
      this._powerHistoryAt = 0;
      this._powerHistoryLoading = false;
      this._powerHistoryRequest = 0;
      this._stateSnapshot = null;
      this._renderedLanguage = null;
      this._pendingChangedKeys = new Set();
      this._updateScheduled = false;
      this._dialogResolver = null;
      this._renderPending = false;
      this._scrollListenersAttached = false;
      this._chartDateDocumentListenersAttached = false;
      this._chartDateDocumentPointerDownHandler = (event) => this._handleChartDateDocumentPointerDown(event);
      this._supportDocumentPointerDownHandler = (event) => this._handleSupportDocumentPointerDown(event);
      this._scrollVisibilityHandler = () => {
        this._updateScrollTopVisibility();
        this._updateSupportCardVisibility();
        this._handleChartDateDocumentScroll();
      };
      this._chartW = 0;
      this._chartPts = [];
      this._scrubTime = null;
      this._chartReadings = {};
      this._chartReadingsAt = null;
      this._chartReadingsLoading = false;
      this._chartReadingsError = false;
      this._chartReadingsRequest = 0;
      this._chartReadingsRequestTime = null;
      this._chartReadingsQueuedTime = null;
      this._chartReadingsPendingTime = null;
      this._chartReadingsTimer = null;
      this._measureQueued = false;
      this._heartbeatTimer = null;
      this._outageTicker = null;
      this.shadowRoot.addEventListener('click', (event) => this._handleCardClick(event));
      this.shadowRoot.addEventListener('keydown', (event) => this._handleCardKeydown(event));
      this.shadowRoot.addEventListener('toggle', (event) => {
        const panel = event.target;
        if (!panel?.matches?.('.chart-date-range-panel')) return;
        let isOpen = false;
        try { isOpen = panel.matches(':popover-open'); } catch (_error) { isOpen = !panel.hidden; }
        const trigger = this.shadowRoot.querySelector(`[aria-controls="${panel.id}"]`);
        if (trigger) trigger.setAttribute('aria-expanded', String(isOpen));
        if (!isOpen) {
          panel.hidden = true;
          this._closeChartCalendar(panel.dataset.rangeScope);
        }
      }, true);
      this.shadowRoot.addEventListener('pointerdown', (event) => this._handleChartDatePointerDown(event), true);
      this.shadowRoot.addEventListener('pointerdown', (event) => this._chartPointerDown(event));
      this.shadowRoot.addEventListener('pointermove', (event) => {
        if (this._chartZoomDrag?.pointerId === event.pointerId) { this._queueChartZoomSelectionMove(event); return; }
        if (this._chartPan) { this._chartPointerMove(event); return; }
        if (this._chartTouchScrubbing === event.pointerId) {
          if (this._chartPointers.has(event.pointerId)) this._chartPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
          this._queueChartScrub(event.clientX);
          event.preventDefault?.();
          return;
        }
        if (event.pointerType === 'mouse' && event.target?.closest?.('[data-role="chart-plot"]')) this._queueChartScrub(event.clientX);
      });
      this.shadowRoot.addEventListener('pointerup', (event) => this._chartPointerEnd(event));
      this.shadowRoot.addEventListener('pointercancel', (event) => this._chartPointerEnd(event));
      this.shadowRoot.addEventListener('input', (event) => {
        const slider = event.target?.closest?.('[data-role="chart-scrubber"]');
        if (slider) this._chartScrubberInput(slider.value);
      });
      this.shadowRoot.addEventListener('focusout', (event) => {
        const input = event.target?.closest?.('[data-chart-date-start], [data-chart-date-end], [data-energy-chart-date-start], [data-energy-chart-date-end]');
        if (input) this._clampChartDateInput(input);
      });
      this.shadowRoot.addEventListener('change', (event) => {
        const slider = event.target?.closest?.('[data-role="chart-scrubber"]');
        if (slider && this._scrubTime !== null) this._queueChartReadings(this._scrubTime, true);
      });
      this.shadowRoot.addEventListener('pointerout', (event) => {
        const plot = event.target?.closest?.('[data-role="chart-plot"]');
        if (plot && !(event.relatedTarget && plot.contains(event.relatedTarget))) this._updateChartCurrent();
      });
    }

    connectedCallback() {
      if (typeof ResizeObserver === 'function' && !this._resizeObserver) {
        this._resizeObserver = new ResizeObserver(() => this._queueChartMeasure());
        this._resizeObserver.observe(this);
      }
      this._inView = true;
      if (typeof IntersectionObserver === 'function' && !this._intersectionObserver) {
        this._intersectionObserver = new IntersectionObserver((entries) => {
          const entry = entries[entries.length - 1];
          if (!entry || entry.isIntersecting === this._inView) return;
          this._inView = entry.isIntersecting;
          if (this._inView) this._resumeUpdates();
        });
        this._intersectionObserver.observe(this);
      }
      if (typeof document !== 'undefined' && !this._chartDateDocumentListenersAttached) {
        document.addEventListener('pointerdown', this._chartDateDocumentPointerDownHandler, true);
        document.addEventListener('pointerdown', this._supportDocumentPointerDownHandler, true);
        this._chartDateDocumentListenersAttached = true;
      }
      if (typeof document !== 'undefined' && !this._visibilityHandler) {
        this._visibilityHandler = () => { if (this._isActive()) this._resumeUpdates(); };
        document.addEventListener('visibilitychange', this._visibilityHandler);
      }
      if (typeof document !== 'undefined' && typeof window !== 'undefined' && !this._scrollListenersAttached) {
        document.addEventListener('scroll', this._scrollVisibilityHandler, { capture: true, passive: true });
        window.addEventListener('scroll', this._scrollVisibilityHandler, { passive: true });
        this._scrollListenersAttached = true;
      }
      this._updateScrollTopVisibility();
      this._updateSupportCardVisibility();
      this._scheduleHeartbeatExpiry();
    }

    disconnectedCallback() {
      this._resizeObserver?.disconnect();
      this._resizeObserver = null;
      this._intersectionObserver?.disconnect();
      this._intersectionObserver = null;
      if (this._visibilityHandler && typeof document !== 'undefined') document.removeEventListener('visibilitychange', this._visibilityHandler);
      this._visibilityHandler = null;
      if (this._chartDateDocumentListenersAttached && typeof document !== 'undefined') {
        document.removeEventListener('pointerdown', this._chartDateDocumentPointerDownHandler, true);
        document.removeEventListener('pointerdown', this._supportDocumentPointerDownHandler, true);
        this._chartDateDocumentListenersAttached = false;
      }
      this._closeChartDateRangePopover();
      if (this._scrollListenersAttached && typeof document !== 'undefined' && typeof window !== 'undefined') {
        document.removeEventListener('scroll', this._scrollVisibilityHandler, true);
        window.removeEventListener('scroll', this._scrollVisibilityHandler);
        this._scrollListenersAttached = false;
      }
      if (this._heartbeatTimer !== null) window.clearTimeout(this._heartbeatTimer);
      this._heartbeatTimer = null;
      if (this._outageTicker !== null && typeof window !== 'undefined') window.clearInterval(this._outageTicker);
      this._outageTicker = null;
    }

    _syncOutageTicker() {
      const isOffline = this._effectiveEspStatus() === 'on' && (this._raw('inverter') === 'on' || this._raw('mains') === 'off' || this._raw('source_status') === 'pzem_offline_source_unknown');
      if (isOffline) {
        if (!this._outageTicker && typeof window !== 'undefined') {
          this._outageTicker = window.setInterval(() => {
            if (!this.isConnected) {
              if (this._outageTicker) window.clearInterval(this._outageTicker);
              this._outageTicker = null;
              return;
            }
            this._updateValueBindings(new Set(['inverter_current_duration']));
          }, 1000);
        }
      } else if (this._outageTicker) {
        if (typeof window !== 'undefined') window.clearInterval(this._outageTicker);
        this._outageTicker = null;
      }
    }

    // False while the page is in the background or the card is scrolled/collapsed out of view.
    _isActive() {
      if (typeof document !== 'undefined' && document.hidden) return false;
      return this._inView !== false;
    }

    _pageScroller() {
      let node = this;
      while (node) {
        const parent = node.parentElement || node.getRootNode?.().host || null;
        if (!parent) break;
        let overflowY = '';
        try { overflowY = window.getComputedStyle(parent).overflowY; } catch (_error) { /* styles may not be readable yet */ }
        if (parent.scrollHeight > parent.clientHeight + 1 && /auto|scroll/.test(overflowY)) return parent;
        node = parent;
      }
      return typeof document !== 'undefined' ? (document.scrollingElement || document.documentElement || document.body) : null;
    }

    _scrollTop() {
      const scroller = this._pageScroller();
      if (!scroller) return 0;
      if (typeof document !== 'undefined' && (scroller === document.body || scroller === document.documentElement || scroller === document.scrollingElement)) {
        return Math.max(window.scrollY || 0, scroller.scrollTop || 0);
      }
      return scroller.scrollTop || 0;
    }

    _visibleTabRects() {
      const tabs = this.shadowRoot?.querySelectorAll?.('[data-tab]') || [];
      return [...tabs].map((tab) => {
        let rect;
        try { rect = tab.getBoundingClientRect?.(); } catch (_error) { return null; }
        if (!rect || rect.width <= 0 || rect.height <= 0) return null;
        try {
          const style = window.getComputedStyle?.(tab);
          if (style?.display === 'none' || style?.visibility === 'hidden') return null;
        } catch (_error) {}
        return rect;
      }).filter(Boolean);
    }

    _rectanglesOverlap(first, second) {
      const firstRight = Number.isFinite(first.right) ? first.right : first.left + first.width;
      const firstBottom = Number.isFinite(first.bottom) ? first.bottom : first.top + first.height;
      const secondRight = Number.isFinite(second.right) ? second.right : second.left + second.width;
      const secondBottom = Number.isFinite(second.bottom) ? second.bottom : second.top + second.height;
      return first.left < secondRight && firstRight > second.left && first.top < secondBottom && firstBottom > second.top;
    }

    _overlapsVisibleTab(element) {
      let rect;
      try { rect = element?.getBoundingClientRect?.(); } catch (_error) { return false; }
      if (!rect || rect.width <= 0 || rect.height <= 0) return false;
      return this._visibleTabRects().some((tabRect) => this._rectanglesOverlap(rect, tabRect));
    }

    _updateScrollTopVisibility() {
      const button = this.shadowRoot?.querySelector('[data-scroll-top]');
      if (!button) return;
      const shouldShow = this._scrollTop() >= 180;
      if (typeof button.showPopover === 'function' && typeof button.hidePopover === 'function') {
        let isOpen = false;
        try { isOpen = button.matches(':popover-open'); } catch (_error) { isOpen = false; }
        try {
          if (shouldShow && !isOpen) {
            button.showPopover();
            isOpen = true;
          }
          const mayShow = shouldShow && !this._overlapsVisibleTab(button);
          if (mayShow && !isOpen) button.showPopover();
          else if (!mayShow && isOpen) button.hidePopover();
        } catch (_error) {
          const mayShow = shouldShow && !this._overlapsVisibleTab(button);
          button.hidden = !mayShow;
        }
      } else {
        button.hidden = !shouldShow;
        if (shouldShow && this._overlapsVisibleTab(button)) button.hidden = true;
      }
    }

    _scrollDistanceToBottom() {
      const scroller = this._pageScroller();
      if (!scroller) {
        if (typeof document !== 'undefined' && typeof window !== 'undefined') {
          const scrollHeight = Math.max(document.documentElement?.scrollHeight || 0, document.body?.scrollHeight || 0);
          const scrollY = window.scrollY || document.documentElement?.scrollTop || 0;
          const innerHeight = window.innerHeight || document.documentElement?.clientHeight || 0;
          return Math.max(0, scrollHeight - (scrollY + innerHeight));
        }
        return Infinity;
      }
      const isDocument = typeof document !== 'undefined' && (scroller === document.body || scroller === document.documentElement || scroller === document.scrollingElement);
      if (isDocument && typeof window !== 'undefined') {
        const scrollHeight = Math.max(document.documentElement?.scrollHeight || 0, document.body?.scrollHeight || 0, scroller.scrollHeight || 0);
        const scrollY = Math.max(window.scrollY || 0, scroller.scrollTop || 0);
        const innerHeight = window.innerHeight || document.documentElement?.clientHeight || scroller.clientHeight || 0;
        return Math.max(0, scrollHeight - (scrollY + innerHeight));
      }
      return Math.max(0, (scroller.scrollHeight || 0) - ((scroller.scrollTop || 0) + (scroller.clientHeight || 0)));
    }

    _handleSupportDocumentPointerDown(event) {
      if (!this._supportCardOpen) return;
      const card = this.shadowRoot?.querySelector?.('[data-support-card]');
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (card && path.includes(card)) return;
      this._supportCardOpen = false;
      this._updateSupportCardVisibility();
    }
    _setSupportElementVisible(element, visible) {
      if (!element) return;
      if (typeof element.showPopover === 'function' && typeof element.hidePopover === 'function') {
        try {
          let isOpen = false;
          try { isOpen = element.matches(':popover-open'); } catch (_error) { isOpen = false; }
          if (visible) {
            element.hidden = false;
            if (!isOpen) element.showPopover();
          } else {
            if (isOpen) element.hidePopover();
            element.hidden = true;
          }
          return;
        } catch (_error) { /* fall back to the hidden attribute */ }
      }
      element.hidden = !visible;
    }

    _updateSupportCardVisibility() {
      const card = this.shadowRoot?.querySelector?.('[data-support-card]');
      const trigger = this.shadowRoot?.querySelector?.('[data-support-open]');
      if (!card || !trigger) return;
      let cardDistance = Infinity;
      try {
        const rect = this.getBoundingClientRect?.();
        if (rect && Number.isFinite(rect.bottom)) {
          const vh = (typeof window !== 'undefined' && window.innerHeight) || (typeof document !== 'undefined' && document.documentElement?.clientHeight) || 0;
          if (vh > 0) cardDistance = rect.bottom - vh;
        }
      } catch (_error) {}
      const pageDistance = this._scrollDistanceToBottom();
      const distance = Math.min(pageDistance, Math.max(0, cardDistance));
      const nearBottom = Number.isFinite(distance) && distance < 150 && this._isActive();
      if (!nearBottom) this._supportCardOpen = false;
      const showCard = nearBottom && this._supportCardOpen;
      const showTrigger = nearBottom && !this._supportCardOpen;
      this._setSupportElementVisible(trigger, showTrigger);
      this._setSupportElementVisible(card, showCard);
    }

    _supportCardHtml() {
      return `<button type="button" class="support-trigger" popover="manual" data-support-open hidden aria-controls="support-card-title" aria-label="${this._escape(this._t('support_badge'))}"><svg class="support-cup" viewBox="0 0 84 76" aria-hidden="true" focusable="false"><defs><linearGradient id="scupBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f97b6"/><stop offset=".22" stop-color="#e9f2fd"/><stop offset=".42" stop-color="#ffffff"/><stop offset=".72" stop-color="#c3d3e6"/><stop offset="1" stop-color="#6f88a8"/></linearGradient><linearGradient id="scupBodyFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a4468" stop-opacity=".42"/></linearGradient><linearGradient id="scupSaucer" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7fbff"/><stop offset=".55" stop-color="#bccce0"/><stop offset="1" stop-color="#7d95b4"/></linearGradient><radialGradient id="scupCoffee" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="#a8683a"/><stop offset=".5" stop-color="#6b3b1d"/><stop offset="1" stop-color="#2c1509"/></radialGradient><linearGradient id="scupHandle" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f9ff"/><stop offset=".5" stop-color="#b9cadf"/><stop offset="1" stop-color="#7089aa"/></linearGradient><linearGradient id="scupSteam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e6f6ff" stop-opacity=".85"/><stop offset="1" stop-color="#9fdcff" stop-opacity="0"/></linearGradient><filter id="scupBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.3"/></filter><filter id="scupSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".7"/></filter></defs><ellipse cx="42" cy="68" rx="33" ry="4.6" fill="#000" opacity=".4" filter="url(#scupBlur)"/><ellipse cx="42" cy="62" rx="33" ry="8" fill="url(#scupSaucer)"/><ellipse cx="42" cy="60.6" rx="32" ry="6.8" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/><ellipse cx="42" cy="61" rx="22" ry="4.6" fill="#8aa2c1" opacity=".55"/><ellipse cx="42" cy="60.2" rx="21" ry="4" fill="#d5e2f1" opacity=".8"/><path d="M67 36c10-2 14 6 10 13-3 5-9 7-15 6.5" fill="none" stroke="url(#scupHandle)" stroke-width="5.2" stroke-linecap="round"/><path d="M67.5 35.2c8.5-1.4 12 5.4 8.6 11" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.1" stroke-linecap="round"/><path d="M17 32h50c0 15-8 29-25 29S17 47 17 32z" fill="url(#scupBody)"/><path d="M17 32h50c0 15-8 29-25 29S17 47 17 32z" fill="url(#scupBodyFade)"/><path d="M23 38c1 8 5 14 11 17" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.4" stroke-linecap="round" filter="url(#scupSoft)"/><path d="M63 36c-.6 7-3 12-7 15.5" fill="none" stroke="#6fd0ff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round" filter="url(#scupSoft)"/><ellipse cx="42" cy="31.5" rx="25" ry="7" fill="#f4f9ff"/><ellipse cx="42" cy="31.5" rx="25" ry="7" fill="none" stroke="#b6c8de" stroke-width="1"/><ellipse cx="42" cy="32.4" rx="21.6" ry="5.4" fill="url(#scupCoffee)"/><ellipse cx="42" cy="32.6" rx="21.6" ry="5.4" fill="none" stroke="#1d0d05" stroke-opacity=".55" stroke-width="1"/><ellipse cx="36.5" cy="30.7" rx="9.5" ry="1.9" fill="#d89b62" opacity=".42" filter="url(#scupSoft)"/><path d="M42 36c-3.8-1.8-5.7-3.4-5.7-5.3 0-1.4 1.1-2.3 2.4-2.3 1.2 0 2.5.7 3.3 1.8.8-1.1 2.1-1.8 3.3-1.8 1.3 0 2.4.9 2.4 2.3 0 1.9-1.9 3.5-5.7 5.3z" fill="#f0cfa6" opacity=".9" transform="translate(0 .4) scale(1 .62) translate(0 19.5)"/><g class="steam" fill="none" stroke="url(#scupSteam)" stroke-width="3.2" stroke-linecap="round" filter="url(#scupBlur)"><path d="M32 24c-4-4 3-7-1-11s2-6 0-9"/><path d="M43 23c-4-4 3-8-1-12s2-6 0-9"/><path d="M54 24c-4-4 3-7-1-11s2-6 0-9"/></g></svg></button><aside class="support-card" popover="manual" data-support-card aria-labelledby="support-card-title" hidden>
        <div class="support-head">
          <span class="support-badge">${this._escape(this._t('support_badge'))}</span>
          <button type="button" class="support-close" data-support-dismiss aria-label="${this._escape(this._t('support_close'))}" title="${this._escape(this._t('support_close'))}">×</button>
        </div>
        <h4 id="support-card-title" class="support-title">${this._escape(this._t('support_title'))}</h4>
        <p class="support-text">${this._escape(this._t('support_text'))}</p>
        <div class="support-actions">
          <button type="button" class="support-btn support-btn-secondary" data-support-dismiss>${this._escape(this._t('support_dismiss'))}</button>
          <a href="https://send.monobank.ua/jar/e9Z2mHngN" target="_blank" rel="noopener noreferrer" class="support-btn support-btn-primary" data-support-donate>${this._escape(this._t('support_donate'))}</a>
        </div>
      </aside>`;
    }
    _scrollPageToTop() {
      const scroller = this._pageScroller();
      if (!scroller) return;
      const isDocument = typeof document !== 'undefined' && (scroller === document.body || scroller === document.documentElement || scroller === document.scrollingElement);
      if (isDocument && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (typeof scroller.scrollTo === 'function') {
        scroller.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        scroller.scrollTop = 0;
      }
      this._updateScrollTopVisibility();
    }

    _resumeUpdates() {
      if (this._config && this._hass) this._applyHass();
    }

    _queueChartMeasure() {
      if (this._measureQueued) return;
      this._measureQueued = true;
      const run = () => {
        this._measureQueued = false;
        const plot = this.shadowRoot.querySelector(this._activeTab === 'energy' ? '[data-energy-plot]' : '[data-role="chart-plot"]');
        const width = plot ? Math.round(plot.clientWidth) : 0;
        if (width > 120 && Math.abs(width - this._chartW) > 6) {
          this._chartW = width;
          if (this._activeTab === 'energy') this._refreshEnergyCharts();
          else this._refreshChart();
        }
      };
      if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(run);
      else window.setTimeout(run, 0);
    }

    setConfig(config) {
      const prefix = config.prefix || 'grid_monitor';
      const entities = { ...DEFAULTS };
      if (prefix !== 'grid_monitor') {
        Object.keys(entities).forEach((key) => {
          if (!PACKAGE_ENTITY_KEYS.has(key)) entities[key] = entities[key].replace('grid_monitor', prefix);
        });
      }
      Object.assign(entities, config.entities || {});
      const powerMode = ['grid_shared', 'after_avr', 'independent'].includes(config.esp_power_mode) ? config.esp_power_mode : 'after_avr';
      this._entityOverrides = { ...(config.entities || {}) };
      this._config = { ...config, entities, name: config.name || null, esp_power_mode: powerMode };
      this._statsStart = this._hass ? this._readStatsStart() : null;
      this._statsStartApplied = Boolean(this._hass);
      if (this._hass && !Number.isFinite(this._statsStart)) this._migrateStatsStart(true);
      if (this._historyRange === 'since') {
        this._historyRange = 'day';
        this._historyReturnRange = 'day';
      }
      this._stateSnapshot = this._captureStateSnapshot();
      this._render();
      this._scheduleHeartbeatExpiry();
    }

    set hass(value) {
      this._hass = value;
      if (this._config && this._hasRendered && !this._isActive()) {
        this._hassDirty = true;
        return;
      }
      this._applyHass();
    }

    _applyHass() {
      this._hassDirty = false;
      const nextHass = this._hass;
      this._hass = this._appliedHass;
      const wasEspOnline = Boolean(this._config) && this._effectiveEspStatus() === 'on';
      this._hass = nextHass;
      this._appliedHass = nextHass;
      let statsStartLoaded = false;
      if (!this._statsStartApplied) {
        this._statsStart = this._readStatsStart();
        this._statsStartApplied = true;
        statsStartLoaded = true;
        if (!Number.isFinite(this._statsStart)) {
          this._migrateStatsStart(true);
          if (Number.isFinite(this._statsStart) && this._historyRange === 'since') this._historyRange = 'day';
        }
      }
      const nextSnapshot = this._captureStateSnapshot(this._stateSnapshot);
      if (!this._config || !this._hasRendered || this._renderedLanguage !== this._lang() || statsStartLoaded) {
        this._stateSnapshot = nextSnapshot;
        this._render();
      } else {
        const changed = this._diffStateSnapshots(this._stateSnapshot, nextSnapshot);
        const isEspOnline = this._effectiveEspStatus() === 'on';
        if (wasEspOnline !== isEspOnline) changed.add('esp_connectivity');
        this._stateSnapshot = nextSnapshot;
        if (changed.size) this._scheduleStateUpdate(changed);
      }
      this._scheduleHeartbeatExpiry();
      this._ensureHistory();
      this._ensureEnergyHistory();
      this._ensureStatsExtremes();
      this._ensureOutageStats();
    }

    // Home Assistant replaces a state object whenever the entity changes, so an unchanged
    // reference means the entry is still valid and nothing needs to be re-read or compared.
    _captureStateSnapshot(previous = null) {
      const states = this._hass?.states;
      const snapshot = {};
      for (const key of DEFAULT_KEYS) {
        const entityId = this._entity(key);
        const state = states?.[entityId] || null;
        const known = previous?.[key];
        if (known && known.id === entityId && known.ref === state) {
          snapshot[key] = known;
          continue;
        }
        const attributes = state?.attributes || {};
        snapshot[key] = {
          id: entityId,
          ref: state,
          exists: Boolean(state),
          state: state?.state ?? null,
          unit: attributes.unit_of_measurement ?? null,
          limits: SETTING_ENTITY_KEYS.has(key) ? `${attributes.min ?? ''}|${attributes.max ?? ''}|${attributes.step ?? ''}` : null,
          updated: TIMESTAMP_ENTITY_KEYS.has(key) ? state?.last_updated ?? null : null,
        };
      }
      return snapshot;
    }

    _snapshotEntryChanged(previous, next) {
      if (previous === next) return false;
      if (!previous || !next) return true;
      return previous.id !== next.id || previous.exists !== next.exists || previous.state !== next.state
        || previous.unit !== next.unit || previous.limits !== next.limits || previous.updated !== next.updated;
    }

    _diffStateSnapshots(previous, next) {
      const changed = new Set();
      for (const key of Object.keys(next)) {
        if (!previous || this._snapshotEntryChanged(previous[key], next[key])) changed.add(key);
      }
      return changed;
    }

    _scheduleStateUpdate(changed) {
      changed.forEach((key) => this._pendingChangedKeys.add(key));
      if (this._updateScheduled) return;
      this._updateScheduled = true;
      const flush = () => {
        this._updateScheduled = false;
        const pending = this._pendingChangedKeys;
        this._pendingChangedKeys = new Set();
        if (!pending.size || !this._hasRendered) return;
        if (this._chartZoomDrag || this._chartPan) {
          if (!this._chartGestureChangedKeys) this._chartGestureChangedKeys = new Set();
          pending.forEach((key) => this._chartGestureChangedKeys.add(key));
          return;
        }
        this._updateChanged(pending);
      };
      if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(flush);
      else window.setTimeout(flush, 0);
    }

    _lang() {
      const forced = this._config?.language;
      if (forced === 'uk' || forced === 'en') return forced;
      const locale = this._hass?.locale?.language || this._hass?.language || 'uk';
      return String(locale).toLowerCase().startsWith('uk') ? 'uk' : 'en';
    }

    _ecoClass() { return this._config?.performance === true ? ' eco' : ''; }

    _t(key) { return TEXT[this._lang()][key] || key; }
    _locale() { return this._lang() === 'uk' ? 'uk-UA' : 'en-US'; }
    _entityPlan(key) {
      const config = this._config;
      const overrides = this._entityOverrides;
      let cache = this._entityPlanCache;
      if (!cache || cache.config !== config || cache.overrides !== overrides) {
        cache = { config, overrides, plans: new Map() };
        this._entityPlanCache = cache;
      }
      if (cache.plans.has(key)) return cache.plans.get(key);
      let plan = null;
      const defId = DEFAULTS[key];
      if (defId) {
        const prefix = PACKAGE_ENTITY_KEYS.has(key) ? 'grid_monitor' : config?.prefix || 'grid_monitor';
        const domain = defId.split('.')[0];
        const suffix = defId.split('.').slice(1).join('.').replace(/^grid_monitor_/, '');
        const aliases = ALIAS_SUFFIXES[key] || [];
        const requested = overrides?.[key];
        const requestedParts = requested?.split('.') || [];
        const requestedSuffix = requestedParts[1]?.startsWith(`${prefix}_`) ? requestedParts[1].slice(prefix.length + 1) : '';
        const isKnownDefault = requestedParts[0] === domain && [suffix, ...aliases].includes(requestedSuffix);
        plan = {
          requested,
          forced: Boolean(requested) && !isKnownDefault,
          candidate: `${domain}.${prefix}_${suffix}`,
          // A stale `prefix` in the dashboard (for example after removing an area prefix from the entity IDs in
          // Home Assistant) still finds the default grid_monitor entities.
          aliasIds: [...new Set([
            ...aliases.map((alias) => `${domain}.${prefix}_${alias}`),
            ...(prefix === 'grid_monitor' ? [] : [suffix, ...aliases].map((name) => `${domain}.grid_monitor_${name}`)),
          ])],
        };
      }
      cache.plans.set(key, plan);
      return plan;
    }

    _entity(key) {
      const plan = this._entityPlan(key);
      if (!plan) return '';
      if (plan.forced) return plan.requested;
      const states = this._hass?.states;
      const usable = (entityId) => {
        const state = states?.[entityId]?.state;
        return state !== undefined && state !== 'unknown' && state !== 'unavailable';
      };
      if (usable(plan.candidate)) return plan.candidate;
      for (const aliasId of plan.aliasIds) {
        if (usable(aliasId)) return aliasId;
      }
      if (plan.requested && states?.[plan.requested]) return plan.requested;
      // No usable state yet (for example `unknown` after a reboot): keep an entity that exists, so its unit and
      // history stay available, instead of a candidate ID that is not in Home Assistant at all.
      if (!plan.requested) {
        for (const entityId of [plan.candidate, ...plan.aliasIds]) {
          if (states?.[entityId]) return entityId;
        }
      }
      return plan.requested || plan.candidate;
    }
    _state(key) { return this._hass?.states?.[this._entity(key)] || null; }
    _raw(key) { return this._state(key)?.state ?? null; }
    _heartbeatFresh() {
      const seenAt = this._heartbeatSeenAt();
      if (!Number.isFinite(seenAt)) return null;
      return Date.now() - seenAt <= this._heartbeatTimeoutMs();
    }
    _heartbeatSeenAt() {
      const state = this._state('uptime');
      const updatedAt = Date.parse(state?.last_updated || '');
      if (!Number.isFinite(updatedAt)) return NaN;
      const now = Date.now();
      const beat = this._heartbeat || (this._heartbeat = { updatedAt: NaN, seenAt: NaN, value: NaN, intervalMs: NaN });
      if (Number.isFinite(beat.updatedAt) && updatedAt <= beat.updatedAt) {
        return updatedAt === beat.updatedAt ? beat.seenAt : Math.min(now, updatedAt);
      }
      const value = Number(state?.state);
      const first = !Number.isFinite(beat.updatedAt);
      if (!first && Number.isFinite(value) && Number.isFinite(beat.value) && value > beat.value) beat.intervalMs = (value - beat.value) * 1000;
      // The first beat is aged by Home Assistant's timestamp; later beats count from the moment this browser saw them,
      // so a skewed browser clock cannot keep a live ESP marked offline.
      beat.seenAt = first ? Math.min(now, updatedAt) : now;
      beat.updatedAt = updatedAt;
      beat.value = value;
      return beat.seenAt;
    }
    _heartbeatTimeoutMs() {
      const interval = this._heartbeat?.intervalMs;
      if (!Number.isFinite(interval) || interval <= 0) return HEARTBEAT_TIMEOUT_MS;
      return Math.min(HEARTBEAT_MAX_TIMEOUT_MS, Math.max(HEARTBEAT_TIMEOUT_MS, interval * 2.5));
    }
    _effectiveEspStatus() {
      const state = this._raw('esp_status');
      if (state === 'off' || state === 'unavailable') return 'off';
      if (state !== 'on') return state;
      return this._heartbeatFresh() === false ? 'off' : 'on';
    }
    _scheduleHeartbeatExpiry() {
      if (this._heartbeatTimer !== null && this._heartbeatTimer !== undefined) window.clearTimeout(this._heartbeatTimer);
      this._heartbeatTimer = null;
      if (this._raw('esp_status') !== 'on' || this._effectiveEspStatus() !== 'on') return;
      const seenAt = this._heartbeatSeenAt();
      if (!Number.isFinite(seenAt)) return;
      const remaining = seenAt + this._heartbeatTimeoutMs() - Date.now() + 25;
      if (remaining <= 0) {
        this._refreshConnectivityUI();
        return;
      }
      this._heartbeatTimer = window.setTimeout(() => {
        this._heartbeatTimer = null;
        if (this._effectiveEspStatus() !== 'on') this._refreshConnectivityUI();
      }, remaining);
    }
    _refreshConnectivityUI() {
      this._updateConnectionStatus();
      this._updateStatusClasses();
      this._updateValueBindings(LIVE_DISPLAY_KEYS);
      this._updateHome(LIVE_MEASUREMENT_KEYS);
      if (this._activeTab === 'params') this._updateRange();
      if (this._activeTab === 'settings') this._updateDeviceStatus();
    }
    _num(key) {
      if (LIVE_MEASUREMENT_KEYS.has(key) && this._effectiveEspStatus() === 'off') return null;
      if (Number.isFinite(this._statsStart) && STATS_OVERRIDES[key]) {
        const [metric, bound] = STATS_OVERRIDES[key];
        const value = this._statsExtremes?.[metric]?.[bound];
        return Number.isFinite(value) ? value : null;
      }
      if (key === 'energy_today') {
        const historyValue = this._todayEnergyFromHistory('energy_total');
        if (Number.isFinite(historyValue)) return historyValue;
      }
      if (key === 'cost_today') {
        const historyValue = this._todayEnergyFromHistory('cost_total');
        if (Number.isFinite(historyValue)) return historyValue;
      }
      const raw = this._raw(key);
      if (raw === null || raw === 'unknown' || raw === 'unavailable') return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    }
    _escape(value) {
      return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    }
    _currencyCode() {
      const currency = this._config?.currency;
      return ['UAH', 'EUR', 'USD'].includes(currency) ? currency : 'UAH';
    }
    _currencyUnit(key, currency = this._currencyCode()) {
      const label = currency === 'UAH' && this._lang() === 'uk' ? 'грн' : currency;
      if (key === 'cost_rate') return `${label}/${this._lang() === 'uk' ? 'год' : 'h'}`;
      if (key === 'tariff' || key === 'tariff_day' || key === 'tariff_night') return `${label}/${this._lang() === 'uk' ? 'кВт·год' : 'kWh'}`;
      return label;
    }
    _unit(key) {
      if (['cost_today', 'cost_month', 'cost_total', 'cost_rate', 'tariff', 'tariff_day', 'tariff_night'].includes(key)) {
        return this._currencyUnit(key);
      }
      const unit = this._state(key)?.attributes?.unit_of_measurement || '';
      if (this._lang() !== 'uk') return unit;
      return ({ V: 'В', A: 'А', W: 'Вт', Hz: 'Гц', kWh: 'кВт·год', VA: 'ВА', var: 'вар', UAH: 'грн', 'UAH/kWh': 'грн/кВт·год', 'UAH/h': 'грн/год', min: 'хв', s: 'с', h: 'год', dBm: 'дБм' })[unit] || unit;
    }
    _formatDuration(seconds) {
      const total = Math.max(0, Math.floor(Number(seconds) || 0));
      const days = Math.floor(total / 86400);
      const hours = Math.floor((total % 86400) / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const secs = total % 60;
      const units = this._lang() === 'uk' ? { d: 'д', h: 'год', m: 'хв', s: 'с' } : { d: 'd', h: 'h', m: 'min', s: 's' };
      if (days) return `${days} ${units.d} ${hours} ${units.h}`;
      if (hours) return `${hours} ${units.h} ${minutes} ${units.m}`;
      if (minutes) return `${minutes} ${units.m} ${secs} ${units.s}`;
      return `${secs} ${units.s}`;
    }
    _formatted(key, digits = 1) {
      if (LIVE_DISPLAY_KEYS.has(key) && this._effectiveEspStatus() === 'off') return this._t('unavailable');
      const outage = this._outageDisplay(key);
      if (outage !== null) return outage;
      const n = this._num(key);
      if (n === null && Number.isFinite(this._statsStart) && STATS_OVERRIDES[key]) return '—';
      if (n === null) {
        const raw = this._raw(key);
        if (raw === 'unavailable') return this._t('unavailable');
        if (raw === 'unknown' || raw === null) return this._t('unknown');
        if (key === 'voltage_status') {
          if (raw === 'PZEM Offline') return this._t('pzem_offline');
          if (raw === 'Waiting for PZEM') return this._t('detecting');
          if (raw === 'Normal') return this._t('normal');
          if (raw === 'Sag') return this._t('sag_state');
          if (raw === 'Swell') return this._t('swell_state');
        }
        return raw;
      }
      if (key === 'uptime' && this._state(key)?.attributes?.unit_of_measurement === 's') return this._formatDuration(n);
      if (['inverter_current_duration', 'last_inverter_duration', 'total_inverter_time'].includes(key)) {
        if (key === 'inverter_current_duration') {
          const isOffline = this._effectiveEspStatus() === 'on' && (this._raw('inverter') === 'on' || this._raw('mains') === 'off' || this._raw('source_status') === 'pzem_offline_source_unknown');
          if (isOffline) {
            const stateObj = this._state(key);
            const reported = Number(stateObj?.state);
            const lastUpdated = stateObj?.last_updated || stateObj?.last_changed;
            const extra = lastUpdated ? Math.max(0, Math.floor((Date.now() - new Date(lastUpdated).getTime()) / 1000)) : 0;
            if (Number.isFinite(reported) && reported > 0) {
              return this._formatDuration(reported + extra);
            }
            const fallbackChanged = this._state('inverter')?.last_changed || this._state('mains')?.last_changed || this._state('source_status')?.last_changed;
            const elapsed = fallbackChanged ? Math.max(0, Math.floor((Date.now() - new Date(fallbackChanged).getTime()) / 1000)) : 0;
            if (elapsed > 0) return this._formatDuration(elapsed);
            return this._formatDuration(1);
          }
          return this._formatDuration(0);
        }
        const unit = this._state(key)?.attributes?.unit_of_measurement || (key === 'total_inverter_time' ? 'h' : 's');
        const seconds = (n || 0) * (unit === 'h' ? 3600 : unit === 'min' ? 60 : 1);
        return this._formatDuration(seconds);
      }
      const value = n.toLocaleString(this._locale(), { maximumFractionDigits: digits });
      const unit = this._unit(key) || (Number.isFinite(this._statsStart) && STATS_OVERRIDES[key] ? this._unit(STATS_OVERRIDES[key][0]) : '');
      return `${value}${unit ? ` ${unit}` : ''}`;
    }
    _svg(name, extra = '') { return `<svg class="icon ${extra}" viewBox="0 0 48 48" aria-hidden="true">${ICONS[name] || ''}</svg>`; }
    _metricInfoButton(key) {
      const info = METRIC_INFO[key];
      if (!info) return '';
      const label = this._t(info.label);
      const ariaLabel = `${this._t('metric_info_button')}: ${label}`;
      return `<button type="button" class="metric-info-button" data-metric-info="${key}" aria-label="${this._escape(ariaLabel)}" title="${this._escape(ariaLabel)}"><span aria-hidden="true">i</span></button>`;
    }
    _detailIcon(icon) {
      if (!icon) return '';
      // Optical centring: some glyphs are drawn off-centre inside the 48x48 viewBox.
      const [dx, dy] = DETAIL_ICON_SHIFT[icon] || [0, 0];
      const body = dx || dy ? `<g transform="translate(${dx} ${dy})">${ICONS[icon] || ''}</g>` : ICONS[icon] || '';
      return `<span class="detail-icon" aria-hidden="true"><svg class="icon" viewBox="0 0 48 48" aria-hidden="true">${body}</svg></span>`;
    }

    _detail(key, label, digits = 1, icon = '') {
      const infoButton = this._metricInfoButton(key);
      return `<div class="detail${infoButton ? ' metric-info-card' : ''}${icon ? ' has-icon' : ''}">${this._detailIcon(icon)}${infoButton}<span>${this._escape(label)}</span><b data-value-key="${key}" data-value-digits="${digits}">${this._escape(this._formatted(key, digits))}</b></div>`;
    }
    _row(key, label, icon, digits = 1) { return `<div class="row"><span class="row-label"><span class="row-symbol">${icon}</span>${this._escape(label)}</span><strong data-value-key="${key}" data-value-digits="${digits}">${this._escape(this._formatted(key, digits))}</strong></div>`; }
    _setting(key, label) {
      const entity = this._entity(key);
      const state = this._state(key);
      const value = this._num(key);
      const attrs = state?.attributes || {};
      const min = Number.isFinite(Number(attrs.min)) ? Number(attrs.min) : '';
      const max = Number.isFinite(Number(attrs.max)) ? Number(attrs.max) : '';
      const step = Number.isFinite(Number(attrs.step)) && Number(attrs.step) > 0 ? Number(attrs.step) : 'any';
      const unit = key === 'tariff_day' || key === 'tariff_night' ? this._currencyUnit(key, 'UAH') : this._unit(key);
      const unitBinding = key === 'tariff_day' || key === 'tariff_night' ? '' : `data-unit-key="${key}"`;
      return `<div class="setting detail"><label><span>${this._escape(label)}</span><div class="setting-input"><input type="text" inputmode="decimal" data-number-input="${key}" value="${value === null ? '' : value}" data-min="${min}" data-max="${max}" data-step="${step}" ${!state ? 'disabled' : ''}><small ${unitBinding}>${this._escape(unit)}</small></div></label><button class="save-button" data-number-save="${key}" ${!state ? 'disabled' : ''}>${this._escape(this._t('save'))}</button></div>`;
    }
    _updatedTime() {
      const latest = ['voltage', 'power', 'current'].map((key) => this._state(key)?.last_updated).filter(Boolean).map((value) => new Date(value)).filter((value) => Number.isFinite(value.getTime())).sort((a, b) => b - a)[0];
      return latest ? latest.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : this._t('unknown');
    }
    _espPowerStatus() {
      const mode = this._config?.esp_power_mode || 'after_avr';
      const labelKey = mode === 'grid_shared' ? 'esp_power_shared' : mode === 'independent' ? 'esp_power_independent' : 'esp_power_after_avr';
      const note = mode === 'after_avr' ? `${this._t('esp_power_avr_note')} · ${this._t('pzem_grid_note')}` : this._t('pzem_grid_note');
      return { label: this._t(labelKey), note };
    }

    _displayStatus() {
      const mains = this._raw('mains');
      const esp = this._effectiveEspStatus();
      const sourceStatus = this._raw('source_status');
      const legacyFirmware = sourceStatus === null;
      const canTrustTelemetry = esp !== 'off';
      const pzemOnline = canTrustTelemetry && (sourceStatus === 'pzem_online_source_unconfirmed' || (legacyFirmware && mains === 'on'));
      // PZEM silence never confirms inverter operation; it only describes telemetry availability.
      const pzemOffline = canTrustTelemetry && (sourceStatus === 'pzem_offline_source_unknown' || (legacyFirmware && this._raw('inverter') === 'on'));
      const waitingForPzem = canTrustTelemetry && sourceStatus === 'waiting_for_pzem';
      const voltageAlarm = this._raw('voltage_alarm');
      const alarm = pzemOnline && voltageAlarm === 'on';
      const qualityUnknown = pzemOnline && voltageAlarm !== 'on' && voltageAlarm !== 'off';
      const healthy = esp === 'on' && pzemOnline && voltageAlarm === 'off';
      const stateClass = esp === 'off' ? 'offline' : alarm ? 'alarm' : pzemOffline ? 'pzem-offline' : healthy ? 'healthy' : 'unknown';
      const source = esp === 'off' ? this._t('source_unknown') : pzemOffline ? this._t('pzem_source_offline') : pzemOnline ? this._t('source_unconfirmed') : waitingForPzem ? this._t('detecting') : this._t('source_unknown');
      const banner = esp === 'off' ? this._t('offline_banner') : pzemOffline ? this._t('pzem_offline_banner') : alarm ? this._t('alarm_banner') : qualityUnknown ? this._t('quality_unknown') : healthy ? this._t('healthy') : waitingForPzem ? this._t('detecting') : this._t('source_unknown');
      const status = esp === 'off' ? this._t('offline') : pzemOffline ? this._t('pzem_offline') : alarm ? this._t('alarm') : healthy ? this._t('normal') : waitingForPzem ? this._t('detecting') : this._t('unknown');
      return { mains, pzemOnline, pzemOffline, waitingForPzem, esp, alarm, qualityUnknown, stateClass, source, banner, status };
    }

    _headRightHtml(status) {
      const online = status.esp === 'on';
      return `<div class="headright home-status"><div class="connection ${online ? 'online' : status.esp === 'off' ? 'offline' : 'unknown'}"><span class="dot"></span><strong>${this._escape(online ? this._t('online') : status.esp === 'off' ? this._t('offline') : this._t('unknown'))}</strong><small data-role="updated-time">${this._escape(this._t('updated'))}: ${this._escape(this._updatedTime())}</small></div></div>`;
    }

    _headerHtml() {
      return `<header class="header"><div class="logo">${this._svg('bolt')}</div><div class="brand"><h1>${this._escape(this._config.name || this._t('title'))}</h1><p>${this._escape(this._t('subtitle'))}</p></div><span class="house-art header-house" aria-hidden="true">${this._houseArt(this._displayStatus())}</span>${this._tabs('top')}</header>`;
    }

    _home() {
      const status = this._displayStatus();
      const voltage = this._num('voltage');
      const progress = gaugeProgress(voltage);
      const voltageNumber = voltage === null ? this._formatted('voltage') : voltage.toLocaleString(this._locale(), { maximumFractionDigits: 1 });
      const voltageUnit = voltage === null ? '' : this._unit('voltage') || (this._lang() === 'uk' ? 'В' : 'V');
      const [markerX, markerY] = gaugeMarker(progress);
      const gaugeDot = `<circle class="gauge-dot" data-role="gauge-dot" fill="url(#${this._id('knob')})" cx="${markerX.toFixed(1)}" cy="${markerY.toFixed(1)}" r="9" visibility="${voltage === null ? 'hidden' : 'visible'}"/>`;
      const espPower = this._espPowerStatus();
      const energy = this._formatted('energy_today', 2);
      const cost = this._formatted('cost_today', 2);
      return `<section class="home-view">
        <div class="main-grid">
          <div class="card voltage ${status.stateClass}" data-role="voltage-card">
            <div class="voltage-brand"><div class="logo">${this._svg('bolt')}</div><div class="brand"><h1>${this._escape(this._config.name || this._t('title'))}</h1><p>${this._escape(this._t('subtitle'))}</p></div>${this._headRightHtml(status)}</div>
            <svg class="voltage-gauge" viewBox="0 0 500 342" role="img" aria-label="${this._escape(this._t('voltage'))}">
              <defs>
                <linearGradient id="${this._id('arc')}" gradientUnits="userSpaceOnUse" x1="62" y1="0" x2="438" y2="0"><stop class="arc-a" stop-color="#0a84ff"/><stop class="arc-b" offset=".5" stop-color="#12d3e8"/><stop class="arc-c" offset="1" stop-color="#3cf08a"/></linearGradient>
                <radialGradient id="${this._id('glow')}"><stop stop-color="#0a8cff" stop-opacity=".34"/><stop offset="1" stop-color="#0a8cff" stop-opacity="0"/></radialGradient>
                <filter id="${this._id('blur')}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
                <radialGradient id="${this._id('knob')}" cx=".36" cy=".3" r=".8"><stop stop-color="#ffffff"/><stop offset=".35" stop-color="#bfeaff"/><stop offset="1" stop-color="#0b6fb8"/></radialGradient>
                <linearGradient id="${this._id('groove')}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#020812"/><stop offset="1" stop-color="#10273f"/></linearGradient>
              </defs>
              <ellipse cx="250" cy="165" rx="175" ry="140" fill="url(#${this._id('glow')})"/>
              <path d="${gaugeArcPath()}" fill="none" stroke="#7fc4f0" stroke-opacity=".12" stroke-width="34" stroke-linecap="round"/>
              <path d="${gaugeArcPath()}" fill="none" stroke="url(#${this._id('groove')})" stroke-width="31" stroke-linecap="round"/>
              <path d="${gaugeArcPath(GAUGE.r - 14)}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="2"/>
              <path d="${gaugeArcPath()}" fill="none" stroke="url(#${this._id('arc')})" stroke-opacity=".24" stroke-width="26" stroke-linecap="round"/>
              ${this._gaugeTicks(progress)}
              <path class="gauge-fill-glow" data-role="gauge-progress-glow" visibility="${voltage === null ? 'hidden' : 'visible'}" d="${gaugeArcPath()}" fill="none" stroke="url(#${this._id('arc')})" stroke-width="30" stroke-linecap="round" stroke-dasharray="${progress} 100" pathLength="100" filter="url(#${this._id('blur')})" opacity=".55"/>
              <path data-role="gauge-progress" visibility="${voltage === null ? 'hidden' : 'visible'}" d="${gaugeArcPath()}" fill="none" stroke="url(#${this._id('arc')})" stroke-width="26" stroke-linecap="round" stroke-dasharray="${progress} 100" pathLength="100"/>
              ${this._towerArtwork()}
              ${gaugeDot}
              <text x="250" y="266" text-anchor="middle" class="voltage-value${voltage === null ? ' empty' : ''}" data-role="voltage-text"><tspan data-role="voltage-number">${this._escape(voltageNumber)}</tspan> <tspan class="voltage-unit" data-role="voltage-unit">${this._escape(voltageUnit)}</tspan></text>
              <text x="250" y="298" text-anchor="middle" class="voltage-label">${this._escape(this._t('voltage'))}</text>
              <text x="250" y="327" text-anchor="middle" class="gauge-usage" data-role="gauge-usage"><title>${this._escape(this._t('today_consumption'))}</title><tspan class="gauge-usage-energy" data-value-key="energy_today" data-value-digits="2">${this._escape(energy)}</tspan><tspan class="gauge-usage-cost" dx="12">≈ </tspan><tspan class="gauge-usage-cost" data-value-key="cost_today" data-value-digits="2">${this._escape(cost)}</tspan></text>
              <text x="${gaugePoint(GAUGE.start)[0].toFixed(0)}" y="334" text-anchor="middle" class="gauge-end">${GAUGE.min}</text>
              <text x="${gaugePoint(GAUGE.start + GAUGE.span)[0].toFixed(0)}" y="334" text-anchor="middle" class="gauge-end">${GAUGE.max}</text>
            </svg>
            <div class="state-indicator ${status.stateClass}" data-role="state-indicator"><span class="check-mark">${this._svg('check')}</span><span data-role="state-label">${this._escape(status.status)}</span></div>
          </div>
          <div class="main-right">
            ${this._tabs('side')}
            <div class="metrics">
              ${this._heroMetric('power', 'bolt', 0)}
              ${this._heroMetric('current', 'current', 2)}
              ${this._heroMetric('frequency', 'frequency', 1)}
              ${this._heroMetric('power_factor', 'pf', 2)}
            </div>${this._statsNote()}
          </div>
        </div>
        <div class="card banner ${status.stateClass}" data-role="home-banner"><span class="banner-check">${this._svg('check')}</span><div class="banner-main"><strong data-role="home-banner-label">${this._escape(status.banner)}</strong></div><div class="banner-system"><span class="banner-system-label">${this._escape(this._t('esp_power_connection'))}</span><strong data-role="esp-power-label">${this._escape(espPower.label)}</strong><span class="banner-system-note" data-role="esp-power-note">${this._escape(espPower.note)}</span></div><span class="house-art" aria-hidden="true">${this._houseArt(status)}</span></div>
      </section>`;
    }

    _id(name) { return `gm-${this._instanceId}-${name}`; }
    _gaugeTicks(progress) {
      return Array.from({ length: 25 }, (_, index) => {
        const angle = GAUGE.start + (index / 24) * GAUGE.span;
        const major = index % 4 === 0;
        const [x1, y1] = gaugePoint(angle, major ? 154 : 158);
        const [x2, y2] = gaugePoint(angle, 166);
        const active = index / 24 * 100 <= progress ? ' active' : '';
        return `<path class="dial-tick${major ? ' major' : ''}${active}" data-gauge-tick="${index}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
      }).join('');
    }
    _towerArtwork() {
      const id = (name) => this._id(name);
      let seed = 11;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      const R = 152;
      const dome = `M${250 - R} 205A${R} ${R} 0 0 1 ${250 + R} 205Z`;
      const f = (n) => n.toFixed(1);
      const stars = Array.from({ length: 22 }, () => `<circle cx="${f(130 + rnd() * 240)}" cy="${f(58 + rnd() * 62)}" r="${(0.35 + rnd() * 0.55).toFixed(2)}" opacity="${(0.25 + rnd() * 0.55).toFixed(2)}"/>`).join('');
      const pines = (baseY, from, to, step, hMin, hMax) => {
        let d = '';
        for (let x = from; x <= to; x += step * (0.7 + rnd() * 0.6)) {
          const h = hMin + rnd() * (hMax - hMin); const w = h * 0.2;
          d += `M${f(x - w)} ${baseY}L${f(x - w * 0.55)} ${f(baseY - h * 0.42)}L${f(x - w * 0.8)} ${f(baseY - h * 0.42)}L${f(x - w * 0.3)} ${f(baseY - h * 0.75)}L${f(x - w * 0.5)} ${f(baseY - h * 0.75)}L${f(x)} ${f(baseY - h)}L${f(x + w * 0.5)} ${f(baseY - h * 0.75)}L${f(x + w * 0.3)} ${f(baseY - h * 0.75)}L${f(x + w * 0.8)} ${f(baseY - h * 0.42)}L${f(x + w * 0.55)} ${f(baseY - h * 0.42)}L${f(x + w)} ${baseY}Z`;
        }
        return d;
      };
      const forestFar = pines(188, 96, 404, 5, 6, 11);
      const forestMid = pines(197, 96, 404, 6, 9, 17);
      // Lattice tower in local coordinates: ground at y=0, peak at y=-150, centred on x=0.
      const profile = [[0, 40], [-76, 15], [-112, 9], [-142, 3]];
      const hw = (y) => {
        for (let i = 1; i < profile.length; i += 1) {
          if (y >= profile[i][0]) { const [y0, w0] = profile[i - 1]; const [y1, w1] = profile[i]; return w0 + (w1 - w0) * (y - y0) / (y1 - y0); }
        }
        return 3;
      };
      const levels = [0, -30, -54, -76, -96, -114, -130, -142];
      const arms = [{ y: -120, w: 46 }, { y: -96, w: 60 }, { y: -72, w: 72 }];
      const INS = 17;
      const legs = [-1, 1].map((s) => levels.map((y, i) => `${i ? 'L' : 'M'}${f(s * hw(y))} ${y}`).join('')).join('') + 'M-3 -142L0 -150L3 -142';
      const chords = levels.map((y) => `M${f(-hw(y))} ${y}H${f(hw(y))}`).join('');
      const diagonals = levels.slice(0, -1).map((a, i) => { const b = levels[i + 1]; return `M${f(-hw(a))} ${a}L${f(hw(b))} ${b}M${f(hw(a))} ${a}L${f(-hw(b))} ${b}`; }).join('');
      const armTruss = arms.map(({ y, w }) => [-1, 1].map((s) => {
        const top = (t) => [s * (hw(y) + (w - hw(y)) * t), y + 3 * t];
        const bot = (t) => [s * (hw(y + 16) + (w - hw(y + 16)) * t), y + 16 - 13 * t];
        const pt = ([x, yy]) => `${f(x)} ${f(yy)}`;
        let d = `M${pt(top(0))}L${pt(top(1))}M${pt(bot(0))}L${pt(bot(1))}`;
        for (let k = 0; k < 4; k += 1) d += `M${pt(top(k / 4))}L${pt(bot((k + 1) / 4))}M${pt(bot(k / 4))}L${pt(top(k / 4))}`;
        return d;
      }).join('')).join('');
      const insulators = arms.map(({ y, w }) => [-1, 1].map((s) => {
        let d = `M${s * w} ${y + 3}V${y + 3 + INS - 2}`;
        for (let k = 0; k < 7; k += 1) d += `M${s * w - 2.6} ${f(y + 6 + k * 1.8)}H${s * w + 2.6}`;
        return d;
      }).join('')).join('');
      const feet = [-1, 1].map((s) => `<rect x="${s * 40 - 3.5}" y="-2" width="7" height="4" rx="1" fill="#7f95a8"/>`).join('');
      const tower = `<g class="tower-halo" filter="url(#${id('blur')})" fill="none" stroke="#38bdff" stroke-width="3.5" opacity=".28"><path d="${legs}${armTruss}"/></g>
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            <g transform="translate(1.1 .8)" stroke="#040b15" stroke-opacity=".7"><path stroke-width="3.2" d="${legs}"/><path stroke-width="1.5" d="${chords}${diagonals}${armTruss}"/></g>
            <path stroke="url(#${id('steel')})" stroke-width="2.8" d="${legs}"/>
            <path stroke="#b9cbdb" stroke-width="1.15" d="${chords}${diagonals}"/>
            <path stroke="#c8d8e6" stroke-width="1.05" d="${armTruss}"/>
            <path stroke="#eef9ff" stroke-opacity=".55" stroke-width=".7" transform="translate(-.7 -.3)" d="${legs}"/>
            <path stroke="#cfe9f4" stroke-width="1" d="${insulators}"/>
          </g>${feet}`;
      const towerFar = `<g fill="none" stroke="#2a5578" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="3" d="${legs}"/><path stroke-width="1.6" d="${chords}${diagonals}${armTruss}${insulators}"/></g>`;
      const tip = (cx, gy, sc, s, arm) => [cx + s * arm.w * sc, gy + (arm.y + INS + 1) * sc];
      const wire = (a, b, sag) => `M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 + sag * 2)} ${f(b[0])} ${f(b[1])}`;
      const farX = [140, 360]; const farBase = 200; const farScale = 0.3;
      let nearWires = ''; let farWires = '';
      arms.forEach((arm) => {
        [-1, 1].forEach((s) => {
          const farCx = s < 0 ? farX[0] : farX[1];
          const a = tip(250, 204, 1, s, arm);
          const b = tip(farCx, farBase, farScale, -s, arm);
          const c = tip(farCx, farBase, farScale, s, arm);
          const edge = [250 + s * (R + 8), c[1] + 8];
          nearWires += wire(a, b, 6);
          farWires += wire(c, edge, 2);
        });
      });
      return `<g class="tower-illustration">
        <defs>
          <linearGradient id="${id('sky')}" gradientUnits="userSpaceOnUse" x1="0" y1="55" x2="0" y2="205"><stop stop-color="#050f22"/><stop offset=".42" stop-color="#0b2a4b"/><stop offset=".8" stop-color="#1b6a92"/><stop offset="1" stop-color="#6fc0cf"/></linearGradient>
          <radialGradient id="${id('horizon')}" gradientUnits="userSpaceOnUse" cx="250" cy="200" r="120"><stop stop-color="#bfe9ee" stop-opacity=".55"/><stop offset="1" stop-color="#bfe9ee" stop-opacity="0"/></radialGradient>
          <linearGradient id="${id('steel')}" gradientUnits="userSpaceOnUse" x1="-42" y1="0" x2="42" y2="0"><stop stop-color="#e3f0fa"/><stop offset=".5" stop-color="#9db3c6"/><stop offset="1" stop-color="#53697d"/></linearGradient>
          <linearGradient id="${id('ground')}" gradientUnits="userSpaceOnUse" x1="0" y1="186" x2="0" y2="205"><stop stop-color="#0a2338"/><stop offset="1" stop-color="#030a13"/></linearGradient>
          <radialGradient id="${id('vignette')}" gradientUnits="userSpaceOnUse" cx="250" cy="205" r="${R}"><stop offset=".68" stop-color="#050f1d" stop-opacity="0"/><stop offset="1" stop-color="#050f1d" stop-opacity=".85"/></radialGradient>
          <filter id="${id('haze')}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
          <clipPath id="${id('dome')}"><path d="${dome}"/></clipPath>
        </defs>
        <g clip-path="url(#${id('dome')})">
          <rect x="90" y="50" width="320" height="156" fill="url(#${id('sky')})"/>
          <g fill="#dff6ff">${stars}</g>
          <ellipse cx="250" cy="200" rx="150" ry="70" fill="url(#${id('horizon')})"/>
          <g class="tower-haze" fill="#9fd3e6" opacity=".16" filter="url(#${id('haze')})"><ellipse cx="170" cy="132" rx="52" ry="5"/><ellipse cx="338" cy="112" rx="46" ry="4"/><ellipse cx="300" cy="150" rx="64" ry="5"/></g>
          <path d="M98 205V186C122 178 148 183 172 178S214 172 240 177S290 186 316 179S372 174 402 184V205Z" fill="#164a6c" opacity=".9"/>
          <path d="${forestFar}" fill="#123d5c"/>
          <g transform="translate(${farX[0]} ${farBase}) scale(${farScale})">${towerFar}</g>
          <g transform="translate(${farX[1]} ${farBase}) scale(${farScale})">${towerFar}</g>
          <path d="${farWires}" fill="none" stroke="#1f4a6c" stroke-width=".6"/>
          <path d="M98 205V194C128 189 150 192 178 190S230 185 258 190S318 196 346 191S384 190 402 194V205Z" fill="#0c2e49"/>
          <path d="${forestMid}" fill="#081f34"/>
          <ellipse cx="250" cy="203" rx="96" ry="6" fill="#02070d" opacity=".55"/>
          <g transform="translate(250 204)">${tower}</g>
          <path d="${nearWires}" fill="none" stroke="#030a13" stroke-width="1.5" stroke-linecap="round" transform="translate(0 .7)" opacity=".7"/>
          <path d="${nearWires}" fill="none" stroke="#4a6578" stroke-width="1.1" stroke-linecap="round"/>
          <path d="${nearWires}" fill="none" stroke="#b6dcf2" stroke-opacity=".5" stroke-width=".4" stroke-linecap="round" transform="translate(0 -.5)"/>
          <path d="M98 205V200C140 197 190 201 250 199S360 197 402 201V205Z" fill="url(#${id('ground')})"/>
          <circle class="tower-beacon" cx="250" cy="57" r="2.6" fill="#ff3b5c"/>
          <rect x="90" y="50" width="320" height="156" fill="url(#${id('vignette')})"/>
        </g>
        <path d="M${250 - R} 205A${R} ${R} 0 0 1 ${250 + R} 205" fill="none" stroke="#9adcff" stroke-opacity=".32" stroke-width="1.4"/>
        <path d="M${250 - R + 2} 205A${R - 2} ${R - 2} 0 0 1 ${250 + R - 2} 205" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/>
      </g>`;
    }
    _houseLighting(status = this._displayStatus()) {
      // ESP silent -> nothing can be confirmed: dark inside and out. PZEM silent -> dark street only.
      const interiorOff = status.esp === 'off';
      const exteriorOff = status.esp === 'off' || (status.esp === 'on' && !status.pzemOnline);
      return { interiorOff, exteriorOff };
    }
    _houseArt(status = this._displayStatus()) {
      const light = this._houseLighting(status);
      return `<div class="house-scene${light.interiorOff ? ' interior-off' : ''}${light.exteriorOff ? ' exterior-off' : ''}" data-role="house-scene"><img class="house-base" src="${HOUSE_IMAGE}" alt="" draggable="false"/>${HOUSE_FX}</div>`;
    }
    _heroMetric(key, icon, digits) {
      const value = this._num(key);
      const display = value === null ? this._escape(this._formatted(key, digits)) : value.toLocaleString(this._locale(), { maximumFractionDigits: digits });
      const unit = this._unit(key);
      const extraClass = key === 'power_factor' ? 'pf' : key;
      const range = METRIC_RANGE[key];
      const minDigits = range ? (range.minDigits ?? range.digits) : 0;
      const maxDigits = range ? (range.maxDigits ?? range.digits) : 0;
      const rangeHtml = range ? `<div class="metric-range" data-role="metric-range"><span>${this._escape(this._t('stat_min'))} <b data-value-key="${range.min}" data-value-digits="${minDigits}">${this._escape(this._formatted(range.min, minDigits))}</b></span><span>${this._escape(this._t('stat_max'))} <b data-value-key="${range.max}" data-value-digits="${maxDigits}">${this._escape(this._formatted(range.max, maxDigits))}</b></span></div>` : '';
      return `<div class="card metric ${extraClass}">${this._metricInfoButton(key)}<div class="metric-icon">${this._svg(icon)}</div><div class="metric-value${value === null ? ' empty' : ''}" data-metric-key="${key}" data-metric-digits="${digits}"><span data-role="metric-number">${display}</span><span class="unit" data-role="metric-unit" style="${unit ? '' : 'display:none'}">${this._escape(unit)}</span></div><div class="metric-label">${this._escape(this._t(key === 'power_factor' ? 'pf' : key))}</div>${rangeHtml}</div>`;
    }

    _chart() {
      const labels = ['hour', 'day', 'week', 'month'];
      const buttons = labels.map((period) => `<button class="period-button ${this._historyRange === period ? 'active' : ''}" data-period="${period}" aria-pressed="${this._historyRange === period}">${this._escape(this._t(period))}</button>`).join('');
      const metricButtons = ['voltage', 'power', 'frequency'].map((metric) => `<button class="period-button ${this._chartMetric === metric ? 'active' : ''}" data-metric="${metric}" aria-pressed="${this._chartMetric === metric}">${this._escape(this._t(metric))}</button>`).join('');
      const chartSvg = this._chartSvg();
      return `<section class="card chart-card detailed-chart"><div class="chart-head"><h2><span class="chart-icon">${this._svg('chart')}</span>${this._escape(this._t('chart_title'))}</h2><div class="periods chart-metric-periods" role="group" aria-label="${this._escape(this._t('chart_title'))}">${metricButtons}</div><div class="periods chart-range-periods" role="group" aria-label="${this._escape(this._t('hour'))}">${buttons}${this._chartDateRangeHtml()}</div></div><div class="chart-stats" data-role="chart-stats">${this._chartStatsHtml()}</div><div class="chart-plot" data-role="chart-plot">${chartSvg}${this._chartZoomActionsHtml()}</div>${this._chartScrubberHtml()}${this._chartReadingsHtml()}${this._chartRangeSummaryHtml()}</section>`;
    }

    _readStatsStart() {
      const raw = this._state('stats_start')?.state;
      if (!raw || raw === 'unknown' || raw === 'unavailable') return null;
      const value = Number.isFinite(Number(raw)) ? Number(raw) : Date.parse(raw);
      return Number.isFinite(value) && value > 0 && value < Date.now() ? value : null;
    }

    async _writeStatsStart(value) {
      const helper = this._state('stats_start');
      if (!helper || helper.state === 'unavailable' || typeof this._hass?.callService !== 'function') return false;
      try {
        await this._hass.callService('input_text', 'set_value', {
          entity_id: this._entity('stats_start'),
          value: value === null ? '' : new Date(value).toISOString(),
        });
        return true;
      } catch (_error) {
        return false;
      }
    }

    _hasStatsStartHelper() {
      const helper = this._state('stats_start');
      return Boolean(helper);
    }

    // Older card versions kept the date in the browser; move it into the helper so it survives updates.
    _legacyStatsStart() {
      try {
        const raw = window.localStorage?.getItem(`grid-monitor-card:stats-start:${this._config?.prefix || 'grid_monitor'}`);
        const value = Number(raw);
        return raw && Number.isFinite(value) && value > 0 && value < Date.now() ? value : null;
      } catch (_error) {
        return null;
      }
    }

    _dropLegacyStatsStart() {
      try { window.localStorage?.removeItem(`grid-monitor-card:stats-start:${this._config?.prefix || 'grid_monitor'}`); } catch (_error) { /* ignore */ }
    }

    _migrateStatsStart(allowLegacy) {
      if (this._readStatsStart() !== null) return;
      const helper = this._state('stats_start');
      const helperReady = Boolean(helper) && helper.state !== 'unavailable';
      let candidate = Number.isFinite(this._statsStart) && this._statsNeedsPersist ? this._statsStart : null;
      if (candidate === null && allowLegacy) {
        candidate = this._legacyStatsStart();
        // Keep using the old browser value even while the helper is missing; it moves into the helper once that exists.
        if (candidate !== null) { this._statsStart = candidate; this._statsNeedsPersist = true; }
      }
      if (!Number.isFinite(candidate) || !helperReady) return;
      this._writeStatsStart(candidate).then((saved) => {
        if (!saved) return;
        this._statsNeedsPersist = false;
        this._dropLegacyStatsStart();
        if (this.shadowRoot?.querySelector) this._updateStatsControls();
      });
    }

    _canCreateStatsStartHelper() {
      return !this._hasStatsStartHelper()
        && !this._statsHelperCreated
        && this._entity('stats_start') === DEFAULTS.stats_start;
    }

    async _createStatsStartHelper() {
      if (!this._canCreateStatsStartHelper() || this._statsHelperCreating) return false;
      this._statsHelperCreating = true;
      if (this.shadowRoot?.querySelector) this._updateStatsControls();
      try {
        const confirmed = await this._showDialog({
          title: this._t('dialog_confirm_title'),
          message: this._t('stats_create_helper_confirm'),
          confirm: true,
        });
        if (!confirmed) return false;
        if (typeof this._hass?.callWS !== 'function') throw new Error('Home Assistant WebSocket API is unavailable');
        await this._hass.callWS({
          type: 'input_text/create',
          name: 'Grid Monitor Statistics Start',
          min: 0,
          max: 32,
          icon: 'mdi:calendar-clock',
        });
        this._statsHelperCreated = true;
        await this._showDialog({ title: this._t('stats_title'), message: this._t('stats_helper_created') });
        return true;
      } catch (_error) {
        await this._showDialog({ title: this._t('dialog_error_title'), message: this._t('stats_helper_error') });
        return false;
      } finally {
        this._statsHelperCreating = false;
        if (this.shadowRoot?.querySelector) this._updateStatsControls();
      }
    }

    _statsStartLabel() {
      if (!Number.isFinite(this._statsStart)) return '';
      const when = new Date(this._statsStart);
      const time = when.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', hour12: false });
      if (when.toDateString() === new Date().toDateString()) return time;
      return `${when.toLocaleDateString(this._locale(), { day: '2-digit', month: '2-digit' })} ${time}`;
    }

    _statsStartFullLabel() {
      if (!Number.isFinite(this._statsStart)) return '';
      return new Date(this._statsStart).toLocaleString(this._locale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
    }

    _statsNote() {
      return '';
    }

    _panelHistoryEntityIds() {
      const states = this._hass?.states;
      if (!states) return [];
      const ids = new Set();
      for (const key of Object.keys(ALIAS_SUFFIXES)) {
        const entityId = this._entity(key);
        const domain = entityId.split('.')[0];
        if ((domain === 'sensor' || domain === 'binary_sensor') && states[entityId]) ids.add(entityId);
      }
      return [...ids].sort();
    }

    _historyCleanupActions() {
      const entityIds = this._panelHistoryEntityIds();
      const sensorIds = entityIds.filter((entityId) => entityId.startsWith('sensor.'));
      const disabled = this._historyDeleteInProgress ? 'disabled' : '';
      const button = (kind, labelKey, icon, count) => `<button class="action-button danger" type="button" data-history-delete="${kind}" ${!count || disabled}><span>${this._svg(icon)}</span>${this._escape(this._t(labelKey))}</button>`;
      return `${button('recorder', 'history_purge_button', 'chart', entityIds.length)}${button('statistics', 'history_stats_button', 'params', sensorIds.length)}`;
    }

    _firmwareSection() {
      const open = this._firmwareOpen === true;
      return `<h2 class="subheading">${this._escape(this._t('firmware_title'))}</h2><div class="actions-section" data-role="firmware-section"><button type="button" class="actions-toggle" data-firmware-toggle aria-expanded="${open ? 'true' : 'false'}" aria-controls="grid-monitor-firmware"><span data-role="firmware-toggle-label">${this._escape(this._t(open ? 'firmware_hide' : 'firmware_show'))}</span><span class="actions-chevron" aria-hidden="true"></span></button><div class="actions-body" id="grid-monitor-firmware" data-role="firmware-body" ${open ? '' : 'hidden'}><p class="history-cleanup-hint">${this._escape(this._t('firmware_hint'))}</p><div class="firmware-tools"><button type="button" class="action-button" data-firmware-select>${this._escape(this._t('firmware_select'))}</button><button type="button" class="action-button" data-firmware-copy>${this._escape(this._t('firmware_copy'))}</button><button type="button" class="action-button" data-firmware-download>${this._escape(this._t('firmware_download'))}</button><button type="button" class="action-button" data-firmware-reload>${this._escape(this._t('firmware_reload'))}</button></div><p class="firmware-status" data-role="firmware-status" aria-live="polite">${this._escape(this._firmwareStatus || '')}</p><textarea class="firmware-code" data-role="firmware-code" readonly spellcheck="false" wrap="off" aria-label="${this._escape(this._t('firmware_label'))}">${this._escape(this._firmwareCode || '')}</textarea></div></div>`;
    }

    _firmwareNode(role) { return this.shadowRoot?.querySelector?.(`[data-role="${role}"]`) || null; }

    _setFirmwareStatus(text) {
      this._firmwareStatus = text;
      const node = this._firmwareNode('firmware-status');
      if (node) node.textContent = text;
    }

    _setFirmwareOpen(open) {
      this._firmwareOpen = Boolean(open);
      const body = this._firmwareNode('firmware-body');
      if (body) body.hidden = !this._firmwareOpen;
      const toggle = this.shadowRoot?.querySelector?.('[data-firmware-toggle]');
      if (toggle) toggle.setAttribute('aria-expanded', String(this._firmwareOpen));
      const label = this._firmwareNode('firmware-toggle-label');
      if (label) label.textContent = this._t(this._firmwareOpen ? 'firmware_hide' : 'firmware_show');
    }

    async _toggleFirmware() {
      if (this._firmwareOpen) { this._setFirmwareOpen(false); return; }
      const confirmed = await this._showDialog({
        title: this._t('firmware_warning_title'),
        message: this._t('firmware_warning'),
        confirm: true,
        confirmLabel: this._t('firmware_open'),
      });
      if (!confirmed) return;
      this._setFirmwareOpen(true);
      if (!this._firmwareCode) this._loadFirmware();
    }

    async _loadFirmware() {
      if (this._firmwareLoading) return;
      this._firmwareLoading = true;
      this._setFirmwareStatus(this._t('firmware_loading'));
      try {
        const response = await fetch(FIRMWARE_URL, { cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const text = await response.text();
        if (!/^esphome:/m.test(text)) throw new Error('Unexpected content');
        this._firmwareCode = text;
        const area = this._firmwareNode('firmware-code');
        if (area) area.value = text;
        this._setFirmwareStatus(this._t('firmware_loaded'));
      } catch (_error) {
        this._setFirmwareStatus(this._t('firmware_error'));
      } finally {
        this._firmwareLoading = false;
      }
    }

    _selectFirmware() {
      const area = this._firmwareNode('firmware-code');
      if (!area || !area.value) return false;
      area.focus({ preventScroll: true });
      area.select();
      area.setSelectionRange(0, area.value.length);
      return true;
    }

    async _copyFirmware() {
      if (!this._selectFirmware()) return;
      const area = this._firmwareNode('firmware-code');
      let copied = false;
      try {
        if (navigator.clipboard?.writeText && window.isSecureContext) {
          await navigator.clipboard.writeText(area.value);
          copied = true;
        }
      } catch (_error) { copied = false; }
      if (!copied) {
        try { copied = document.execCommand('copy'); } catch (_error) { copied = false; }
      }
      this._setFirmwareStatus(this._t(copied ? 'firmware_copied' : 'firmware_copy_failed'));
    }
    _downloadFirmware() {
      const code = this._firmwareCode || this._firmwareNode('firmware-code')?.value;
      if (!code) {
        this._setFirmwareStatus(this._t('firmware_error'));
        return;
      }
      try {
        const blob = new Blob([code], { type: 'text/yaml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'grid-monitor.yaml';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        this._setFirmwareStatus(this._t('firmware_downloaded'));
      } catch (_error) {
        this._setFirmwareStatus(this._t('firmware_download_failed'));
      }
    }

    _setActionsOpen(open) {
      this._actionsOpen = Boolean(open);
      const root = this.shadowRoot;
      const body = root?.querySelector?.('[data-role="actions-body"]');
      if (body) body.hidden = !this._actionsOpen;
      const toggle = root?.querySelector?.('[data-actions-toggle]');
      if (toggle) toggle.setAttribute('aria-expanded', String(this._actionsOpen));
      const label = root?.querySelector?.('[data-role="actions-toggle-label"]');
      if (label) label.textContent = this._t(this._actionsOpen ? 'actions_hide' : 'actions_show');
    }

    async _toggleActions() {
      if (this._actionsOpen) { this._setActionsOpen(false); return false; }
      const confirmed = await this._showDialog({
        title: this._t('actions_warning_title'),
        message: this._t('actions_warning'),
        confirm: true,
        confirmLabel: this._t('actions_open'),
      });
      if (confirmed) this._setActionsOpen(true);
      return Boolean(confirmed);
    }

    // Drops cached history after a deletion so charts and min/max reload instead of showing removed data.
    _resetHistoryCaches() {
      this._statsExtremes = null;
      this._statsExtremesKey = '';
      this._statsExtremesAt = 0;
      this._statsExtremesToken = '';
      this._statsExtremesCursor = NaN;
      this._statsExtremesRequest += 1;
      this._statsExtremesLoading = false;
      this._historyRequest += 1;
      this._historyLoading = false;
      this._voltageHistoryRequest += 1;
      this._voltageHistoryLoading = false;
      this._powerHistoryRequest += 1;
      this._powerHistoryLoading = false;
      this._historyKey = '';
      this._history = [];
      this._voltageHistoryKey = '';
      this._voltageHistory = [];
      this._powerHistoryKey = '';
      this._powerHistory = [];
      this._clearEnergyHistory();
      this._applyStatsExtremes();
      this._ensureStatsExtremes();
      this._ensureHistory();
      if (this._activeTab === 'energy') {
        this._refreshEnergyCharts();
        this._ensureEnergyHistory();
      }
    }

    _updateHistoryCleanupControls() {
      const entityIds = this._panelHistoryEntityIds();
      const sensorIds = entityIds.filter((entityId) => entityId.startsWith('sensor.'));
      for (const [kind, count] of [['recorder', entityIds.length], ['statistics', sensorIds.length]]) {
        const button = this.shadowRoot?.querySelector(`[data-history-delete="${kind}"]`);
        if (button) button.disabled = Boolean(this._historyDeleteInProgress) || count === 0;
      }
    }

    async _deletePanelHistory(kind) {
      if (!['recorder', 'statistics'].includes(kind) || this._historyDeleteInProgress) return false;
      const entityIds = this._panelHistoryEntityIds();
      const targets = kind === 'statistics' ? entityIds.filter((entityId) => entityId.startsWith('sensor.')) : entityIds;
      if (!targets.length) {
        await this._showDialog({ title: this._t('dialog_error_title'), message: this._t('history_delete_empty') });
        return false;
      }

      this._historyDeleteInProgress = kind;
      this._updateHistoryCleanupControls();
      try {
        const isStatistics = kind === 'statistics';
        const prompt = this._t(isStatistics ? 'history_stats_confirm' : 'history_purge_confirm').replace('{count}', String(targets.length));
        const confirmed = await this._showDialog({
          title: this._t('dialog_confirm_title'),
          message: prompt,
          confirm: true,
        });
        if (!confirmed) return false;
        if (isStatistics) {
          if (typeof this._hass?.callWS !== 'function') throw new Error('Home Assistant WebSocket API is unavailable');
          await this._hass.callWS({ type: 'recorder/clear_statistics', statistic_ids: targets });
        } else {
          if (typeof this._hass?.callService !== 'function') throw new Error('Home Assistant service API is unavailable');
          await this._hass.callService('recorder', 'purge_entities', { entity_id: targets, keep_days: 0 });
        }
        const complete = this._t(isStatistics ? 'history_stats_done' : 'history_purge_done').replace('{count}', String(targets.length));
        try { this._resetHistoryCaches(); } catch (_error) { /* the deletion itself succeeded */ }
        if (typeof setTimeout === 'function') setTimeout(() => { try { if (this.isConnected) this._resetHistoryCaches(); } catch (_error) { /* ignore */ } }, 4000);
        await this._showDialog({ title: this._t('history_cleanup_title'), message: complete });
        return true;
      } catch (_error) {
        await this._showDialog({ title: this._t('dialog_error_title'), message: this._t('history_delete_error') });
        return false;
      } finally {
        this._historyDeleteInProgress = false;
        this._updateHistoryCleanupControls();
      }
    }

    _statsStartSetting() {
      const active = Number.isFinite(this._statsStart);
      const hint = active ? `${this._t('stats_active')} ${this._statsStartFullLabel()}` : this._t('stats_hint');
      const createButton = this._canCreateStatsStartHelper() ? `<button class="save-button stats-start-create" type="button" data-stats-helper-create ${this._statsHelperCreating ? 'disabled' : ''}>${this._escape(this._t('stats_create_helper'))}</button>` : '';
      return `<h2 class="subheading">${this._escape(this._t('stats_title'))}</h2><div class="detail stats-start" data-role="stats-start"><label><span>${this._escape(this._t('stats_start_label'))}</span><div class="stats-start-controls"><input type="datetime-local" data-stats-start-input max="${this._formatDateTimeInput(Date.now())}" value="${active ? this._formatDateTimeInput(this._statsStart) : ''}"><button class="save-button" type="button" data-stats-start-apply>${this._escape(this._t('stats_apply'))}</button><button class="save-button ghost" type="button" data-stats-start-clear data-role="stats-start-clear" ${active ? '' : 'disabled'}>${this._escape(this._t('stats_clear'))}</button></div></label><p class="stats-start-hint" data-role="stats-start-hint">${this._escape(hint)}</p><p class="stats-start-sync" data-role="stats-start-sync">${this._escape(this._statsSyncText())}</p>${createButton}<p class="stats-start-error" role="alert" data-role="stats-start-error"></p></div>`;
    }

    _statsSyncText() {
      const ready = this._state('stats_start') && !['unknown', 'unavailable'].includes(this._raw('stats_start'));
      return this._t(ready ? 'stats_sync_saved' : 'stats_sync_missing');
    }

    _updateStatsControls() {
      const active = Number.isFinite(this._statsStart);
      const input = this.shadowRoot.querySelector('[data-stats-start-input]');
      if (input) input.value = active ? this._formatDateTimeInput(this._statsStart) : '';
      const clear = this.shadowRoot.querySelector('[data-role="stats-start-clear"]');
      if (clear) clear.disabled = !active;
      const hint = this.shadowRoot.querySelector('[data-role="stats-start-hint"]');
      if (hint) hint.textContent = active ? `${this._t('stats_active')} ${this._statsStartFullLabel()}` : this._t('stats_hint');
      const error = this.shadowRoot.querySelector('[data-role="stats-start-error"]');
      if (error) error.textContent = '';
      const sync = this.shadowRoot.querySelector('[data-role="stats-start-sync"]');
      if (sync) sync.textContent = this._statsSyncText();
      const createHelper = this.shadowRoot.querySelector('[data-stats-helper-create]');
      if (createHelper) {
        createHelper.hidden = !this._canCreateStatsStartHelper();
        createHelper.disabled = Boolean(this._statsHelperCreating);
      }
    }

    _applyStatsStartInput() {
      const input = this.shadowRoot.querySelector('[data-stats-start-input]');
      const value = input?.value ? new Date(input.value).getTime() : NaN;
      const error = this.shadowRoot.querySelector('[data-role="stats-start-error"]');
      if (!Number.isFinite(value) || value >= Date.now()) {
        if (error) error.textContent = this._t('stats_error');
        return;
      }
      this._setStatsStart(value);
    }

    _setStatsStart(value, persist = true) {
      this._statsStart = value;
      if (persist) this._dropLegacyStatsStart();
      if (persist) this._writeStatsStart(value).then((saved) => {
        this._statsNeedsPersist = !saved && value !== null;
        const sync = this.shadowRoot.querySelector('[data-role="stats-start-sync"]');
        if (sync) sync.textContent = this._t(saved ? 'stats_sync_saved' : 'stats_sync_missing');
      });
      this._statsExtremes = null;
      this._statsExtremesKey = '';
      this._statsExtremesAt = 0;
      this._statsExtremesToken = '';
      this._statsExtremesCursor = NaN;
      this._outageStats = null;
      this._statsExtremesRequest += 1;
      this._statsExtremesLoading = false;
      this._clearChartScrub();
      this._historyRequest += 1;
      this._historyLoading = false;
      this._voltageHistoryRequest += 1;
      this._voltageHistoryLoading = false;
      this._powerHistoryRequest += 1;
      this._powerHistoryLoading = false;
      this._historyKey = '';
      this._history = [];
      this._voltageHistoryKey = '';
      this._voltageHistory = [];
      this._powerHistoryKey = '';
      this._powerHistory = [];
      this._clearEnergyHistory();
      if (value !== null) {
        this._historyCustomRange = null;
        if (this._historyRange === 'since') {
          this._historyRange = 'day';
          this._historyReturnRange = 'day';
        }
      } else {
        if (this._historyRange === 'since') this._historyRange = 'hour';
        if (this._historyReturnRange === 'since') this._historyReturnRange = 'hour';
      }
      this._updateStatsControls();
      this._applyStatsExtremes();
      this._ensureStatsExtremes();
      this._ensureHistory();
      this._energySelectedBar = null;
      if (this._activeTab === 'energy') {
        this._refreshEnergyCharts();
        this._ensureEnergyHistory();
      }
    }

    _statsExtremesCacheToken() {
      return !Number.isFinite(this._statsStart) ? '' : `${Math.round(this._statsStart)}:${STATS_METRIC_KEYS.map((key) => this._entity(key)).join(',')}`;
    }

    _ensureStatsExtremes() {
      if (this._chartZoomDrag || this._chartPan || !this._hass || !this._config || !Number.isFinite(this._statsStart) || !this._isActive()) return;
      const token = this._statsExtremesCacheToken();
      if (this._statsExtremesLoading && this._statsExtremesToken === token) return;
      if (token === this._statsExtremesKey && Date.now() - this._statsExtremesAt < 60000) return;
      this._loadStatsExtremes(token);
    }

    // PZEM outage statistics come from Home Assistant history, so they survive ESP reboots and reflashing.
    _outageWindowStart() {
      if (Number.isFinite(this._statsStart)) return this._statsStart;
      const midnight = new Date();
      midnight.setHours(0, 0, 0, 0);
      return midnight.getTime();
    }

    _computeOutageStats(response, start, end) {
      const items = (Array.isArray(response?.[0]) ? response[0] : [])
        .map((item) => ({ t: new Date(item.last_changed || item.last_updated).getTime(), off: item.state === 'off' }))
        .filter((item) => Number.isFinite(item.t))
        .sort((a, b) => a.t - b.t);
      let count = 0;
      let total = 0;
      let last = 0;
      let outageFrom = null;
      const close = (to, completed) => {
        const from = Math.max(outageFrom, start);
        const duration = Math.max(0, Math.min(to, end) - from);
        total += duration;
        if (completed && duration > 0) last = duration;
        outageFrom = null;
      };
      items.forEach((item) => {
        if (item.off && outageFrom === null) { outageFrom = item.t; count += 1; }
        else if (!item.off && outageFrom !== null) close(item.t, true);
      });
      if (outageFrom !== null) close(end, false);
      return { count, total: Math.round(total / 1000), last: Math.round(last / 1000) };
    }

    _outageDisplay(key) {
      const stats = this._outageStats;
      if (!stats?.ok) return null;
      if (key === 'inverter_events') return stats.count.toLocaleString(this._locale());
      if (key === 'last_inverter_duration') return this._formatDuration(stats.last);
      if (key === 'total_inverter_time') return this._formatDuration(stats.total);
      return null;
    }

    _outageScopeLabel() {
      return Number.isFinite(this._statsStart) ? `${this._t('outage_scope_since')} ${this._statsStartLabel()}` : this._t('outage_scope_today');
    }

    _ensureOutageStats() {
      if (!this._hass || !this._config || this._activeTab !== 'params' || !this._isActive()) return;
      const entityId = this._entity('mains');
      if (!entityId || !this._hass.states?.[entityId]) return;
      const start = this._outageWindowStart();
      const token = `${Math.round(start)}:${entityId}`;
      const stats = this._outageStats;
      if (this._outageLoading) return;
      if (stats && stats.token === token && Date.now() - stats.at < 60000) return;
      this._loadOutageStats(token, entityId, start);
    }

    async _loadOutageStats(token, entityId, start) {
      const hass = this._hass;
      if (typeof hass?.callApi !== 'function') return;
      this._outageLoading = true;
      const request = (this._outageRequest = (this._outageRequest || 0) + 1);
      const end = Date.now();
      try {
        const path = `history/period/${encodeURIComponent(new Date(start).toISOString())}?filter_entity_id=${encodeURIComponent(entityId)}&end_time=${encodeURIComponent(new Date(end).toISOString())}&minimal_response&no_attributes`;
        const response = await hass.callApi('GET', path);
        if (request !== this._outageRequest) return;
        const hasData = Array.isArray(response?.[0]) && response[0].length > 0;
        this._outageStats = hasData ? { ...this._computeOutageStats(response, start, end), ok: true, token, at: Date.now() } : { ok: false, token, at: Date.now() };
      } catch (_error) {
        if (request === this._outageRequest) this._outageStats = { ok: false, token, at: Date.now() };
      } finally {
        if (request === this._outageRequest) {
          this._outageLoading = false;
          this._updateValueBindings(new Set(['inverter_events', 'last_inverter_duration', 'total_inverter_time']));
          const scope = this.shadowRoot?.querySelector('[data-role="outage-scope"]');
          if (scope) scope.textContent = this._outageStats?.ok ? this._outageScopeLabel() : '';
        }
      }
    }

    _computeStatsExtremes(response) {
      const result = {};
      const series = Array.isArray(response) ? response : [];
      const byEntity = new Map(STATS_METRIC_KEYS.map((key) => [this._entity(key), key]));
      const ordered = series.length === STATS_METRIC_KEYS.length;
      const statsStart = Number.isFinite(this._statsStart) ? this._statsStart : null;
      series.forEach((items, index) => {
        if (!Array.isArray(items) || !items.length) return;
        const key = byEntity.get(items[0]?.entity_id) ?? (ordered ? STATS_METRIC_KEYS[index] : undefined);
        if (!key) return;
        const { plausible: [lowest, highest], positiveMin } = STATS_METRICS[key];
        let min = null;
        let max = null;
        items.forEach((item, itemIdx) => {
          const value = item?.state === '' || item?.state === null || item?.state === undefined ? NaN : Number(item.state);
          if (!Number.isFinite(value) || value < lowest || value > highest) return;
          if (statsStart !== null) {
            const itemTime = new Date(item.last_changed || item.last_updated).getTime();
            if (Number.isFinite(itemTime) && itemTime < statsStart) {
              const nextItem = items[itemIdx + 1];
              const nextTime = nextItem ? new Date(nextItem.last_changed || nextItem.last_updated).getTime() : NaN;
              if (Number.isFinite(nextTime) && nextTime <= statsStart) return;
            }
          }
          if (max === null || value > max) max = value;
          if ((!positiveMin || value > 0) && (min === null || value < min)) min = value;
        });
        result[key] = { min, max };
      });
      return result;
    }

    _mergeStatsExtremes(previous, fresh) {
      const merged = { ...(previous || {}) };
      Object.entries(fresh || {}).forEach(([key, next]) => {
        const known = merged[key];
        if (!known) { merged[key] = next; return; }
        const lower = (a, b) => (a === null ? b : b === null ? a : Math.min(a, b));
        const upper = (a, b) => (a === null ? b : b === null ? a : Math.max(a, b));
        merged[key] = { min: lower(known.min, next.min), max: upper(known.max, next.max) };
      });
      return merged;
    }

    // The first load reads everything since the statistics start. Later refreshes read only what
    // is new (with a small overlap for late recorder writes) and merge it into the known extremes.
    async _loadStatsExtremes(token) {
      if (!this._hass || !Number.isFinite(this._statsStart)) return;
      const hass = this._hass;
      const request = ++this._statsExtremesRequest;
      this._statsExtremesLoading = true;
      this._statsExtremesToken = token;
      const end = new Date();
      const incremental = token === this._statsExtremesKey && Boolean(this._statsExtremes) && Number.isFinite(this._statsExtremesCursor);
      const start = new Date(incremental ? Math.max(this._statsStart, this._statsExtremesCursor - STATS_REFRESH_OVERLAP_MS) : this._statsStart);
      try {
        if (typeof hass.callApi !== 'function') throw new Error('History API unavailable');
        const ids = STATS_METRIC_KEYS.map((key) => encodeURIComponent(this._entity(key))).join(',');
        const path = `history/period/${encodeURIComponent(start.toISOString())}?filter_entity_id=${ids}&end_time=${encodeURIComponent(end.toISOString())}&minimal_response&no_attributes`;
        const response = await hass.callApi('GET', path);
        if (request !== this._statsExtremesRequest) return;
        const fresh = this._computeStatsExtremes(response);
        this._statsExtremes = incremental ? this._mergeStatsExtremes(this._statsExtremes, fresh) : fresh;
        this._statsExtremesCursor = end.getTime();
      } catch (_error) {
        if (request !== this._statsExtremesRequest) return;
        if (!incremental) {
          this._statsExtremes = {};
          this._statsExtremesCursor = NaN;
        }
      } finally {
        if (request === this._statsExtremesRequest) {
          this._statsExtremesKey = token;
          this._statsExtremesAt = Date.now();
          this._statsExtremesLoading = false;
          this._applyStatsExtremes();
        }
      }
    }

    _applyStatsExtremes() {
      if (this._chartZoomDrag || this._chartPan) {
        this._statsExtremesApplyPending = true;
        return;
      }
      this._statsExtremesApplyPending = false;
      this._updateValueBindings(new Set(Object.keys(STATS_OVERRIDES)));
      if (this._activeTab === 'params') this._updateRange();
    }

    _formatDateTimeInput(timestamp) {
      if (!Number.isFinite(timestamp)) return '';
      const when = new Date(timestamp);
      return new Date(timestamp - when.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    }

    _formatDateInput(timestamp) {
      if (!Number.isFinite(timestamp)) return '';
      const when = new Date(timestamp);
      return new Date(timestamp - when.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    }

    // The statistics start from the settings is the earliest moment either period picker accepts.
    _chartDateRangeMin() {
      return Number.isFinite(this._statsStart) ? this._formatDateInput(this._statsStart) : '';
    }

    _chartDateRangeMax() {
      return this._formatDateInput(Date.now());
    }

    _clampChartDateInput(input) {
      const min = this._chartDateRangeMin();
      const max = this._chartDateRangeMax();
      if (input?.value && min && input.value < min) input.value = min;
      if (input?.value && max && input.value > max) input.value = max;
    }

    _chartDateInput(scope, field) {
      const isEnergy = scope === 'energy';
      const selector = field === 'start'
        ? (isEnergy ? '[data-energy-chart-date-start]' : '[data-chart-date-start]')
        : (isEnergy ? '[data-energy-chart-date-end]' : '[data-chart-date-end]');
      return this.shadowRoot?.querySelector(selector) || null;
    }

    _formatChartDateLabel(value) {
      if (!value) return '';
      const date = new Date(`${value}T12:00:00`);
      if (!Number.isFinite(date.getTime())) return value;
      return date.toLocaleDateString(this._locale(), { day: 'numeric', month: 'short', year: 'numeric' });
    }

    _chartCalendarLimits() {
      return { min: this._chartDateRangeMin(), max: this._chartDateRangeMax() };
    }

    _chartCalendarContentHtml(scope, monthKey) {
      const [year, month] = monthKey.split('-').map(Number);
      if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) return '';
      const limits = this._chartCalendarLimits();
      const minMonth = limits.min ? limits.min.slice(0, 7) : '';
      const maxMonth = limits.max ? limits.max.slice(0, 7) : '';
      const previous = new Date(year, month - 2, 1);
      const next = new Date(year, month, 1);
      const monthKeyFor = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const previousDisabled = Boolean(minMonth && monthKeyFor(previous) < minMonth);
      const nextDisabled = Boolean(maxMonth && monthKeyFor(next) > maxMonth);
      const title = new Date(year, month - 1, 1).toLocaleDateString(this._locale(), { month: 'long', year: 'numeric' });
      const weekdays = Array.from({ length: 7 }, (_, index) => new Date(Date.UTC(2024, 0, 1 + index))
        .toLocaleDateString(this._locale(), { weekday: 'short' }));
      const state = this._chartCalendarState;
      const start = state?.scope === scope ? state.start : '';
      const end = state?.scope === scope ? state.end : '';
      const today = this._formatDateInput(Date.now());
      const first = new Date(year, month - 1, 1);
      const mondayOffset = (first.getDay() + 6) % 7;
      const gridStart = new Date(year, month - 1, 1 - mondayOffset);
      const days = Array.from({ length: 42 }, (_, index) => {
        const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
        const key = this._formatDateInput(date.getTime());
        const disabled = (limits.min && key < limits.min) || (limits.max && key > limits.max);
        const isStart = key === start;
        const isEnd = Boolean(end) && key === end;
        const inRange = Boolean(start && end && key > start && key < end);
        const classes = [
          'chart-calendar-day', date.getMonth() !== month - 1 ? 'outside-month' : '',
          isStart || isEnd ? 'selected' : '', isStart ? 'range-start' : '', isEnd ? 'range-end' : '',
          isStart && isEnd ? 'single-day' : '', inRange ? 'in-range' : '', key === today ? 'today' : '', disabled ? 'is-disabled' : '',
        ].filter(Boolean).join(' ');
        const label = date.toLocaleDateString(this._locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        return `<button type="button" class="${classes}" data-chart-calendar-day="${key}" data-chart-scope="${scope}" aria-label="${this._escape(label)}" aria-pressed="${isStart || isEnd}"${key === today ? ' aria-current="date"' : ''}${disabled ? ' disabled aria-disabled="true"' : ''}>${date.getDate()}</button>`;
      }).join('');
      return `<div class="chart-calendar-heading"><button type="button" class="chart-calendar-nav" data-chart-calendar-nav="-1" data-chart-scope="${scope}" aria-label="${this._escape(this._t('chart_calendar_previous'))}"${previousDisabled ? ' disabled' : ''}>‹</button><strong>${this._escape(title)}</strong><button type="button" class="chart-calendar-nav" data-chart-calendar-nav="1" data-chart-scope="${scope}" aria-label="${this._escape(this._t('chart_calendar_next'))}"${nextDisabled ? ' disabled' : ''}>›</button></div><div class="chart-calendar-weekdays" aria-hidden="true">${weekdays.map((day) => `<span>${this._escape(day)}</span>`).join('')}</div><div class="chart-calendar-days">${days}</div>`;
    }

    _updateChartDateRangeSummary(scope, start, end) {
      const panel = this.shadowRoot.querySelector(`.chart-date-range-panel[data-range-scope="${scope}"]`);
      const summary = panel?.querySelector('[data-chart-date-summary]');
      if (!summary) return;
      const parts = [];
      if (start) parts.push(`${this._t('chart_from')}: ${this._formatChartDateLabel(start)}`);
      if (end) parts.push(`${this._t('chart_to')}: ${this._formatChartDateLabel(end)}`);
      summary.textContent = parts.join(' · ');
    }

    _updateChartDateRangeDraft(scope) {
      const state = this._chartCalendarState;
      if (!state || state.scope !== scope) return;
      const startInput = this._chartDateInput(scope, 'start');
      const endInput = this._chartDateInput(scope, 'end');
      if (startInput) startInput.value = state.start;
      if (endInput) endInput.value = state.end;
      this._updateChartDateRangeSummary(scope, state.start, state.end);
      const panel = this.shadowRoot.querySelector(`.chart-date-range-panel[data-range-scope="${scope}"]`);
      const apply = panel?.querySelector('[data-chart-date-apply]');
      if (apply) apply.disabled = !(state.start && state.end);
    }

    _renderChartDateCalendar() {
      const state = this._chartCalendarState;
      if (!state) return;
      const panel = this.shadowRoot.querySelector(`.chart-date-range-panel[data-range-scope="${state.scope}"]`);
      const calendar = panel?.querySelector('[data-chart-calendar]');
      if (!calendar) return;
      calendar.innerHTML = this._chartCalendarContentHtml(state.scope, state.month);
      calendar.hidden = false;
      this._updateChartDateRangeDraft(state.scope);
      const trigger = this.shadowRoot.querySelector(`[data-chart-date-toggle][data-chart-scope="${state.scope}"]`);
      this._positionChartDateRangePopover(trigger, panel);
    }

    _openChartDateCalendar(scope) {
      if (!['params', 'energy'].includes(scope)) return;
      const panel = this.shadowRoot.querySelector(`.chart-date-range-panel[data-range-scope="${scope}"]`);
      const startInput = this._chartDateInput(scope, 'start');
      const endInput = this._chartDateInput(scope, 'end');
      if (!panel || !startInput || !endInput) return;
      const month = this._chartDateRangeMax().slice(0, 7);
      this._chartCalendarState = { scope, month, start: '', end: '' };
      const error = panel.querySelector('[data-role="chart-date-error"]');
      if (error) error.textContent = '';
      this._updateChartDateRangeDraft(scope);
      this._renderChartDateCalendar();
    }

    _closeChartCalendar(scope = null) {
      const state = this._chartCalendarState;
      if (!state || (scope && state.scope !== scope)) return;
      const panel = this.shadowRoot.querySelector(`.chart-date-range-panel[data-range-scope="${state.scope}"]`);
      const calendar = panel?.querySelector('[data-chart-calendar]');
      if (calendar) { calendar.hidden = true; calendar.innerHTML = ''; }
      this._chartCalendarState = null;
    }

    _chartDateEventInsidePicker(event) {
      const path = typeof event?.composedPath === 'function' ? event.composedPath() : [event?.target];
      const matches = (selector) => path.some((node) => node?.matches?.(selector))
        || Boolean(event?.target?.closest?.(selector));
      return matches('.chart-date-range-panel') || matches('[data-chart-date-toggle]');
    }

    _handleChartDateDocumentPointerDown(event) {
      if (!this._chartCalendarState || this._chartDateEventInsidePicker(event)) return;
      this._closeChartDateRangePopover();
    }

    _handleChartDateDocumentScroll() {
      if (this._chartCalendarState) this._closeChartDateRangePopover();
    }

    _handleChartDatePointerDown(event) {
      if (!this.shadowRoot || !this._chartCalendarState || this._chartDateEventInsidePicker(event)) return;
      this._closeChartDateRangePopover();
    }

    _navigateChartDateCalendar(delta, scope) {
      const state = this._chartCalendarState;
      if (!state || state.scope !== scope) return;
      const [year, month] = state.month.split('-').map(Number);
      const next = new Date(year, month - 1 + delta, 1);
      state.month = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
      this._renderChartDateCalendar();
    }

    _selectChartCalendarDate(value, scope) {
      const state = this._chartCalendarState;
      if (!state || state.scope !== scope) return;
      const limits = this._chartCalendarLimits();
      if ((limits.min && value < limits.min) || (limits.max && value > limits.max)) return;
      if (!state.start || state.end) {
        state.start = value;
        state.end = '';
      } else if (value < state.start) {
        state.end = state.start;
        state.start = value;
      } else {
        state.end = value;
      }
      state.month = value.slice(0, 7);
      this._updateChartDateRangeDraft(scope);
      this._renderChartDateCalendar();
    }

    _chartDateRangeHtml(scope = 'params') {
      const isEnergy = scope === 'energy';
      const isCustom = isEnergy ? this._energyHistoryRange === 'custom' : this._historyRange === 'custom';
      const popoverId = `${this._instanceId}-${scope}-chart-date-range`;
      const calendarId = `${this._instanceId}-${scope}-chart-date-calendar`;
      const startKey = isEnergy ? 'data-energy-chart-date-start' : 'data-chart-date-start';
      const endKey = isEnergy ? 'data-energy-chart-date-end' : 'data-chart-date-end';
      return `<div class="chart-date-range ${isCustom ? 'active' : ''}"><button type="button" class="period-button ${isCustom ? 'active' : ''}" data-chart-date-toggle data-chart-scope="${scope}" aria-controls="${popoverId}" aria-haspopup="dialog" aria-expanded="false" aria-pressed="${isCustom}">${this._escape(this._t('chart_date_range'))}</button><div class="chart-date-range-panel" id="${popoverId}" data-range-scope="${scope}" popover="auto" hidden role="dialog" aria-label="${this._escape(this._t('chart_date_range'))}"><input type="hidden" ${startKey} value=""><input type="hidden" ${endKey} value=""><div class="chart-date-summary" data-chart-date-summary aria-live="polite"></div><div class="chart-date-calendar" id="${calendarId}" data-chart-calendar hidden role="group" aria-label="${this._escape(this._t('chart_date_range'))}"></div><button type="button" class="chart-date-apply" data-chart-date-apply data-chart-scope="${scope}" disabled>${this._escape(this._t('chart_apply'))}</button><small data-role="chart-date-error" aria-live="polite"></small></div></div>`;
    }

    _closeChartDateRangePopover(panel = null) {
      const panels = panel ? [panel] : [...this.shadowRoot.querySelectorAll('.chart-date-range-panel')];
      panels.forEach((item) => {
        this._closeChartCalendar(item.dataset.rangeScope);
        try { if (item.matches(':popover-open')) item.hidePopover(); } catch (_error) {}
        item.hidden = true;
        const trigger = this.shadowRoot.querySelector(`[aria-controls="${item.id}"]`);
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      });
    }

    _positionChartDateRangePopover(trigger, panel) {
      if (!trigger || !panel) return;
      const anchor = trigger.getBoundingClientRect();
      panel.hidden = false;
      panel.style.maxHeight = '';
      if (typeof panel.showPopover === 'function') {
        let isOpen = false;
        try { isOpen = panel.matches(':popover-open'); } catch (_error) {}
        if (!isOpen) panel.showPopover();
      } else panel.removeAttribute('popover');
      const size = panel.getBoundingClientRect();
      const margin = 8;
      const left = Math.max(margin, Math.min(anchor.right - size.width, window.innerWidth - size.width - margin));
      const below = anchor.bottom + margin;
      let top = below + size.height <= window.innerHeight - margin
        ? below : Math.max(margin, anchor.top - size.height - margin);
      const tabRects = this._visibleTabRects();
      const overlapsTab = (candidate) => {
        const rect = { left, right: left + size.width, top: candidate, bottom: candidate + size.height, width: size.width, height: size.height };
        return tabRects.some((tabRect) => this._rectanglesOverlap(rect, tabRect));
      };
      if (overlapsTab(top) && tabRects.length) {
        const tabTop = Math.min(...tabRects.map((rect) => rect.top));
        const tabBottom = Math.max(...tabRects.map((rect) => rect.bottom));
        const candidates = [
          Math.max(top, tabBottom + margin),
          tabTop - size.height - margin,
        ].filter((candidate) => candidate >= margin && candidate + size.height <= window.innerHeight - margin && !overlapsTab(candidate));
        if (candidates.length) top = candidates.sort((a, b) => Math.abs(a - top) - Math.abs(b - top))[0];
        else if (tabBottom + margin < window.innerHeight - margin) {
          top = tabBottom + margin;
          panel.style.maxHeight = `${window.innerHeight - top - margin}px`;
        }
      }
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
      trigger.setAttribute('aria-expanded', 'true');
    }

    _updateChartDateRangeControls(scope = 'params') {
      const isEnergy = scope === 'energy';
      const bounds = isEnergy ? this._energyHistoryBounds() : this._historyBounds();
      const start = this.shadowRoot.querySelector(isEnergy ? '[data-energy-chart-date-start]' : '[data-chart-date-start]');
      const end = this.shadowRoot.querySelector(isEnergy ? '[data-energy-chart-date-end]' : '[data-chart-date-end]');
      if (start) start.value = this._formatDateInput(bounds.start);
      if (end) end.value = this._formatDateInput(bounds.end > bounds.start ? bounds.end - 1 : bounds.end);
      const scopePanel = this.shadowRoot.querySelector(`.chart-date-range-panel[data-range-scope="${scope}"]`);
      this._updateChartDateRangeSummary(scope, start?.value || '', end?.value || '');
      const apply = scopePanel?.querySelector('[data-chart-date-apply]');
      if (apply) apply.disabled = !(start?.value && end?.value);
      const error = scopePanel?.querySelector('[data-role="chart-date-error"]');
      if (error) error.textContent = '';
      this._syncChartPeriodHighlight(scope);
    }

    // Highlights exactly one control above the chart: the period picker button for a custom period, otherwise the matching preset.
    _syncChartPeriodHighlight(scope = 'params') {
      const isEnergy = scope === 'energy';
      const current = isEnergy ? this._energyHistoryRange : this._historyRange;
      const isCustom = current === 'custom';
      const toggle = this.shadowRoot.querySelector(`[data-chart-date-toggle][data-chart-scope="${scope}"]`);
      if (toggle) {
        toggle.classList.toggle('active', isCustom);
        toggle.setAttribute('aria-pressed', String(isCustom));
        toggle.parentElement?.classList.toggle('active', isCustom);
      }
      const presetAttr = isEnergy ? 'data-energy-period' : 'data-period';
      this.shadowRoot.querySelectorAll(`[${presetAttr}]`).forEach((button) => {
        const active = button.getAttribute(presetAttr) === current;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    }

    _applyChartDateRange(scope = 'params') {
      const isEnergy = scope === 'energy';
      const startInput = this.shadowRoot.querySelector(isEnergy ? '[data-energy-chart-date-start]' : '[data-chart-date-start]');
      const endInput = this.shadowRoot.querySelector(isEnergy ? '[data-energy-chart-date-end]' : '[data-chart-date-end]');
      if (!startInput?.value || !endInput?.value) return;
      this._clampChartDateInput(startInput);
      this._clampChartDateInput(endInput);
      let start = startInput?.value ? new Date(`${startInput.value}T00:00:00`).getTime() : NaN;
      let end = NaN;
      if (endInput?.value) {
        const endDay = new Date(`${endInput.value}T00:00:00`);
        endDay.setDate(endDay.getDate() + 1);
        end = Math.min(endDay.getTime(), Date.now());
      }
      // A moment earlier than the statistics start is never accepted; it is moved to the start instead of warning.
      if (Number.isFinite(this._statsStart)) {
        start = Math.max(start, this._statsStart);
        end = Math.max(end, this._statsStart);
      }
      const scopePanel = this.shadowRoot.querySelector(`.chart-date-range-panel[data-range-scope="${scope}"]`);
      const error = scopePanel?.querySelector('[data-role="chart-date-error"]');
      if (!Number.isFinite(start) || !Number.isFinite(end) || (startInput?.value && endInput?.value && startInput.value > endInput.value) || end <= start) {
        if (error) error.textContent = this._t('chart_date_error');
        return;
      }
      if (error) error.textContent = '';
      this._setCustomChartRange(start, end, scope);
    }

    _setCustomChartRange(start, end, scope = 'params', deferChartRefresh = false, preserveHistory = false) {
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return;
      if (scope === 'energy') {
        if (this._energyHistoryRange !== 'custom') this._energyReturnRange = this._energyHistoryRange;
        this._energyCustomRange = { start, end };
        this._energyHistoryRange = 'custom';
        this._updateChartDateRangeControls('energy');
        this._closeChartDateRangePopover();
        if (preserveHistory) {
          this._energySelectedBar = null;
          for (const metricKey of ['energy_total', 'cost_total']) {
            this._energyHistoryRequests[metricKey] += 1;
            this._energyHistoryLoading[metricKey] = false;
            this._energyHistoryKeys[metricKey] = '';
            this._energyHistoryAt[metricKey] = 0;
          }
        } else this._clearEnergyHistory();
        if (deferChartRefresh) this._energyChartRefreshPending = true;
        else {
          this._refreshEnergyCharts();
          this._ensureEnergyHistory();
        }
        return;
      }
      this._resetChartZoomSelection();
      if (Number.isFinite(this._statsStart)) {
        start = Math.max(start, this._statsStart);
        if (end <= start) end = Math.min(Date.now(), start + 60e3);
      }
      if (this._historyRange !== 'custom') this._historyReturnRange = this._historyRange;
      this._historyCustomRange = { start, end };
      this._historyRange = 'custom';
      this._clearChartScrub();
      this._updateChartDateRangeControls();
      this._closeChartDateRangePopover();
      this._reloadChartHistory(deferChartRefresh, preserveHistory);
    }

    _zoomChart(direction) {
      const bounds = this._chartTimeBounds();
      if (!bounds || !Number.isFinite(bounds.tStart) || !Number.isFinite(bounds.tEnd) || bounds.rangeMs <= 0) return;
      const minRange = 60e3;
      const maxRange = 366 * 24 * 3600e3;
      const nextRange = Math.max(minRange, Math.min(maxRange, bounds.rangeMs * (direction === 'in' ? 0.5 : 2)));
      const center = (bounds.tStart + bounds.tEnd) / 2;
      let start = center - nextRange / 2;
      let end = center + nextRange / 2;
      if (end > Date.now()) { start -= end - Date.now(); end = Date.now(); }
      if (Number.isFinite(this._statsStart) && start < this._statsStart) {
        start = this._statsStart;
      }
      if (end <= start) end = Math.min(Date.now(), start + minRange);
      this._setCustomChartRange(start, end);
    }

    _chartZoomSelectionSvg(tStart, tEnd, x0, x1, y0, y1) {
      const range = tEnd - tStart;
      if (![tStart, tEnd, x0, x1, y0, y1].every(Number.isFinite) || range < 1000 || x1 <= x0) return '';
      const selection = this._chartZoomWindow;
      if (!selection || !selection.dirty) this._chartZoomWindow = { start: tStart, end: tEnd, dirty: false };
      const state = this._chartZoomWindow;
      state.start = Math.max(tStart, Math.min(tEnd - 1000, Number(state.start) || tStart));
      state.end = Math.max(state.start + 1000, Math.min(tEnd, Number(state.end) || tEnd));
      const startX = x0 + ((state.start - tStart) / range) * (x1 - x0);
      const endX = x0 + ((state.end - tStart) / range) * (x1 - x0);
      const handle = (side, x, timestamp, min, max) => `<g class="chart-zoom-handle chart-zoom-handle-${side}" data-chart-zoom-handle="${side}" role="slider" tabindex="0" aria-label="${this._escape(this._t(side === 'start' ? 'chart_zoom_start' : 'chart_zoom_end'))}" aria-valuemin="${Math.round(min)}" aria-valuemax="${Math.round(max)}" aria-valuenow="${Math.round(timestamp)}" transform="translate(${x.toFixed(2)} 0)"><rect class="chart-zoom-handle-hit" x="-20" y="0" width="40" height="30" rx="4"/><path class="chart-zoom-handle-mark" d="M-9 2H9L0 16Z"/></g>`;
      return `<g class="chart-zoom-overlay" data-chart-zoom-overlay aria-label="${this._escape(this._t('chart_zoom_selection'))}"><rect class="chart-zoom-selection-band" data-chart-zoom-band x="${startX.toFixed(2)}" y="${y0}" width="${Math.max(0, endX - startX).toFixed(2)}" height="${(y1 - y0).toFixed(2)}"/><line class="chart-zoom-selection-edge" data-chart-zoom-start-edge x1="${startX.toFixed(2)}" x2="${startX.toFixed(2)}" y1="${y0}" y2="${y1}"/><line class="chart-zoom-selection-edge" data-chart-zoom-end-edge x1="${endX.toFixed(2)}" x2="${endX.toFixed(2)}" y1="${y0}" y2="${y1}"/>${handle('start', startX, state.start, tStart, state.end - 1000)}${handle('end', endX, state.end, state.start + 1000, tEnd)}</g>`;
    }

    _chartZoomActionsHtml() {
      return `<button type="button" class="chart-zoom-selection-button chart-zoom-confirm-button" data-chart-zoom-apply hidden>${this._escape(this._t('chart_zoom_apply'))}</button>`;
    }

    _updateChartZoomConfirmButton() {
      const button = this.shadowRoot?.querySelector?.('[data-chart-zoom-apply]');
      if (!button) return;
      const handle = this._chartZoomConfirmHandle;
      const state = this._chartZoomWindow;
      const bounds = this._chartZoomSelectionBounds();
      const chart = this.shadowRoot?.querySelector?.('[data-role="chart-plot"] svg.chart');
      const plot = chart?.closest?.('[data-role="chart-plot"]');
      const valid = !!handle && !!state?.dirty && !!bounds && Number.isFinite(state.start) && Number.isFinite(state.end)
        && state.end - state.start >= 1000 && !(state.start <= bounds.start + 999 && state.end >= bounds.end - 999);
      button.hidden = !valid;
      button.disabled = !valid;
      if (!valid || !chart || !plot) return;
      const time = handle === 'start' ? state.start : state.end;
      const range = bounds.end - bounds.start;
      const x0 = Number(chart.dataset.chartX0) || 0;
      const x1 = Number(chart.dataset.chartX1) || Number(chart.dataset.chartW) || 0;
      const chartWidth = Number(chart.dataset.chartW) || 0;
      const rect = chart.getBoundingClientRect?.();
      const plotRect = plot.getBoundingClientRect?.();
      const chartX = x0 + ((time - bounds.start) / range) * (x1 - x0);
      const chartScale = (rect?.width && chartWidth > 0) ? rect.width / chartWidth : 1;
      const offsetLeft = (rect && plotRect) ? (rect.left - plotRect.left) : 0;
      const left = offsetLeft + chartX * chartScale;
      const clientWidth = plot?.clientWidth || chartWidth || 400;
      const btnWidth = button.offsetWidth || 100;
      const maxLeft = Math.max(12, clientWidth - btnWidth / 2 - 8);
      button.style.left = `${Math.max(btnWidth / 2 + 8, Math.min(maxLeft, left))}px`;
      button.style.top = '-34px';
    }

    _chartZoomSelectionBounds(chartOverride = null) {
      const chart = chartOverride || this.shadowRoot?.querySelector?.('[data-role="chart-plot"] svg.chart');
      const chartStart = Number(chart?.dataset?.chartStart);
      const chartEnd = Number(chart?.dataset?.chartEnd);
      if (Number.isFinite(chartStart) && Number.isFinite(chartEnd) && chartEnd > chartStart) return { start: chartStart, end: chartEnd };
      const fallback = this._historyBounds();
      return Number.isFinite(fallback?.start) && Number.isFinite(fallback?.end) && fallback.end > fallback.start ? fallback : null;
    }

    _updateChartZoomSelection(drag = null, forceLabels = false) {
      const chart = drag?.chart || this.shadowRoot?.querySelector?.('[data-role="chart-plot"] svg.chart');
      const bounds = drag?.bounds || this._chartZoomSelectionBounds(chart);
      if (!chart || !bounds || bounds.end - bounds.start < 1000) return;
      const deferNonVisual = Boolean(drag && !forceLabels);
      const state = this._chartZoomWindow;
      if (!state || !state.dirty) this._chartZoomWindow = { start: bounds.start, end: bounds.end, dirty: false };
      const selection = this._chartZoomWindow;
      selection.start = Math.max(bounds.start, Math.min(bounds.end - 1000, Number(selection.start) || bounds.start));
      selection.end = Math.max(selection.start + 1000, Math.min(bounds.end, Number(selection.end) || bounds.end));
      const x0 = drag ? drag.x0 : (Number(chart.dataset.chartX0) || 0);
      const x1 = drag ? drag.x1 : (Number(chart.dataset.chartX1) || Number(chart.dataset.chartW) || 0);
      const y0 = Number(chart.dataset.chartY0) || 0;
      const y1 = Number(chart.dataset.chartY1) || 0;
      const range = bounds.end - bounds.start;
      const startX = x0 + ((selection.start - bounds.start) / range) * (x1 - x0);
      const endX = x0 + ((selection.end - bounds.start) / range) * (x1 - x0);
      const nodes = drag?.nodes || null;
      const find = (name, selector, root = chart) => nodes ? nodes[name] : root.querySelector(selector);
      const setAttributeIfChanged = (node, name, value) => {
        const next = String(value);
        if (node && node.getAttribute(name) !== next) node.setAttribute(name, next);
      };
      const band = find('band', '[data-chart-zoom-band]');
      setAttributeIfChanged(band, 'x', startX.toFixed(2));
      setAttributeIfChanged(band, 'width', Math.max(0, endX - startX).toFixed(2));
      if (!deferNonVisual) {
        setAttributeIfChanged(band, 'y', y0);
        setAttributeIfChanged(band, 'height', y1 - y0);
      }
      const startEdge = find('startEdge', '[data-chart-zoom-start-edge]');
      setAttributeIfChanged(startEdge, 'x1', startX.toFixed(2));
      setAttributeIfChanged(startEdge, 'x2', startX.toFixed(2));
      if (!deferNonVisual) {
        setAttributeIfChanged(startEdge, 'y1', y0);
        setAttributeIfChanged(startEdge, 'y2', y1);
      }
      const endEdge = find('endEdge', '[data-chart-zoom-end-edge]');
      setAttributeIfChanged(endEdge, 'x1', endX.toFixed(2));
      setAttributeIfChanged(endEdge, 'x2', endX.toFixed(2));
      if (!deferNonVisual) {
        setAttributeIfChanged(endEdge, 'y1', y0);
        setAttributeIfChanged(endEdge, 'y2', y1);
      }
      const updateHandle = (side, x, timestamp, min, max) => {
        const handle = find(`${side}Handle`, `[data-chart-zoom-handle="${side}"]`);
        setAttributeIfChanged(handle, 'transform', `translate(${x.toFixed(2)} 0)`);
        if (!deferNonVisual) {
          setAttributeIfChanged(handle, 'aria-valuemin', Math.round(min));
          setAttributeIfChanged(handle, 'aria-valuemax', Math.round(max));
          setAttributeIfChanged(handle, 'aria-valuenow', Math.round(timestamp));
        }
      };
      updateHandle('start', startX, selection.start, bounds.start, selection.end - 1000);
      updateHandle('end', endX, selection.end, selection.start + 1000, bounds.end);
      const applyButton = nodes ? nodes.applyButton : deferNonVisual ? null : this.shadowRoot.querySelector('[data-chart-zoom-apply]');
      if (!deferNonVisual) {
        const fullRange = selection.start <= bounds.start + 999 && selection.end >= bounds.end - 999;
        if (applyButton && applyButton.disabled !== fullRange) applyButton.disabled = fullRange;
        if (!drag) this._updateChartZoomConfirmButton();
      }
    }

    _queueChartZoomSelectionMove(event) {
      const drag = this._chartZoomDrag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag.pendingX = event.clientX;
      event.preventDefault?.();
      if (drag.frame !== null) return;
      const renderLatest = () => {
        drag.frame = null;
        drag.frameKind = null;
        if (this._chartZoomDrag === drag) this._applyChartZoomSelectionMove(drag, drag.pendingX);
      };
      if (typeof window.requestAnimationFrame === 'function') {
        drag.frameKind = 'raf';
        drag.frame = window.requestAnimationFrame(renderLatest);
      } else {
        drag.frameKind = 'timeout';
        drag.frame = window.setTimeout(renderLatest, 16);
      }
    }

    _cancelChartZoomSelectionFrame(drag) {
      if (!drag || drag.frame === null || drag.frame === undefined) return;
      if (drag.frameKind === 'raf' && typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(drag.frame);
      else window.clearTimeout(drag.frame);
      drag.frame = null;
      drag.frameKind = null;
    }

    _chartZoomSelectionMove(event) {
      const drag = this._chartZoomDrag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      this._cancelChartZoomSelectionFrame(drag);
      drag.pendingX = event.clientX;
      this._applyChartZoomSelectionMove(drag, event.clientX, true);
      event.preventDefault?.();
    }

    _setChartGestureActive(plot, active) {
      if (!plot?.classList) return;
      if (typeof plot.classList.toggle === 'function') plot.classList.toggle('chart-gesture-active', Boolean(active));
      else if (active) plot.classList.add?.('chart-gesture-active');
      else plot.classList.remove?.('chart-gesture-active');
    }

    _applyChartZoomSelectionMove(drag, clientX, forceLabels = false) {
      if (!drag || this._chartZoomDrag !== drag || !drag.chart || !drag.bounds || !drag.rectWidth || drag.x1 <= drag.x0 || !Number.isFinite(clientX)) return;
      if (drag.lastX === clientX) {
        if (forceLabels) this._updateChartZoomSelection(drag, true);
        return;
      }
      drag.lastX = clientX;
      const chartX = (clientX - drag.rectLeft) * drag.chartWidth / drag.rectWidth;
      const normalized = Math.max(0, Math.min(1, (chartX - drag.x0) / (drag.x1 - drag.x0)));
      const raw = drag.bounds.start + normalized * (drag.bounds.end - drag.bounds.start);
      const mapped = Math.max(drag.bounds.start, Math.min(drag.bounds.end, raw));
      const state = this._chartZoomWindow || { start: drag.bounds.start, end: drag.bounds.end, dirty: false };
      if (drag.handle === 'start') state.start = Math.max(drag.bounds.start, Math.min(state.end - 1000, mapped));
      else state.end = Math.min(drag.bounds.end, Math.max(state.start + 1000, mapped));
      const bounds = drag.bounds;
      const isExtreme = (state.start <= bounds.start + 999 && state.end >= bounds.end - 999);
      if (isExtreme) {
        state.dirty = false;
        this._chartRangeSummaryApplied = false;
        this._chartRangeSummaryRange = null;
      } else {
        state.dirty = true;
      }
      this._chartZoomWindow = state;
      this._updateChartZoomSelection(drag, forceLabels);
      this._updateChartRangeSummary();
    }

    _applyChartZoomSelection() {
      const bounds = this._chartZoomSelectionBounds();
      const start = Math.max(bounds?.start ?? 0, Number(this._chartZoomWindow?.start));
      const end = Math.min(bounds?.end ?? 0, Number(this._chartZoomWindow?.end));
      if (!bounds || !Number.isFinite(start) || !Number.isFinite(end) || end - start < 1000) return;
      this._chartRangeSummaryApplied = true;
      this._chartRangeSummaryRange = { start, end };
      const chart = this.shadowRoot?.querySelector?.('[data-role="chart-plot"] svg.chart');
      const dataGroup = chart?.querySelector?.('[data-role="chart-data"]');
      const oldRange = bounds.end - bounds.start;
      const nextRange = end - start;
      const x0 = Number(chart?.dataset?.chartX0) || 0;
      const x1 = Number(chart?.dataset?.chartX1) || Number(chart?.dataset?.chartW) || 0;
      const scale = oldRange / nextRange;
      const tx = x0 * (1 - scale) + ((bounds.start - start) / nextRange) * (x1 - x0);
      const transform = `matrix(${scale.toFixed(5)}, 0, 0, 1, ${tx.toFixed(2)}, 0)`;
      this._chartZoomConfirmHandle = null;
      const button = this.shadowRoot?.querySelector?.('[data-chart-zoom-apply]');
      if (button) button.hidden = true;
      if (typeof dataGroup?.animate !== 'function') {
        this._setCustomChartRange(start, end, 'params', false, true);
        this._updateChartRangeSummary();
        return;
      }
      try {
        dataGroup.style.transformBox = 'view-box';
        dataGroup.style.transformOrigin = '0 0';
        const animation = dataGroup.animate(
          [{ transform: 'matrix(1, 0, 0, 1, 0, 0)' }, { transform }],
          { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' },
        );
        this._chartZoomAnimation = animation;
        animation.onfinish = () => {
          if (this._chartZoomAnimation !== animation) return;
          this._chartZoomAnimation = null;
          this._commitChartZoomRange(start, end);
          try { animation.cancel(); } catch (_e) {}
        };
        animation.oncancel = () => {
          if (this._chartZoomAnimation === animation) this._chartZoomAnimation = null;
          this._commitChartZoomRange(start, end);
        };
      } catch (_error) {
        this._chartZoomAnimation = null;
        this._commitChartZoomRange(start, end);
      }
    }

    _commitChartZoomRange(start, end) {
      if (Number.isFinite(this._statsStart)) {
        start = Math.max(start, this._statsStart);
        if (end <= start) end = Math.min(Date.now(), start + 60e3);
      }
      if (this._historyRange !== 'custom') this._historyReturnRange = this._historyRange;
      this._historyCustomRange = { start, end };
      this._historyRange = 'custom';
      this._historyRequest += 1;
      this._historyLoading = false;
      this._historyKey = '';
      this._historyError = false;
      this._voltageHistoryRequest += 1;
      this._voltageHistoryLoading = false;
      this._powerHistoryRequest += 1;
      this._powerHistoryLoading = false;
      this._voltageHistoryKey = '';
      this._powerHistoryKey = '';
      this._clearChartScrub();
      this._updateChartDateRangeControls();
      this._closeChartDateRangePopover();
      this._chartZoomConfirmHandle = null;
      const button = this.shadowRoot?.querySelector?.('[data-chart-zoom-apply]');
      if (button) button.hidden = true;
      this._chartZoomWindow = { start, end, dirty: false };
      if (this._chartFullRenderPending || this._chartRefreshPending || this._energyChartRefreshPending) {
        this._flushDeferredChartUpdates();
      } else {
        this._refreshChart();
        this._ensureHistory();
        this._ensureVoltageHistory();
        this._ensurePowerHistory();
      }
      this._updateChartRangeSummary();
    }

    _cancelChartZoomAnimation() {
      const animation = this._chartZoomAnimation;
      if (!animation) return;
      this._chartZoomAnimation = null;
      animation.onfinish = null;
      animation.oncancel = null;
      try { animation.cancel(); } catch (_error) {}
    }

    _resetChartZoomSelectionAndSetDay() {
      this._cancelChartZoomAnimation();
      this._chartRangeSummaryApplied = false;
      this._chartRangeSummaryRange = null;
      this._setHistoryPeriod('day');
    }

    _setHistoryPeriod(period) {
      this._cancelChartZoomAnimation();
      this._chartRangeSummaryApplied = false;
      this._chartRangeSummaryRange = null;
      this._resetChartZoomSelection();
      this._clearChartScrub();
      this._historyRequest += 1;
      this._historyLoading = false;
      this._voltageHistoryRequest += 1;
      this._voltageHistoryLoading = false;
      this._powerHistoryRequest += 1;
      this._powerHistoryLoading = false;
      this._historyRange = period;
      this._historyCustomRange = null;
      this._historyKey = '';
      this._history = [];
      this._voltageHistoryKey = '';
      this._voltageHistory = [];
      this._powerHistoryKey = '';
      this._powerHistory = [];
      this.shadowRoot?.querySelectorAll?.('[data-period]')?.forEach?.((button) => {
        const active = button.dataset.period === this._historyRange;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      this._updateChartDateRangeControls();
      this._refreshChart();
      this._ensureHistory();
    }

    _resetChartZoomSelection() {
      this._chartZoomConfirmHandle = null;
      if (this._chartZoomWindow) this._chartZoomWindow.dirty = false;
      this._chartRangeSummaryApplied = false;
      this._chartRangeSummaryRange = null;
      const button = this.shadowRoot?.querySelector?.('[data-chart-zoom-apply]');
      if (button) button.hidden = true;
      const bounds = this._chartZoomSelectionBounds();
      if (bounds) {
        this._chartZoomWindow = { start: bounds.start, end: bounds.end, dirty: false };
        this._updateChartZoomSelection(null, true);
      } else {
        this._chartZoomWindow = null;
      }
      this._updateChartRangeSummary();
    }

    _chartScrubberHtml() {
      const selected = this._scrubTime !== null;
      const label = selected ? this._formatChartTimestamp(this._scrubTime) : this._t('chart_select_time');
      const canReturnToLive = selected || this._historyRange === 'custom';
      return `<div class="chart-scrubber"><span class="chart-scrubber-label" data-role="chart-selected-time">${this._escape(label)}</span><input type="range" min="0" max="1000" step="1" value="${this._chartScrubPosition()}" data-role="chart-scrubber" aria-label="${this._escape(this._t('chart_select_time'))}" ${this._chartPts.length ? '' : 'disabled'}><button class="chart-live-button" type="button" data-chart-live ${canReturnToLive ? '' : 'disabled'}>${this._escape(this._t('chart_live'))}</button></div>`;
    }

    _chartReadingsHtml() {
      const selected = this._scrubTime !== null;
      const readings = CHART_READINGS.map(({ key, label, digits }) => `<div class="chart-reading"><span>${this._escape(this._t(label))}</span><strong data-chart-reading="${key}">${this._escape(this._formatChartReading(key, digits))}</strong></div>`).join('');
      return `<section class="chart-readings" data-role="chart-readings" aria-live="polite" ${selected ? '' : 'hidden'}><div class="chart-readings-head"><h3>${this._escape(this._t('chart_readings'))}</h3><span data-role="chart-readings-time">${selected ? this._escape(this._formatChartTimestamp(this._scrubTime)) : ''}</span><span class="chart-readings-status" data-role="chart-readings-status"></span></div><div class="chart-reading-grid">${readings}</div></section>`;
    }

    _formatChartTimestamp(timestamp) {
      const when = new Date(timestamp);
      const date = when.toLocaleDateString(this._locale(), { day: '2-digit', month: '2-digit', year: 'numeric' });
      const time = when.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      return `${date} · ${time}`;
    }

    _chartTimeBounds() {
      const chart = this.shadowRoot?.querySelector('svg.chart');
      const chartStart = Number(chart?.dataset.chartStart);
      const chartEnd = Number(chart?.dataset.chartEnd);
      if (Number.isFinite(chartStart) && Number.isFinite(chartEnd) && chartEnd > chartStart) {
        return { tStart: chartStart, tEnd: chartEnd, rangeMs: chartEnd - chartStart };
      }
      return this._chartData();
    }

    _chartScrubPosition() {
      if (this._scrubTime === null) return 1000;
      const data = this._chartTimeBounds();
      if (!data || data.rangeMs <= 0) return 1000;
      return Math.max(0, Math.min(1000, Math.round(((this._scrubTime - data.tStart) / data.rangeMs) * 1000)));
    }

    _formatChartReading(key, digits) {
      const value = this._chartReadings?.[key];
      if (!Number.isFinite(value)) return '—';
      const number = value.toLocaleString(this._locale(), { maximumFractionDigits: digits });
      const unit = this._unit(key);
      return unit ? `${number} ${unit}` : number;
    }

    _updateChartReadings() {
      const panel = this.shadowRoot.querySelector('[data-role="chart-readings"]');
      if (!panel) return;
      const selected = this._scrubTime !== null;
      panel.hidden = !selected;
      if (!selected) return;
      panel.classList?.remove('is-stale');
      const time = panel.querySelector('[data-role="chart-readings-time"]');
      if (time) time.textContent = this._formatChartTimestamp(this._scrubTime);
      CHART_READINGS.forEach(({ key, digits }) => {
        const node = panel.querySelector(`[data-chart-reading="${key}"]`);
        if (node) node.textContent = this._formatChartReading(key, digits);
      });
      const status = panel.querySelector('[data-role="chart-readings-status"]');
      if (!status) return;
      const hasValue = CHART_READINGS.some(({ key }) => Number.isFinite(this._chartReadings?.[key]));
      const loading = this._chartReadingsLoading && this._chartReadingsRequestTime === this._scrubTime;
      status.textContent = loading || this._chartReadingsAt !== this._scrubTime && !this._chartReadingsError
        ? this._t('chart_readings_loading')
        : this._chartReadingsError || !hasValue ? this._t('chart_readings_unavailable') : '';
    }
    _chartRangeSummaryHtml() {
      const bounds = this._chartZoomSelectionBounds?.();
      const currentStart = Number(this._chartZoomWindow?.start);
      const currentEnd = Number(this._chartZoomWindow?.end);
      const isExtreme = bounds && Number.isFinite(currentStart) && Number.isFinite(currentEnd)
        ? (currentStart <= bounds.start + 999 && currentEnd >= bounds.end - 999)
        : false;
      const selected = Boolean((!isExtreme && this._chartZoomWindow?.dirty) || this._chartRangeSummaryApplied);
      return `<section class="chart-range-summary" data-role="chart-range-summary" aria-live="polite" ${selected ? '' : 'hidden'}>
        <div class="chart-range-head">
          <div class="chart-range-title-group">
            <h3>${this._escape(this._t('chart_range_title'))}</h3>
            <span class="chart-range-badge" data-role="range-time"></span>
            <span class="chart-range-badge" data-role="range-duration"></span>
          </div>
          <div class="chart-range-actions">
            <button type="button" class="action-button chart-range-button" data-chart-range-reset>${this._escape(this._t('chart_range_reset'))}</button>
          </div>
        </div>
        <div class="chart-reading-grid chart-range-grid">
          <div class="chart-reading" data-role="range-card-power">
            <span>${this._escape(this._t('chart_range_active_power'))}</span>
            <strong data-role="range-power-avg">—</strong>
            <small data-role="range-power-extremes">—</small>
          </div>
          <div class="chart-reading" data-role="range-card-voltage">
            <span>${this._escape(this._t('chart_range_voltage'))}</span>
            <strong data-role="range-voltage-avg">—</strong>
            <small data-role="range-voltage-extremes">—</small>
          </div>
          <div class="chart-reading" data-role="range-card-energy">
            <span>${this._escape(this._t('chart_range_energy'))}</span>
            <strong data-role="range-energy">—</strong>
            <small data-role="range-energy-sub">—</small>
          </div>
          <div class="chart-reading" data-role="range-card-cost">
            <span>${this._escape(this._t('chart_range_cost'))}</span>
            <strong data-role="range-cost">—</strong>
            <small data-role="range-cost-sub">—</small>
          </div>
          <div class="chart-reading" data-role="range-card-current">
            <span>${this._escape(this._t('chart_range_current'))}</span>
            <strong data-role="range-current">—</strong>
            <small data-role="range-apparent-reactive">—</small>
          </div>
          <div class="chart-reading" data-role="range-card-outages">
            <span>${this._escape(this._t('chart_range_outages'))}</span>
            <strong data-role="range-outages">—</strong>
            <small data-role="range-outages-sub">—</small>
          </div>
        </div>
      </section>`;
    }

    _calculateRangeParameters(start, end) {
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
      const durationMs = end - start;

      const rawPower = this._alignHistoryToVoltage((this._chartMetric || 'power') === 'power' ? this._history : (this._powerHistory || []), 'power');
      const powerPts = (rawPower || []).map((p) => ({
        t: p.time instanceof Date ? p.time.getTime() : Number(p.time),
        v: p.value,
        mn: Number.isFinite(p.min) ? p.min : p.value,
        mx: Number.isFinite(p.max) ? p.max : p.value,
        outage: Boolean(p.outage)
      })).filter((p) => Number.isFinite(p.t)).sort((a, b) => a.t - b.t);

      const rawVoltage = (this._chartMetric || 'power') === 'voltage' ? this._history : (this._voltageHistory || []);
      const voltPts = (rawVoltage || []).map((p) => ({
        t: p.time instanceof Date ? p.time.getTime() : Number(p.time),
        v: p.value,
        mn: Number.isFinite(p.min) ? p.min : p.value,
        mx: Number.isFinite(p.max) ? p.max : p.value,
        outage: Boolean(p.outage)
      })).filter((p) => Number.isFinite(p.t)).sort((a, b) => a.t - b.t);

      const nominalV = Number(this._state('voltage_nominal')?.state) || 230;
      const dayTariff = Number(this._state('tariff_day')?.state || this._state('tariff')?.state) || 4.32;
      const nightTariff = Number(this._state('tariff_night')?.state) || (dayTariff / 2);
      const twoZone = this._state('two_zone_tariff')?.state === 'on';
      const livePf = Number(this._state('power_factor')?.state);
      const pf = Number.isFinite(livePf) && livePf > 0.05 && livePf <= 1.0 ? livePf : 0.98;

      const pBefore = powerPts.filter((p) => p.t <= start);
      const pPrior = pBefore.length ? pBefore[pBefore.length - 1] : null;
      const pWithin = powerPts.filter((p) => p.t > start && p.t <= end);

      const pIntervals = [];
      let currT = start;
      const pFirst = pPrior || pWithin[0] || null;
      let currVal = pFirst ? pFirst.v : null;
      let currMin = pFirst ? pFirst.mn : null;
      let currMax = pFirst ? pFirst.mx : null;
      let currOutage = pPrior ? pPrior.outage : false;

      for (const pt of pWithin) {
        if (pt.t > currT) {
          pIntervals.push({ t0: currT, t1: pt.t, dt: pt.t - currT, v: currVal, mn: currMin, mx: currMax, outage: currOutage });
        }
        currT = pt.t;
        currVal = pt.v;
        currMin = pt.mn;
        currMax = pt.mx;
        currOutage = pt.outage;
      }
      if (currT < end) {
        pIntervals.push({ t0: currT, t1: end, dt: end - currT, v: currVal, mn: currMin, mx: currMax, outage: currOutage });
      }

      let totalEnergyKwh = 0;
      let totalCost = 0;
      let activePowerWeighted = 0;
      let activePowerDuration = 0;
      let minPower = null;
      let peakPower = null;

      for (const iv of pIntervals) {
        const val = iv.v;
        const dt = iv.dt;
        const isOutage = iv.outage || val === null || val <= 0;
        if (!isOutage && Number.isFinite(val) && val > 0) {
          const eKwh = (val * dt) / 3.6e9;
          totalEnergyKwh += eKwh;
          activePowerWeighted += val * dt;
          activePowerDuration += dt;
          const lowPower = Number.isFinite(iv.mn) && iv.mn > 0 ? iv.mn : val;
          const highPower = Number.isFinite(iv.mx) ? Math.max(val, iv.mx) : val;
          if (minPower === null || lowPower < minPower) minPower = lowPower;
          if (peakPower === null || highPower > peakPower) peakPower = highPower;

          const midT = new Date((iv.t0 + iv.t1) / 2);
          const hour = midT.getHours();
          const rate = (twoZone && (hour >= 23 || hour < 7)) ? nightTariff : dayTariff;
          totalCost += eKwh * rate;
        }
      }

      const avgPower = activePowerDuration > 0 ? (activePowerWeighted / activePowerDuration) : 0;

      const vBefore = voltPts.filter((p) => p.t <= start);
      const vPrior = vBefore.length ? vBefore[vBefore.length - 1] : null;
      const vWithin = voltPts.filter((p) => p.t > start && p.t <= end);

      const vIntervals = [];
      let vCurrT = start;
      const vFirst = vPrior || vWithin[0] || null;
      let vCurrVal = vFirst ? vFirst.v : null;
      let vCurrMin = vFirst ? vFirst.mn : null;
      let vCurrMax = vFirst ? vFirst.mx : null;
      let vCurrOutage = vPrior ? vPrior.outage : false;

      for (const pt of vWithin) {
        if (pt.t > vCurrT) {
          vIntervals.push({ t0: vCurrT, t1: pt.t, dt: pt.t - vCurrT, v: vCurrVal, mn: vCurrMin, mx: vCurrMax, outage: vCurrOutage });
        }
        vCurrT = pt.t;
        vCurrVal = pt.v;
        vCurrMin = pt.mn;
        vCurrMax = pt.mx;
        vCurrOutage = pt.outage;
      }
      if (vCurrT < end) {
        vIntervals.push({ t0: vCurrT, t1: end, dt: end - vCurrT, v: vCurrVal, mn: vCurrMin, mx: vCurrMax, outage: vCurrOutage });
      }

      let voltageWeighted = 0;
      let voltageDuration = 0;
      let minVoltage = null;
      let maxVoltage = null;
      let outageCount = 0;
      let outageDurationMs = 0;
      let inOutage = false;

      for (const iv of vIntervals) {
        const val = iv.v;
        const dt = iv.dt;
        const isOut = iv.outage || val === null || (Number.isFinite(val) && val < 50);
        if (isOut) {
          outageDurationMs += dt;
          if (!inOutage) {
            outageCount += 1;
            inOutage = true;
          }
        } else {
          inOutage = false;
          if (Number.isFinite(val) && val >= 50) {
            voltageWeighted += val * dt;
            voltageDuration += dt;
            const lowVoltage = Number.isFinite(iv.mn) && iv.mn >= 50 ? Math.min(val, iv.mn) : val;
            const highVoltage = Number.isFinite(iv.mx) ? Math.max(val, iv.mx) : val;
            if (minVoltage === null || lowVoltage < minVoltage) minVoltage = lowVoltage;
            if (maxVoltage === null || highVoltage > maxVoltage) maxVoltage = highVoltage;
          }
        }
      }

      const avgVoltage = voltageDuration > 0 ? (voltageWeighted / voltageDuration) : nominalV;
      const voltageDeviation = nominalV > 0 ? ((avgVoltage - nominalV) / nominalV * 100) : 0;

      const avgCurrent = avgVoltage > 0 ? (avgPower / (avgVoltage * pf)) : 0;
      const peakCurrent = (peakPower && nominalV > 0) ? (peakPower / (nominalV * pf)) : 0;
      const apparentPower = avgPower > 0 ? (avgPower / pf) : 0;
      const reactivePower = Math.sqrt(Math.max(0, (apparentPower * apparentPower) - (avgPower * avgPower)));

      return {
        duration_ms: durationMs,
        active_duration_ms: activePowerDuration,
        avg_power: avgPower,
        min_power: minPower ?? 0,
        peak_power: peakPower ?? 0,
        total_energy_kwh: totalEnergyKwh,
        total_cost: totalCost,
        avg_voltage: avgVoltage,
        min_voltage: minVoltage ?? (voltPts.length ? 0 : nominalV),
        max_voltage: maxVoltage ?? (voltPts.length ? 0 : nominalV),
        voltage_deviation: voltageDeviation,
        avg_current: avgCurrent,
        peak_current: peakCurrent,
        apparent_power: apparentPower,
        reactive_power: reactivePower,
        pf,
        outage_count: outageCount,
        outage_duration_ms: outageDurationMs,
      };
    }

    _updateChartRangeSummary() {
      const panel = this.shadowRoot?.querySelector?.('[data-role="chart-range-summary"]');
      if (!panel) return;

      const bounds = this._chartZoomSelectionBounds();
      const currentStart = Number(this._chartZoomWindow?.start);
      const currentEnd = Number(this._chartZoomWindow?.end);
      const isExtreme = bounds && Number.isFinite(currentStart) && Number.isFinite(currentEnd)
        ? (currentStart <= bounds.start + 999 && currentEnd >= bounds.end - 999)
        : false;

      let start = null;
      let end = null;
      let shouldShow = false;

      if (!isExtreme && this._chartZoomWindow?.dirty && Number.isFinite(currentStart) && Number.isFinite(currentEnd) && currentEnd > currentStart) {
        start = currentStart;
        end = currentEnd;
        shouldShow = true;
      } else if (this._chartRangeSummaryApplied && this._chartRangeSummaryRange) {
        start = this._chartRangeSummaryRange.start;
        end = this._chartRangeSummaryRange.end;
        shouldShow = true;
      }

      panel.hidden = !shouldShow;
      if (!shouldShow || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return;

      const params = this._calculateRangeParameters(start, end);
      if (!params) return;

      const locale = this._locale();
      const formatTime = (ts) => {
        const d = new Date(ts);
        const dateStr = d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' });
        const timeStr = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        return `${dateStr} ${timeStr}`;
      };

      const timeEl = panel.querySelector('[data-role="range-time"]');
      if (timeEl) timeEl.textContent = `${formatTime(start)} – ${formatTime(end)}`;

      const durEl = panel.querySelector('[data-role="range-duration"]');
      if (durEl) durEl.textContent = `${this._t('chart_range_duration')}: ${this._formatDuration(Math.round(params.duration_ms / 1000))}`;

      // 1. Power
      const pAvgEl = panel.querySelector('[data-role="range-power-avg"]');
      if (pAvgEl) {
        pAvgEl.textContent = params.avg_power >= 1000
          ? `${(params.avg_power / 1000).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${this._unit('power_kw') || (this._lang() === 'uk' ? 'кВт' : 'kW')}`
          : `${Math.round(params.avg_power).toLocaleString(locale)} ${this._unit('power') || (this._lang() === 'uk' ? 'Вт' : 'W')}`;
      }
      const pExtrEl = panel.querySelector('[data-role="range-power-extremes"]');
      if (pExtrEl) {
        const minStr = params.min_power >= 1000 ? `${(params.min_power / 1000).toFixed(2)} ${this._lang() === 'uk' ? 'кВт' : 'kW'}` : `${Math.round(params.min_power)} ${this._lang() === 'uk' ? 'Вт' : 'W'}`;
        const maxStr = params.peak_power >= 1000 ? `${(params.peak_power / 1000).toFixed(2)} ${this._lang() === 'uk' ? 'кВт' : 'kW'}` : `${Math.round(params.peak_power)} ${this._lang() === 'uk' ? 'Вт' : 'W'}`;
        pExtrEl.textContent = `${this._t('stat_min')}: ${minStr} · ${this._t('stat_max')}: ${maxStr}`;
      }

      // 2. Voltage
      const vAvgEl = panel.querySelector('[data-role="range-voltage-avg"]');
      if (vAvgEl) {
        vAvgEl.textContent = `${params.avg_voltage.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${this._unit('voltage') || (this._lang() === 'uk' ? 'В' : 'V')}`;
      }
      const vExtrEl = panel.querySelector('[data-role="range-voltage-extremes"]');
      if (vExtrEl) {
        const sign = params.voltage_deviation > 0 ? '+' : '';
        const devStr = `${sign}${params.voltage_deviation.toFixed(1)}%`;
        vExtrEl.textContent = `${this._t('stat_min')}: ${params.min_voltage.toFixed(1)} · ${this._t('stat_max')}: ${params.max_voltage.toFixed(1)} (${devStr} ${this._t('chart_range_deviation')})`;
      }

      // 3. Energy
      const eEl = panel.querySelector('[data-role="range-energy"]');
      if (eEl) {
        eEl.textContent = `${params.total_energy_kwh.toLocaleString(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 })} ${this._unit('energy') || (this._lang() === 'uk' ? 'кВт·год' : 'kWh')}`;
      }
      const eSubEl = panel.querySelector('[data-role="range-energy-sub"]');
      if (eSubEl) {
        const wh = Math.round(params.total_energy_kwh * 1000);
        eSubEl.textContent = `${wh.toLocaleString(locale)} ${this._lang() === 'uk' ? 'Вт·год' : 'Wh'}`;
      }

      // 4. Cost
      const cEl = panel.querySelector('[data-role="range-cost"]');
      if (cEl) {
        const cur = this._unit('cost_today') || (this._lang() === 'uk' ? 'грн' : 'UAH');
        cEl.textContent = `${params.total_cost.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur}`;
      }
      const cSubEl = panel.querySelector('[data-role="range-cost-sub"]');
      if (cSubEl) {
        const cur = this._unit('cost_today') || (this._lang() === 'uk' ? 'грн' : 'UAH');
        const activeHours = params.active_duration_ms > 0 ? (params.active_duration_ms / 3600000) : 0;
        const costPerHour = activeHours > 0 ? (params.total_cost / activeHours) : 0;
        cSubEl.textContent = `~${costPerHour.toFixed(2)} ${cur}/${this._lang() === 'uk' ? 'год' : 'h'}`;
      }

      // 5. Current & Apparent/Reactive
      const iEl = panel.querySelector('[data-role="range-current"]');
      if (iEl) {
        iEl.textContent = `${params.avg_current.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${this._unit('current') || (this._lang() === 'uk' ? 'А' : 'A')}`;
      }
      const arEl = panel.querySelector('[data-role="range-apparent-reactive"]');
      if (arEl) {
        const sUnit = this._lang() === 'uk' ? 'кВА' : 'kVA';
        const sStr = params.apparent_power >= 1000 ? `${(params.apparent_power / 1000).toFixed(2)} ${sUnit}` : `${Math.round(params.apparent_power)} ${this._lang() === 'uk' ? 'ВА' : 'VA'}`;
        const qUnit = this._lang() === 'uk' ? 'квар' : 'kvar';
        const qStr = params.reactive_power >= 1000 ? `${(params.reactive_power / 1000).toFixed(2)} ${qUnit}` : `${Math.round(params.reactive_power)} ${this._lang() === 'uk' ? 'вар' : 'var'}`;
        arEl.textContent = `S: ${sStr} · Q: ${qStr} · cos φ: ${params.pf.toFixed(2)}`;
      }

      // 6. Outages
      const outEl = panel.querySelector('[data-role="range-outages"]');
      const outSubEl = panel.querySelector('[data-role="range-outages-sub"]');
      if (outEl) {
        if (params.outage_count === 0) {
          outEl.textContent = this._t('chart_range_no_outages');
          if (outSubEl) outSubEl.textContent = '100% uptime';
        } else {
          outEl.textContent = `${params.outage_count} ${this._t('chart_range_outage_events')}`;
          if (outSubEl) {
            const outPct = params.duration_ms > 0 ? ((params.outage_duration_ms / params.duration_ms) * 100).toFixed(1) : '0';
            outSubEl.textContent = `${this._t('chart_range_outage_time')}: ${this._formatDuration(Math.round(params.outage_duration_ms / 1000))} (${outPct}%)`;
          }
        }
      }
    }

    _formatChartStatTimestamp(timestamp, range = this._historyRange, customRange = this._historyCustomRange) {
      if (!Number.isFinite(timestamp)) return '';
      const when = new Date(timestamp);
      if (range === 'week' || range === 'month') {
        return when.toLocaleDateString(this._locale(), { day: '2-digit', month: '2-digit', year: 'numeric' });
      }
      if (range === 'custom' && customRange?.end - customRange?.start < 60e3) {
        return when.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      }
      if ((range === 'custom' && customRange?.end - customRange?.start > 24 * 3600e3) || (range === 'since' && Number.isFinite(this._statsStart) && Date.now() - this._statsStart > 24 * 3600e3)) {
        return when.toLocaleString(this._locale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
      }
      return when.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', hour12: false });
    }

    _chartStatsHtml(metricKey = this._chartMetric || 'power', history = this._history, scope = 'params') {
      const isEnergy = scope === 'energy';
      const metric = CHART_METRICS[metricKey];
      if (!isEnergy) history = this._alignHistoryToVoltage(history, metricKey);
      if (isEnergy && metricKey === 'energy_total' && this._energyHistoryUnitFactor(metricKey) === null) {
        return `<div class="chart-empty">${this._escape(this._t('energy_unit_unsupported'))}</div>`;
      }
      const range = isEnergy ? this._energyHistoryRange : this._historyRange;
      const customRange = isEnergy ? this._energyCustomRange : this._historyCustomRange;
      const bounds = isEnergy ? this._energyHistoryBounds() : this._historyBounds();
      const energyBars = isEnergy ? this._energyHistoryBars(history, bounds, range) : null;
      const dailyEnergyBars = isEnergy && (range === 'week' || range === 'month' || range === 'custom' && bounds.end - bounds.start > 24 * 3600e3);
      const maxLabel = isEnergy ? this._t(dailyEnergyBars ? 'energy_max_day' : 'energy_max_hour') : this._t('stat_max');
      const data = isEnergy ? null : this._chartData(history, metricKey, { range, customRange, bounds, includeCurrent: true });
      const realVoltage = !isEnergy && metricKey === 'voltage' ? this._realVoltagePoints(history, bounds) : null;
      const plottedPoints = isEnergy
        ? energyBars.filter((bar) => !bar.unavailable).map((bar) => ({ t: bar.start, v: bar.value }))
        : realVoltage || (data?.series || []).filter((point) => Number.isFinite(point.v) && (!Number.isFinite(this._statsStart) || point.t >= this._statsStart));
      const minimumPoints = isEnergy ? plottedPoints : plottedPoints.filter((point) => point.v > 0);
      const historyPoints = isEnergy ? [] : (Array.isArray(history) ? history : [])
        .filter((item) => !Number.isFinite(this._statsStart) || (item.time && item.time.getTime() >= this._statsStart))
        .filter((item) => Number.isFinite(item.value) && !item.outage);
      const fmt = (value) => value.toLocaleString(this._locale(), { maximumFractionDigits: metric.digits });
      const formatMinimum = (value) => {
        if (value === null) return '—';
        if (metricKey !== 'power') return fmt(value);
        if (Number(value.toFixed(1)) === 0) {
          const precisionFloor = (0.1).toLocaleString(this._locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
          return `<${precisionFloor}`;
        }
        return value.toLocaleString(this._locale(), { maximumFractionDigits: 1 });
      };
      const minPoint = minimumPoints.reduce((best, point) => !best || point.v < best.v ? point : best, null);
      const maxPoint = plottedPoints.reduce((best, point) => !best || point.v > best.v ? point : best, null);
      const min = minPoint?.v ?? null;
      const max = maxPoint?.v ?? null;
      let avg = null;
      if (isEnergy && energyBars.length) {
        const availableBars = energyBars.filter((bar) => !bar.unavailable);
        avg = availableBars.length ? availableBars.reduce((sum, bar) => sum + bar.value, 0) / availableBars.length : null;
      } else if (realVoltage) {
        avg = realVoltage.length ? realVoltage.reduce((sum, point) => sum + point.v, 0) / realVoltage.length : null;
      } else if (!isEnergy && historyPoints.length) {
        avg = historyPoints.reduce((sum, point) => sum + point.value, 0) / historyPoints.length;
      }
      const unit = metric.unit(this._lang(), this._currencyCode());
      const cell = (label, value, formatter = fmt, point = null) => {
        const timestamp = Number.isFinite(point?.t) ? `<small>${this._escape(this._formatChartStatTimestamp(point.t, range, customRange))}</small>` : '';
        return `<div><span>${this._escape(label)}</span><b>${this._escape(value === null ? '—' : `${formatter(value)} ${unit}`)}</b>${timestamp}</div>`;
      };
      return cell(this._t('stat_min'), min, formatMinimum, minPoint) + cell(this._t('stat_avg'), avg) + cell(maxLabel, max, fmt, maxPoint);
    }

    _historyBounds(range = this._historyRange, now = Date.now(), customRange = this._historyCustomRange) {
      if (range === 'since' && Number.isFinite(this._statsStart)) return { start: this._statsStart, end: now };
      if (range === 'custom' && customRange) {
        let start = customRange.start;
        let end = customRange.end;
        if (Number.isFinite(this._statsStart)) {
          start = Math.max(start, this._statsStart);
          end = Math.max(end, start);
        }
        return { start, end };
      }
      const end = new Date(now);
      let start;
      if (range === 'hour') {
        start = new Date(end.getTime() - RANGES.hour * 3600e3);
      } else {
        start = new Date(end);
        start.setHours(0, 0, 0, 0);
        if (range === 'week') start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
        else if (range === 'month') start.setDate(1);
      }
      let startTime = start.getTime();
      if (Number.isFinite(this._statsStart)) {
        startTime = Math.max(startTime, this._statsStart);
      }
      return { start: startTime, end: Math.max(end.getTime(), startTime) };
    }

    _historyWindowToken() {
      if (this._historyRange === 'since' && Number.isFinite(this._statsStart)) return `:since:${Math.round(this._statsStart)}`;
      if (this._historyRange !== 'custom' || !this._historyCustomRange) return '';
      return `:custom:${Math.round(this._historyCustomRange.start)}:${Math.round(this._historyCustomRange.end)}`;
    }

    _historyPrefetchBounds(bounds = this._historyBounds()) {
      const start = Number(bounds?.start);
      const end = Number(bounds?.end);
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return bounds;
      const range = Math.max(1000, end - start);
      const floor = Number.isFinite(this._statsStart) ? Math.min(this._statsStart, start) : 0;
      return { start: Math.max(floor, start - range), end };
    }

    _chartPanShiftForDelta(deltaX, rangeMs, plotWidth) {
      if (![deltaX, rangeMs, plotWidth].every(Number.isFinite) || rangeMs <= 0 || plotWidth <= 0) return 0;
      return Math.round((deltaX * rangeMs) / plotWidth);
    }

    _chartPointerDistance(points) {
      if (!points || points.length < 2) return 1;
      const dx = points[1].x - points[0].x;
      const dy = points[1].y - points[0].y;
      return Math.max(1, Math.hypot(dx, dy));
    }

    _chartPlotBounds(plot) {
      const chart = plot?.querySelector?.('svg.chart, svg.energy-bars');
      const start = Number(chart?.dataset?.chartStart ?? chart?.dataset?.energyStart);
      const end = Number(chart?.dataset?.chartEnd ?? chart?.dataset?.energyEnd);
      if (!chart || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
      return { chart, tStart: start, tEnd: end, rangeMs: end - start };
    }

    _chartPointerDown(event) {
      if (event.target?.closest?.('[data-chart-zoom-apply]')) return;
      const handle = event.target?.closest?.('[data-chart-zoom-handle]');
      if (handle) {
        const plot = handle.closest?.('[data-role="chart-plot"]');
        const chart = plot?.querySelector?.('svg.chart');
        const rect = chart?.getBoundingClientRect?.();
        const bounds = this._chartZoomSelectionBounds(chart);
        if (!plot || !chart || !rect?.width || !bounds) return;
        const chartWidth = Number(chart.dataset.chartW) || rect.width;
        const x0 = Number(chart.dataset.chartX0) || 0;
        const x1 = Number(chart.dataset.chartX1) || chartWidth;
        if (x1 <= x0) return;
        this._chartZoomConfirmHandle = null;
        const confirmButton = this.shadowRoot.querySelector('[data-chart-zoom-apply]');
        if (confirmButton) confirmButton.hidden = true;
        this._chartZoomDrag = {
          plot, chart, handle: handle.dataset.chartZoomHandle, pointerId: event.pointerId,
          rectLeft: rect.left, rectWidth: rect.width, chartWidth, x0, x1, bounds,
          frame: null, frameKind: null, pendingX: event.clientX, lastX: null, labelsAt: 0,
          nodes: {
            band: chart.querySelector('[data-chart-zoom-band]'),
            startEdge: chart.querySelector('[data-chart-zoom-start-edge]'),
            endEdge: chart.querySelector('[data-chart-zoom-end-edge]'),
            startHandle: chart.querySelector('[data-chart-zoom-handle="start"]'),
            endHandle: chart.querySelector('[data-chart-zoom-handle="end"]'),
            applyButton: plot.querySelector('[data-chart-zoom-apply]'),
          },
        };
        this._setChartGestureActive(plot, true);
        try { plot.setPointerCapture(event.pointerId); } catch (_error) {}
        event.preventDefault?.();
        return;
      }
      const plot = event.target?.closest?.('[data-role="chart-plot"], [data-energy-plot]');
      if (!plot || !this._chartPlotBounds(plot)) return;
      const isEnergy = plot.hasAttribute?.('data-energy-plot') || plot.dataset?.energyPlot !== undefined;
      const pointerId = event.pointerId;
      const point = { x: event.clientX, y: event.clientY };
      const isAxis = !!event.target?.closest?.('[data-chart-pan-axis]');
      if (event.pointerType === 'touch' || event.pointerType === 'pen') {
        if (this._chartPointers.size >= 2) return;
        this._chartPointers.set(pointerId, point);
        if (!this._chartPointerPlots) this._chartPointerPlots = new Map();
        this._chartPointerPlots.set(pointerId, plot);
        try { plot.setPointerCapture(pointerId); } catch (_error) {}
        if (this._chartPointers.size === 2) {
          this._chartTouchScrubbing = null;
          this._chartPointerCandidate = null;
          this._beginChartPan(plot, 'touch', [...this._chartPointers.keys()]);
          event.preventDefault?.();
        } else if (isAxis) {
          this._chartTouchScrubbing = null;
          this._chartPointerCandidate = null;
          this._beginChartPan(plot, 'axis', [pointerId]);
          event.preventDefault?.();
        } else if (!isEnergy && this._chartPts.length) {
          this._chartTouchScrubbing = pointerId;
          this._setChartGestureActive(plot, true);
          this._chartScrubContext(true);
          this._chartScrubAtClientX(event.clientX);
          event.preventDefault?.();
        }
        return;
      }
      if (event.button !== 0) return;
      this._chartPointers.set(pointerId, point);
      if (!this._chartPointerPlots) this._chartPointerPlots = new Map();
      this._chartPointerPlots.set(pointerId, plot);
      try { plot.setPointerCapture(pointerId); } catch (_error) {}
      if (isAxis) {
        this._chartPointerCandidate = null;
        this._beginChartPan(plot, 'axis', [pointerId]);
        event.preventDefault?.();
      } else if (!isEnergy && this._chartPts.length) {
        this._chartTouchScrubbing = pointerId;
        this._setChartGestureActive(plot, true);
        this._chartScrubContext(true);
        this._chartScrubAtClientX(event.clientX);
        event.preventDefault?.();
      }
    }

    _beginChartPan(plot, pointerType, pointerIds) {
      const bounds = this._chartPlotBounds(plot);
      if (!bounds?.rangeMs || !pointerIds.length) return;
      const { chart, tStart, tEnd } = bounds;
      const rect = chart.getBoundingClientRect();
      const chartWidth = Number(chart.dataset.chartW) || rect.width;
      const x0 = Number(chart.dataset.chartX0) || 0;
      const x1 = Number(chart.dataset.chartX1) || chartWidth;
      const plotWidth = rect.width * (x1 - x0) / chartWidth;
      const points = pointerIds.map((id) => this._chartPointers.get(id)).filter(Boolean);
      if (!rect.width || !plotWidth || points.length !== pointerIds.length) return;
      const startX = points.reduce((sum, current) => sum + current.x, 0) / points.length;
      const scope = plot.hasAttribute?.('data-energy-plot') || plot.dataset?.energyPlot !== undefined ? 'energy' : 'params';
      const dataGroup = chart.querySelector('[data-role="chart-data"]');
      const energyMetric = this._energyChartMetric || 'energy_total';
      const bufferedHistory = scope === 'energy' ? this._energyHistory?.[energyMetric] : this._history;
      const bufferedStart = scope === 'energy' ? this._energyHistoryBufferStart?.[energyMetric] : this._historyBufferStart;
      const bufferedEnd = scope === 'energy' ? this._energyHistoryBufferEnd?.[energyMetric] : this._historyBufferEnd;
      let pinchAlpha = 0.5;
      if (pointerType === 'touch' && points.length >= 2) {
        const chartW = chartWidth || 1;
        const plotLeft = rect.left + (x0 / chartW) * rect.width;
        const plotWidthPx = ((x1 - x0) / chartW) * rect.width;
        pinchAlpha = plotWidthPx > 0 ? Math.max(0, Math.min(1, (startX - plotLeft) / plotWidthPx)) : 0.5;
      }
      this._chartPan = {
        plot, chart, dataGroup, scope, energyMetric, pointerType, pointerIds, startX, deltaX: 0, rollerBase: Number(this._rollerPhase) || 0,
        x0, x1, previewNow: Date.now(), frame: null, frameKind: null, lastTransform: null,
        rangeMs: tEnd - tStart, plotWidth, pinchAlpha,
        startDistance: pointerType === 'touch' ? this._chartPointerDistance(points) : 1,
        currentDistance: pointerType === 'touch' ? this._chartPointerDistance(points) : 1,
        tStart, tEnd, live: false, committed: false,
        buf: Array.isArray(bufferedHistory) && bufferedHistory.length ? {
          start: Math.min(tStart, Number.isFinite(Number(bufferedStart)) && Number(bufferedStart) > 0 ? Number(bufferedStart) : (bufferedHistory[0]?.time?.getTime?.() || tStart)),
          end: Math.max(tEnd, Number.isFinite(Number(bufferedEnd)) && Number(bufferedEnd) > 0 ? Number(bufferedEnd) : (bufferedHistory.at(-1)?.time?.getTime?.() || tEnd)),
          items: bufferedHistory,
        } : null,
      };
      this._setChartGestureActive(plot, true);
      plot.classList.add('is-panning');
    }

    _chartPointerMove(event) {
      const pan = this._chartPan;
      if (!pan || !pan.pointerIds.includes(event.pointerId)) return;
      this._chartPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      this._queueChartPanPreview(pan);
      event.preventDefault?.();
    }

    _queueChartPanPreview(pan) {
      if (!pan || this._chartPan !== pan || pan.frame !== null) return;
      const preview = () => {
        pan.frame = null;
        pan.frameKind = null;
        if (this._chartPan === pan) this._updateChartPanFromPointers(pan, true);
      };
      if (typeof window.requestAnimationFrame === 'function') {
        pan.frameKind = 'raf';
        pan.frame = window.requestAnimationFrame(preview);
      } else {
        pan.frameKind = 'timeout';
        pan.frame = window.setTimeout(preview, 16);
      }
    }

    _cancelChartPanPreviewFrame(pan) {
      if (!pan || pan.frame === null || pan.frame === undefined) return;
      if (pan.frameKind === 'raf' && typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(pan.frame);
      else window.clearTimeout(pan.frame);
      pan.frame = null;
      pan.frameKind = null;
    }

    _updateChartPanFromPointers(pan, preview = false) {
      if (!pan || this._chartPan !== pan) return;
      const points = pan.pointerIds.map((id) => this._chartPointers.get(id)).filter(Boolean);
      if (points.length !== pan.pointerIds.length) return;
      const currentX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
      pan.deltaX = currentX - pan.startX;
      if (pan.pointerType === 'axis') this._setRollerPhase(pan, (pan.rollerBase || 0) + pan.deltaX);
      pan.currentDistance = pan.pointerType === 'touch' ? this._chartPointerDistance(points) : 1;
      const activationThreshold = pan.pointerType === 'touch' ? 8 : 2;
      const gestureChanged = pan.pointerType === 'touch'
        ? Math.abs((pan.currentDistance || 1) - (pan.startDistance || 1)) >= activationThreshold
        : Math.abs(pan.deltaX) >= activationThreshold;
      if (!pan.live && !gestureChanged) return;
      pan.live = true;
      if (preview) this._chartPanPreview(pan);
    }

    _chartPanTarget(pan, now = Date.now()) {
      const minRange = 1000;
      const maxRange = 366 * 24 * 3600e3;
      let floor = Number.isFinite(this._statsStart) ? this._statsStart : now - maxRange;
      const maxAvailableRange = Math.max(minRange, Math.min(maxRange, now - floor));
      const scale = pan.pointerType === 'touch' && pan.currentDistance > 0 ? pan.startDistance / pan.currentDistance : 1;
      const nextRange = Math.max(minRange, Math.min(maxAvailableRange, pan.rangeMs * scale));
      const shift = pan.pointerType === 'touch' ? 0 : this._chartPanShiftForDelta(pan.deltaX, pan.rangeMs, pan.plotWidth);
      let latestStart = now - nextRange;
      const alpha = Number.isFinite(pan.pinchAlpha) ? pan.pinchAlpha : 0.5;
      let start = (pan.pointerType === 'touch' && scale !== 1)
        ? (pan.tStart + alpha * pan.rangeMs) - alpha * nextRange
        : (pan.tStart + pan.tEnd) / 2 - shift - nextRange / 2;
      if (pan.buf && Number.isFinite(pan.buf.start) && pan.buf.start < pan.tStart) {
        floor = Math.max(floor, pan.buf.start);
      }
      start = Math.max(floor, Math.min(latestStart, start));
      return { start, end: start + nextRange };
    }

    // Preview by transforming cached SVG data only; axis labels and history are recalculated after release.
    _chartPanPreview(pan = this._chartPan) {
      if (!pan?.plot?.isConnected) return;
      const group = pan.dataGroup || pan.chart?.querySelector?.('[data-role="chart-data"]');
      if (!group) return;
      const { start, end } = this._chartPanTarget(pan, pan.previewNow || Date.now());
      const range = end - start;
      if (!(range > 0) || !(pan.x1 > pan.x0)) return;
      const k = pan.rangeMs / range;
      const tx = pan.x0 * (1 - k) + ((pan.tStart - start) / range) * (pan.x1 - pan.x0);
      const transform = `matrix(${k.toFixed(5)} 0 0 1 ${tx.toFixed(2)} 0)`;
      if (transform !== pan.lastTransform) {
        group.setAttribute('transform', transform);
        pan.lastTransform = transform;
      }
    }

    _chartPointerEnd(event) {
      const zoomDrag = this._chartZoomDrag;
      if (zoomDrag?.pointerId === event.pointerId) {
        this._chartZoomSelectionMove(event);
        this._setChartGestureActive(zoomDrag.plot, false);
        this._chartZoomDrag = null;
        this._chartZoomConfirmHandle = this._chartZoomWindow?.dirty ? zoomDrag.handle : null;
        this._updateChartZoomConfirmButton();
        try { zoomDrag.plot.releasePointerCapture(event.pointerId); } catch (_error) {}
        this._updateChartRangeSummary();
        this._flushDeferredChartUpdates();
        return;
      }
      const pan = this._chartPan;
      if (this._chartTouchScrubbing === event.pointerId) {
        this._chartTouchScrubbing = null;
        this._setChartGestureActive(this.shadowRoot.querySelector('[data-role="chart-plot"]'), false);
        this._flushChartScrubFrame();
        this._scrubCtx = null;
        if (this._scrubTime !== null) this._queueChartReadings(this._scrubTime, true);
      }
      if (!this._chartPointers.has(event.pointerId)) return;
      if (pan?.pointerIds.includes(event.pointerId)) {
        this._chartPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const points = pan.pointerIds.map((id) => this._chartPointers.get(id)).filter(Boolean);
        if (points.length === pan.pointerIds.length) {
          this._cancelChartPanPreviewFrame(pan);
          this._updateChartPanFromPointers(pan, false);
        }
        this._finishChartPan();
      }
      const pointerPlot = this._chartPointerPlots?.get(event.pointerId) || pan?.plot;
      this._chartPointers.delete(event.pointerId);
      this._chartPointerPlots?.delete(event.pointerId);
      try { pointerPlot?.releasePointerCapture(event.pointerId); } catch (_error) {}
      this._flushDeferredChartUpdates();
      if (pan?.committed) {
        if (pan.scope === 'energy') this._ensureEnergyHistory();
        else {
          this._ensureHistory();
          this._ensureVoltageHistory();
          this._ensurePowerHistory();
        }
      }
    }

    _finishChartPan() {
      const pan = this._chartPan;
      if (!pan) return;
      this._cancelChartPanPreviewFrame(pan);
      this._setChartGestureActive(pan.plot, false);
      this._chartPan = null;
      this._chartTouchScrubbing = null;
      pan.plot.classList.remove('is-panning');
      const pinchChanged = Math.abs((pan.currentDistance || 1) - (pan.startDistance || 1)) >= 8;
      if (!pan.live && !pinchChanged) return;
      const { start, end } = this._chartPanTarget(pan);
      if (this._panCovers(pan, start, end)) {
        this._panCommit(pan, start, end);
        if (pan.scope === 'energy') this._energyChartRefreshPending = true;
        else this._chartRefreshPending = true;
        return;
      }
      this._setCustomChartRange(start, end, pan.scope, true, true);
      pan.committed = true;
    }

    _chartHistoryKey() {
      const metricKey = this._chartMetric || 'power';
      return `${this._historyRange}${this._historyWindowToken()}:${metricKey}:${this._entity(metricKey)}`;
    }

    _panCovers(pan, start, end) {
      return !!pan.buf && pan.buf.start <= start + 1000 && pan.buf.end >= end - 120e3;
    }

    // Commit a range from cached points, then fetch one more visible-width of history off-screen.
    _panCommit(pan, start, end) {
      if (pan.scope === 'energy') {
        if (this._energyHistoryRange !== 'custom') this._energyReturnRange = this._energyHistoryRange;
        this._energyCustomRange = { start, end };
        this._energyHistoryRange = 'custom';
        this._energyHistory[pan.energyMetric] = pan.buf.items;
        this._energyHistoryKeys[pan.energyMetric] = '';
        this._energyHistoryAt[pan.energyMetric] = 0;
      } else {
        if (this._historyRange !== 'custom') this._historyReturnRange = this._historyRange;
        this._historyRequest += 1;
        this._historyLoading = false;
        this._voltageHistoryRequest += 1;
        this._voltageHistoryLoading = false;
        this._powerHistoryRequest += 1;
        this._powerHistoryLoading = false;
        this._historyCustomRange = { start, end };
        this._historyRange = 'custom';
        this._history = pan.buf.items;
        this._historyError = false;
        this._historyKey = '';
        this._historyAt = pan.buf.end;
        this._syncVoltageHistoryFromChart();
        this._syncPowerHistoryFromChart();
      }
      this._resetChartZoomSelection();
      if (!pan.committed) {
        pan.committed = true;
        this._clearChartScrub();
        this._updateChartDateRangeControls(pan.scope);
        const picker = this.shadowRoot.querySelector(`.chart-date-range[data-chart-scope="${pan.scope}"]`);
        if (picker) picker.open = false;
      }
    }

    _reloadChartHistory(deferChartRefresh = false, preserveHistory = false) {
      this._historyRequest += 1;
      this._historyLoading = false;
      this._historyKey = '';
      if (!preserveHistory) {
        this._history = [];
        this._historyBufferStart = 0;
        this._historyBufferEnd = 0;
      }
      this._voltageHistoryRequest += 1;
      this._voltageHistoryLoading = false;
      this._powerHistoryRequest += 1;
      this._powerHistoryLoading = false;
      this._voltageHistoryKey = '';
      if (!preserveHistory) this._voltageHistory = [];
      this._powerHistoryKey = '';
      if (!preserveHistory) this._powerHistory = [];
      if (deferChartRefresh) this._chartRefreshPending = true;
      else {
        this._refreshChart();
        this._ensureHistory();
      }
    }

    // Real voltage samples only: outage zeros are not measurements and must not count as a minimum or lower the average.
    _realVoltagePoints(history, bounds) {
      const lowest = CHART_METRICS.voltage.plausible[0];
      const from = Math.max(bounds.start, Number.isFinite(this._statsStart) ? this._statsStart : -Infinity);
      const points = [];
      let prior = null;
      (Array.isArray(history) ? history : []).forEach((item) => {
        const t = item.time?.getTime?.();
        if (!Number.isFinite(t) || !Number.isFinite(item.value) || t > bounds.end) return;
        const real = !item.outage && item.value >= lowest;
        if (t < from) { prior = real ? { t: from, v: item.value } : null; return; }
        if (real) points.push({ t, v: item.value });
      });
      if (prior && !points.some((point) => point.t === from)) points.unshift(prior);
      return points;
    }

    _chartData(history = this._history, metricKey = this._chartMetric || 'power', options = {}) {
      const width = Math.max(280, Math.round(this._chartW || 985));
      const range = options.range ?? this._historyRange;
      const customRange = options.customRange ?? this._historyCustomRange;
      const bounds = options.bounds || this._historyBounds(range, Date.now(), customRange);
      const { start: tStart, end: tEnd } = bounds;
      const rangeMs = tEnd - tStart;
      const series = this._bucketHistory(tStart, tEnd, width < 520 ? 48 : 96, history);
      if (!series.length) {
        const prior = Array.isArray(history) ? history.filter((p) => p.time?.getTime?.() <= tStart && Number.isFinite(p.value)).at(-1) : null;
        if (prior) {
          const steadySeries = [{ t: tStart, v: prior.value }, { t: tEnd, v: prior.value }];
          return { series: steadySeries, tStart, tEnd, rangeMs, steady: true };
        }
        return null;
      }
      if (options.includeCurrent === false) {
        const terminal = history.at(-1);
        const terminalTime = terminal?.time?.getTime?.();
        const last = series.at(-1);
        if (terminalTime === tEnd && Number.isFinite(terminal.value) && (last?.t !== tEnd || last?.v !== terminal.value)) {
          series.push({ t: tEnd, v: terminal.value });
        }
      }
      const current = Object.hasOwn(options, 'currentValue') ? options.currentValue : options.includeCurrent === false ? null : this._num(metricKey);
      const [minValid, maxValid] = CHART_METRICS[metricKey].plausible;
      if (current !== null && Number.isFinite(current) && current >= minValid && current <= maxValid && (options.includeCurrent === false || tEnd >= Date.now() - 60e3)) series.push({ t: tEnd, v: current });
      return { series, tStart, tEnd, rangeMs };
    }

    _chartScale(series, metricKey = this._chartMetric || 'power') {
      if (metricKey === 'voltage') {
        // Outage zeros are drawn on the bottom edge; the axis fits only real voltage so small swings stay visible.
        const real = series.map((point) => point.v).filter((value) => value >= CHART_METRICS.voltage.plausible[0]);
        if (!real.length) return { lo: 0, ...this._niceScale(Math.max(...series.map((point) => point.v), 0)) };
        // Real minimum and maximum with a 2 V margin, rounded outwards to 5 V; grid lines use a coarser round step.
        const lo = Math.floor((Math.min(...real) - 2) / 5) * 5;
        const hi = Math.max(Math.ceil((Math.max(...real) + 2) / 5) * 5, lo + 10);
        const step = [5, 10, 20, 25, 50, 100].find((candidate) => (hi - lo) / candidate <= 5) || 100;
        const ticks = [];
        for (let tick = Math.ceil(lo / step) * step; tick <= hi; tick += step) ticks.push(tick);
        return { lo, max: hi, step, count: ticks.length - 1, ticks };
      }
      if (metricKey === 'frequency') {
        // Mains frequency barely moves, so the axis fits the real samples (in 0.01 Hz units) instead of starting at zero.
        const [lowest, highest] = CHART_METRICS.frequency.plausible;
        const real = series.map((point) => point.v).filter((value) => Number.isFinite(value) && value >= lowest && value <= highest);
        if (!real.length) return { lo: 49, max: 51, step: 0.5, count: 4, ticks: [49, 49.5, 50, 50.5, 51] };
        const lo = Math.floor((Math.min(...real) * 100 - 5) / 10) * 10;
        const hi = Math.max(Math.ceil((Math.max(...real) * 100 + 5) / 10) * 10, lo + 40);
        const step = [5, 10, 20, 25, 50, 100, 200, 500, 1000].find((candidate) => (hi - lo) / candidate <= 5) || 1000;
        const ticks = [];
        for (let tick = Math.ceil(lo / step) * step; tick <= hi; tick += step) ticks.push(tick / 100);
        return { lo: lo / 100, max: hi / 100, step: step / 100, count: ticks.length - 1, ticks };
      }
      return { lo: 0, ...this._niceScale(Math.max(...series.map((point) => point.v), 0)) };
    }

    _niceScale(maximum) {
      const target = Math.max(maximum * 1.06, 50);
      for (const step of [20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000]) {
        const count = Math.ceil(target / step);
        if (count <= 4) return { step, count: Math.max(2, count), max: Math.max(2, count) * step };
      }
      const step = Math.ceil(target / 4 / 10000) * 10000;
      return { step, count: 4, max: step * 4 };
    }

    // Splits bucketed points wherever a whole bucket has no data, so a missing stretch stays empty instead of being bridged.
    _chartSegments(points, bucketMs) {
      const segments = [];
      let current = [];
      points.forEach((point, index) => {
        if (index > 0 && point.t - points[index - 1].t > bucketMs * 1.5) {
          segments.push(current);
          current = [];
        }
        current.push(point);
      });
      if (current.length) segments.push(current);
      return segments;
    }

    _smoothPath(points, lowest, highest) {
      if (!points.length) return '';
      const fix = (n) => n.toFixed(1);
      const clampY = (y) => Math.min(highest, Math.max(lowest, y));
      let d = `M${fix(points[0].x)} ${fix(points[0].y)}`;
      for (let i = 0; i < points.length - 1; i += 1) {
        let p0 = points[i - 1] || points[i]; const p1 = points[i]; const p2 = points[i + 1]; let p3 = points[i + 2] || p2;
        if (Math.abs(p2.x - p1.x) < 0.05) { d += ` L${fix(p2.x)} ${fix(p2.y)}`; continue; }
        if (Math.abs(p1.x - p0.x) < 0.05) p0 = p1;
        if (Math.abs(p3.x - p2.x) < 0.05) p3 = p2;
        d += ` C${fix(p1.x + (p2.x - p0.x) / 6)} ${fix(clampY(p1.y + (p2.y - p0.y) / 6))} ${fix(p2.x - (p3.x - p1.x) / 6)} ${fix(clampY(p2.y - (p3.y - p1.y) / 6))} ${fix(p2.x)} ${fix(p2.y)}`;
      }
      return d;
    }

    _bucketHistory(start, end, count, sourceHistory = this._history) {
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || count < 1) return [];
      const bucketMs = (end - start) / count;
      const buckets = Array.from({ length: count }, () => ({ weighted: 0, duration: 0, first: null, last: null, min: null, minPositive: null, max: null, edges: [] }));
      const history = Array.isArray(sourceHistory) ? sourceHistory : [];

      for (let index = 0; index < history.length; index += 1) {
        const point = history[index];
        const pointTime = point.time?.getTime?.();
        const nextTime = index + 1 < history.length ? history[index + 1].time?.getTime?.() : end;
        if (!Number.isFinite(pointTime) || !Number.isFinite(nextTime) || !Number.isFinite(point.value)) continue;

        const intervalStart = Math.max(start, pointTime);
        const intervalEnd = Math.min(end, nextTime);
        if (intervalEnd <= intervalStart) continue;
        const previous = index > 0 ? history[index - 1] : null;
        const edge = previous && Boolean(previous.outage) !== Boolean(point.outage) && Number.isFinite(previous.value) && pointTime >= start && pointTime < end
          ? [{ t: pointTime, v: previous.value, order: index - 0.5 }, { t: pointTime, v: point.value, order: index }] : null;

        let bucketIndex = Math.max(0, Math.floor((intervalStart - start) / bucketMs));
        while (bucketIndex < count && start + bucketIndex * bucketMs < intervalEnd) {
          const bucketStart = start + bucketIndex * bucketMs;
          const overlap = Math.max(0, Math.min(intervalEnd, bucketStart + bucketMs) - Math.max(intervalStart, bucketStart));
          if (overlap > 0) {
            const bucket = buckets[bucketIndex];
            if (edge && pointTime >= bucketStart && pointTime < bucketStart + bucketMs) bucket.edges.push(...edge);
            const sample = { t: Math.max(intervalStart, bucketStart), v: point.value, order: index };
            bucket.weighted += point.value * overlap;
            bucket.duration += overlap;
            if (!bucket.first) bucket.first = sample;
            bucket.last = sample;
            if (!bucket.min || sample.v < bucket.min.v) bucket.min = sample;
            if (sample.v > 0 && (!bucket.minPositive || sample.v < bucket.minPositive.v)) bucket.minPositive = sample;
            if (!bucket.max || sample.v > bucket.max.v) bucket.max = sample;
          }
          bucketIndex += 1;
        }
      }

      // Keep measured bucket extrema so brief PZEM power spikes survive chart reduction.
      return buckets.flatMap((bucket, index) => {
        if (!bucket.duration) return [];
        if (bucket.min.v === bucket.max.v && !bucket.edges.length) return [{ t: start + (index + 0.5) * bucketMs, v: bucket.weighted / bucket.duration }];
        const seen = new Set();
        return [bucket.first, bucket.min, bucket.minPositive, bucket.max, bucket.last, ...bucket.edges]
          .filter(Boolean)
          .sort((a, b) => a.t - b.t || a.order - b.order)
          .filter((point) => {
            const key = `${point.t}:${point.v}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .map(({ t, v }) => ({ t, v }));
      });
    }

    // A knurled jog roller: dragging it shifts the ridges so it looks like a drum turning under the finger.
    _chartPanAxisHtml(x0, x1, y, height, scope = 'params') {
      const id = (name) => this._id(`${scope}-roller-${name}`);
      const top = y + 3;
      const h = height - 6;
      const w = x1 - x0;
      const radius = Math.min(h / 2, 13);
      const pitch = 12;
      const phase = ((Number(this._rollerPhase) || 0) % pitch).toFixed(1);
      return `<defs><pattern id="${id('ridges')}" data-roller-pattern="true" patternUnits="userSpaceOnUse" x="${x0}" y="${top}" width="${pitch}" height="${h}" patternTransform="translate(${phase} 0)"><rect width="${pitch}" height="${h}" fill="#0d2136"/><rect x="0" width="2.4" height="${h}" fill="#4f86ad"/><rect x="2.4" width="3.2" height="${h}" fill="#a9defc" opacity=".38"/><rect x="8.6" width="3.4" height="${h}" fill="#02080f" opacity=".6"/></pattern><linearGradient id="${id('shade')}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity=".08"/><stop offset=".55" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></linearGradient><linearGradient id="${id('ends')}" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#020912" stop-opacity=".85"/><stop offset=".07" stop-color="#020912" stop-opacity="0"/><stop offset=".93" stop-color="#020912" stop-opacity="0"/><stop offset="1" stop-color="#020912" stop-opacity=".85"/></linearGradient><clipPath id="${id('clip')}"><rect x="${x0}" y="${top}" width="${w}" height="${h}" rx="${radius}"/></clipPath></defs><g class="chart-roller" aria-hidden="true"><g clip-path="url(#${id('clip')})"><rect x="${x0}" y="${top}" width="${w}" height="${h}" fill="url(#${id('ridges')})"/><rect x="${x0}" y="${top}" width="${w}" height="${h}" fill="url(#${id('shade')})"/><rect x="${x0}" y="${top}" width="${w}" height="${h}" fill="url(#${id('ends')})"/></g><rect class="chart-roller-rim" x="${x0}" y="${top}" width="${w}" height="${h}" rx="${radius}"/></g><rect class="chart-pan-axis" data-chart-pan-axis="true" x="${x0}" y="${y}" width="${w}" height="${height}" aria-hidden="true"/>`;
    }

    _setRollerPhase(pan, value) {
      this._rollerPhase = value;
      let pattern = pan.rollerPattern;
      if (!pattern || pattern.isConnected === false) pattern = pan.rollerPattern = this.shadowRoot?.querySelector?.('[data-roller-pattern]');
      if (pattern) pattern.setAttribute('patternTransform', `translate(${(value % 12).toFixed(1)} 0)`);
    }

    _chartSvg(metricKey = this._chartMetric || 'power', history = this._history, scope = 'params', loading = this._historyLoading) {
      if (loading && !history.length) return `<div class="chart-empty">${this._escape(this._t('loading'))}</div>`;
      const isEnergy = scope === 'energy';
      if (!isEnergy) history = this._alignHistoryToVoltage(history, metricKey);
      const range = isEnergy ? this._energyHistoryRange : this._historyRange;
      const customRange = isEnergy ? this._energyCustomRange : this._historyCustomRange;
      const bounds = isEnergy ? this._energyHistoryBounds() : this._historyBounds();
      const width = Math.max(280, Math.round(this._chartW || 985));
      const narrow = width < 520;
      const panStripHeight = 34;
      const height = (narrow ? 200 : 228) + panStripHeight;
      const x0 = narrow ? 56 : 70; const x1 = width - (narrow ? 14 : 20); const y0 = 26;
      const panStripY = height - panStripHeight; const y1 = panStripY - 30;
      let data = this._chartData(history, metricKey, { range, customRange, bounds, includeCurrent: !isEnergy });
      if (!data) {
        if (!isEnergy) this._chartPts = [];
        if (loading && (!history || !history.length)) return `<div class="chart-empty">${this._escape(this._t('loading'))}</div>`;
        if (history && history.length > 0) {
          const nearest = history.reduce((closest, pt) => {
            const ptT = pt.time?.getTime?.() || 0;
            const dist = Math.min(Math.abs(ptT - bounds.start), Math.abs(ptT - bounds.end));
            return !closest || dist < closest.dist ? { pt, dist } : closest;
          }, null);
          if (nearest?.pt && Number.isFinite(nearest.pt.value)) {
            data = { series: [{ t: bounds.start, v: nearest.pt.value }, { t: bounds.end, v: nearest.pt.value }], tStart: bounds.start, tEnd: bounds.end, rangeMs: bounds.end - bounds.start, steady: true };
          }
        }
        if (!data) return `<div class="chart-empty">${this._escape(this._t('no_history'))}</div>`;
      }
      const { series, tStart, tEnd, rangeMs } = data;
      const scale = this._chartScale(series, metricKey);
      const metric = CHART_METRICS[metricKey];
      const unit = metric.unit(this._lang(), this._currencyCode());
      const X = (t) => x0 + Math.min(1, Math.max(0, (t - tStart) / rangeMs)) * (x1 - x0);
      const Y = (v) => y1 - ((Math.max(scale.lo, Math.min(scale.max, v)) - scale.lo) / (scale.max - scale.lo)) * (y1 - y0);
      const pts = series.map((point) => ({ x: X(point.t), y: Y(point.v), v: point.v, t: point.t }));
      if (!isEnergy) this._chartPts = pts;
      const histStart = Array.isArray(history) && history.length ? (history[0].time?.getTime?.() || tStart) : tStart;
      const histEnd = Array.isArray(history) && history.length ? (history.at(-1).time?.getTime?.() || tEnd) : tEnd;
      const bufferStart = !isEnergy ? Math.min(tStart, histStart) : tStart;
      const bufferEnd = !isEnergy ? Math.max(tEnd, histEnd) : tEnd;
      const hasBuffer = bufferStart < tStart || bufferEnd > tEnd;
      const bufferCount = Math.min(288, Math.ceil(((bufferEnd - bufferStart) / rangeMs) * (width < 520 ? 48 : 96)));
      const bufferSeries = !isEnergy && hasBuffer
        ? this._bucketHistory(bufferStart, bufferEnd, bufferCount, history)
        : series;
      const bucketMs = hasBuffer ? (bufferEnd - bufferStart) / bufferCount : rangeMs / (width < 520 ? 48 : 96);
      const splitAtGaps = !isEnergy && (hasBuffer || !data.steady);
      const pathSegments = (splitAtGaps ? this._chartSegments(bufferSeries, bucketMs) : [bufferSeries])
        .filter((segment) => segment.length)
        .map((segment) => {
          const segmentPts = segment.map((point) => ({
            x: x0 + ((point.t - tStart) / rangeMs) * (x1 - x0),
            y: Y(point.v),
          }));
          // A lone bucket between two gaps still gets a short visible stroke instead of disappearing.
          if (segmentPts.length === 1) segmentPts.push({ x: segmentPts[0].x + 1.5, y: segmentPts[0].y });
          return segmentPts;
        });
      const line = pathSegments.map((segmentPts) => this._smoothPath(segmentPts, y0, y1)).join(' ');
      const area = pathSegments.map((segmentPts) => `${this._smoothPath(segmentPts, y0, y1)} L${segmentPts.at(-1).x.toFixed(1)} ${y1} L${segmentPts[0].x.toFixed(1)} ${y1} Z`).join(' ');
      const tickValues = scale.ticks || Array.from({ length: scale.count + 1 }, (_, index) => scale.lo + index * scale.step);
      const horizontal = tickValues.map((tickValue, index) => {
        const y = Y(tickValue);
        return `<path d="M${x0} ${y.toFixed(1)}H${x1}"/><text x="${x0 - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end">${this._escape(tickValue.toLocaleString(this._locale(), { maximumFractionDigits: metric.digits }))}${index === tickValues.length - 1 ? ` ${unit}` : ''}</text>`;
      }).join('');
      const longRange = range === 'week' || range === 'month' || (range === 'custom' || range === 'since') && rangeMs > 24 * 3600e3;
      const secondPrecision = range === 'custom' && rangeMs < 60e3;
      const vertical = [0, 1, 2, 3, 4].map((index) => {
        const x = x0 + index * ((x1 - x0) / 4);
        const time = new Date(tStart + rangeMs * index / 4);
        const label = longRange ? time.toLocaleDateString(this._locale(), { day: '2-digit', month: '2-digit' }) : time.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', ...(secondPrecision ? { second: '2-digit' } : {}), hour12: false });
        const show = !narrow || index % 2 === 0;
        return `<path d="M${x.toFixed(1)} ${y0}V${y1}"/>${show ? `<text data-time-tick="${index}" x="${x.toFixed(1)}" y="${panStripY - 8}" text-anchor="${index === 0 ? 'start' : index === 4 ? 'end' : 'middle'}">${this._escape(label)}</text>` : ''}`;
      }).join('');
      const last = pts[pts.length - 1];
      const current = isEnergy ? (series[series.length - 1]?.v ?? null) : this._num(metricKey);
      const [minValid, maxValid] = metric.plausible;
      const hasCurrent = current !== null && current >= minValid && current <= maxValid && (isEnergy || tEnd >= Date.now() - 60e3);
      const latest = hasCurrent ? `${current.toLocaleString(this._locale(), { maximumFractionDigits: metric.digits })} ${unit}` : '';
      const tagX = Math.min(Math.max(last.x - 42, x0 - 8), width - 86);
      const tagY = Math.max(2, last.y - 44);
      const svgId = (name) => this._id(isEnergy ? `energy-${metricKey}-${name}` : name);
      const chartTitle = isEnergy ? (metricKey === 'energy_total' ? this._t('energy_chart_title') : this._t('cost_chart_title')) : this._t('chart_title');
      const zoomOverlay = !isEnergy ? this._chartZoomSelectionSvg(tStart, tEnd, x0, x1, y0, y1) : '';
      const panAxis = this._chartPanAxisHtml(x0, x1, panStripY, panStripHeight, 'params');
      return `<svg class="chart" data-chart-scope="${scope}" data-chart-min="${scale.lo}" data-chart-max="${scale.max}" data-chart-start="${tStart}" data-chart-end="${tEnd}" data-chart-w="${width}" data-chart-h="${height}" data-chart-x0="${x0}" data-chart-x1="${x1}" data-chart-y0="${y0}" data-chart-y1="${y1}" viewBox="0 0 ${width} ${height}" role="group" aria-label="${this._escape(chartTitle)}"><defs><linearGradient id="${svgId('area')}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0a96ff" stop-opacity=".5"/><stop offset="1" stop-color="#0a96ff" stop-opacity=".02"/></linearGradient><filter id="${svgId('line-glow')}" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="3"/></filter><clipPath id="${svgId('plot-clip')}"><rect x="${x0}" y="0" width="${x1 - x0}" height="${height}"/></clipPath></defs><g class="chart-grid">${horizontal}${vertical}</g><g class="chart-clip-wrapper" clip-path="url(#${svgId('plot-clip')})"><g class="chart-data" data-role="chart-data"><path d="${area}" fill="url(#${svgId('area')})"/><path d="${line}" class="chart-glow" filter="url(#${svgId('line-glow')})"/><path d="${line}" class="chart-line"/></g></g><path class="chart-cross" data-role="chart-cross" d="M${last.x.toFixed(1)} ${y0}V${y1}" visibility="hidden"/><circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="6" class="chart-dot" data-role="chart-dot" visibility="${hasCurrent ? 'visible' : 'hidden'}"/><rect x="${tagX.toFixed(1)}" y="${tagY.toFixed(1)}" width="84" height="30" rx="10" class="chart-tag" data-role="chart-tag" visibility="${hasCurrent ? 'visible' : 'hidden'}"/><text x="${(tagX + 42).toFixed(1)}" y="${(tagY + 20).toFixed(1)}" text-anchor="middle" class="chart-tag-text" data-role="chart-tag-text" visibility="${hasCurrent ? 'visible' : 'hidden'}">${this._escape(latest)}</text><text x="${(tagX + 42).toFixed(1)}" y="${(tagY + 37).toFixed(1)}" text-anchor="middle" class="chart-tag-sub" data-role="chart-tag-sub" visibility="hidden"></text>${zoomOverlay}${panAxis}</svg>`;
    }

    _energyHistoryBars(history, bounds = this._energyHistoryBounds(), range = this._energyHistoryRange) {
      if (!Number.isFinite(bounds?.start) || !Number.isFinite(bounds?.end) || bounds.end <= bounds.start || !Array.isArray(history) || history.length < 2) return [];
      const daily = range === 'week' || range === 'month' || range === 'custom' && bounds.end - bounds.start > 24 * 3600e3;
      const bins = [];
      if (range === 'hour' && bounds.end - bounds.start <= 3600e3 + 1000) {
        const startDate = new Date(bounds.start);
        const endDate = new Date(bounds.end);
        const timeFormat = { hour: '2-digit', minute: '2-digit', hour12: false };
        bins.push({
          start: bounds.start,
          end: bounds.end,
          value: 0,
          label: startDate.toLocaleTimeString(this._locale(), { hour: '2-digit', hour12: false }),
          fullLabel: `${startDate.toLocaleString(this._locale(), { month: 'short', day: '2-digit', ...timeFormat })}–${endDate.toLocaleString(this._locale(), { month: 'short', day: '2-digit', ...timeFormat })}`,
        });
      } else {
        let cursor = bounds.start;
        while (cursor < bounds.end && bins.length < 10000) {
          let next;
          if (daily) {
            const boundary = new Date(cursor);
            boundary.setHours(0, 0, 0, 0);
            boundary.setDate(boundary.getDate() + 1);
            next = boundary.getTime();
          } else if (range === 'hour') {
            next = cursor + 3600e3;
          } else {
            const boundary = new Date(cursor);
            boundary.setMinutes(0, 0, 0);
            next = boundary.getTime() + 3600e3;
          }
          if (next <= cursor) next = cursor + (daily ? 24 * 3600e3 : 3600e3);
          const stop = Math.min(next, bounds.end);
          const date = new Date(cursor);
          const shortLabel = daily
            ? date.toLocaleDateString(this._locale(), range === 'week' ? { weekday: 'short', day: '2-digit' } : range === 'month' ? { day: '2-digit' } : { day: '2-digit', month: '2-digit' })
            : date.toLocaleTimeString(this._locale(), { hour: '2-digit', hour12: false });
          const fullLabel = daily
            ? date.toLocaleDateString(this._locale(), { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
            : `${date.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', hour12: false })}–${new Date(stop).toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', hour12: false })}`;
          bins.push({ start: cursor, end: stop, value: 0, label: shortLabel, fullLabel });
          cursor = stop;
        }
      }
      if (!daily) {
        const counts = new Map();
        bins.forEach((bin) => counts.set(bin.label, (counts.get(bin.label) || 0) + 1));
        const offset = (timestamp) => {
          const minutes = -new Date(timestamp).getTimezoneOffset();
          const sign = minutes >= 0 ? '+' : '-';
          const absolute = Math.abs(minutes);
          const hours = String(Math.floor(absolute / 60)).padStart(2, '0');
          const remainder = absolute % 60;
          return `UTC${sign}${hours}${remainder ? `:${String(remainder).padStart(2, '0')}` : ''}`;
        };
        const timeWithOffset = (timestamp) => {
          const date = new Date(timestamp);
          return `${date.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', hour12: false })} ${offset(timestamp)}`;
        };
        bins.forEach((bin) => {
          if (counts.get(bin.label) > 1) {
            bin.label = `${bin.label} ${offset(bin.start)}`;
            bin.fullLabel = `${timeWithOffset(bin.start)}–${timeWithOffset(bin.end)}`;
          }
        });
      }
      const points = history
        .filter((point) => point?.time && Number.isFinite(point.time.getTime()) && Number.isFinite(point.value))
        .slice()
        .sort((a, b) => a.time.getTime() - b.time.getTime());
      const binAt = (timestamp) => {
        const sampleTime = Math.max(bounds.start, Math.min(timestamp, bounds.end - 1));
        return bins.find((bin) => sampleTime >= bin.start && sampleTime < bin.end);
      };
      for (let index = 1; index < points.length; index += 1) {
        const previous = points[index - 1];
        const current = points[index];
        const delta = current.value - previous.value;
        if (!(delta > 0)) continue;
        const intervalStart = previous.time.getTime();
        const intervalEnd = current.time.getTime();
        if (intervalEnd <= intervalStart) {
          if (intervalEnd >= bounds.start && intervalEnd < bounds.end) {
            const bin = binAt(intervalEnd);
            if (bin) bin.value += delta;
          }
          continue;
        }
        // The increase is spread over the whole interval between two samples. Only the part inside the window is kept,
        // so an interval that began before the window contributes its visible share and never lands in the first bar.
        const from = Math.max(bounds.start, intervalStart);
        const to = Math.min(bounds.end, intervalEnd);
        if (to <= from) continue;
        const duration = intervalEnd - intervalStart;
        for (const bin of bins) {
          const overlap = Math.max(0, Math.min(to, bin.end) - Math.max(from, bin.start));
          if (overlap > 0) bin.value += delta * (overlap / duration);
        }
      }
      const telemetry = this._energyTelemetryUnavailable?.();
      if (telemetry && bins.length) {
        bins.forEach((bin, index) => {
          if (Number.isFinite(telemetry.since) ? bin.end > telemetry.since : index === bins.length - 1) bin.unavailable = true;
        });
      }
      return bins;
    }

    _todayEnergyFromHistory(metricKey = 'energy_total') {
      const history = this._energyHistory?.[metricKey];
      if (!Array.isArray(history) || history.length < 2) return null;
      const now = Date.now();
      const midnight = new Date(now);
      midnight.setHours(0, 0, 0, 0);
      let mTime = midnight.getTime();
      if (Number.isFinite(this._statsStart)) {
        mTime = Math.max(mTime, this._statsStart);
      }
      const bounds = { start: mTime, end: now };
      if (bounds.end <= bounds.start) return 0;
      const bars = this._energyHistoryBars(history, bounds, 'day');
      if (!bars.length) return null;
      let total = 0;
      for (const bar of bars) {
        if (Number.isFinite(bar.value) && bar.value > 0) total += bar.value;
      }
      return total;
    }

    _energyTelemetryUnavailable() {
      const status = this._displayStatus?.();
      if (!status || status.pzemOnline || !(status.pzemOffline || status.waitingForPzem || status.esp === 'off')) return null;
      const state = this._state?.('mains');
      const since = Date.parse(state?.last_changed || state?.last_updated || '');
      const message = status.pzemOffline ? this._t('pzem_offline_banner') : status.esp === 'off' ? this._t('offline_banner') : status.waitingForPzem ? this._t('detecting') : this._t('source_unknown');
      return { since, message };
    }

    _energyBarScale(maximum, metricKey) {
      if (!(maximum > 0) || !Number.isFinite(maximum)) {
        const step = metricKey === 'energy_total' ? 0.1 : 1;
        return { step, count: 4, max: step * 4 };
      }
      const target = maximum * 1.08;
      const rawStep = target / 4;
      const magnitude = 10 ** Math.floor(Math.log10(rawStep));
      const step = [1, 2, 2.5, 5, 10].map((factor) => factor * magnitude).find((value) => value >= rawStep) || magnitude * 10;
      const count = Math.max(1, Math.ceil(target / step));
      return { step, count, max: count * step };
    }

    _energyBarSelectionHtml(metricKey = this._energyChartMetric || 'energy_total') {
      const bars = this._energyHistoryBars(this._energyHistory?.[metricKey] || [], this._energyHistoryBounds(), this._energyHistoryRange);
      const offlineNote = bars.some((bar) => bar.unavailable)
        ? `<div class="energy-offline-note">${this._escape(this._energyTelemetryUnavailable()?.message || this._t('source_unknown'))}</div>` : '';
      const selected = this._energySelectedBar;
      if (!selected || selected.metricKey !== metricKey) return offlineNote;
      const bar = bars.find((candidate) => candidate.start === selected.start);
      if (!bar || bar.unavailable) { this._energySelectedBar = null; return offlineNote; }
      const metric = CHART_METRICS[metricKey];
      const unit = metric.unit(this._lang(), this._currencyCode());
      const value = `${bar.value.toLocaleString(this._locale(), { maximumFractionDigits: metric.digits })} ${unit}`;
      return `${offlineNote}<div class="energy-selection-detail"><span>${this._escape(this._t('energy_selected_interval'))}</span><time>${this._escape(bar.fullLabel)}</time><b>${this._escape(value)}</b></div>`;
    }

    _energyBarSvg(metricKey = this._energyChartMetric || 'energy_total', history = this._energyHistory[metricKey], loading = this._energyHistoryLoading[metricKey]) {
      if (loading && !history?.length) return `<div class="chart-empty">${this._escape(this._t('loading'))}</div>`;
      if (metricKey === 'energy_total' && this._energyHistoryUnitFactor(metricKey) === null) {
        return `<div class="chart-empty">${this._escape(this._t('energy_unit_unsupported'))}</div>`;
      }
      const range = this._energyHistoryRange;
      const bounds = this._energyHistoryBounds();
      const visibleBars = this._energyHistoryBars(history, bounds, range);
      if (!visibleBars.length) return `<div class="chart-empty">${this._escape(this._t('no_history'))}</div>`;
      const bufferStart = Math.min(bounds.start, Number(this._energyHistoryBufferStart?.[metricKey]) || bounds.start);
      const bufferEnd = Math.max(bounds.end, Number(this._energyHistoryBufferEnd?.[metricKey]) || bounds.end);
      const bufferedBars = bufferStart < bounds.start
        ? this._energyHistoryBars(history, { start: bufferStart, end: bufferEnd }, range).filter((bar) => bar.end <= bounds.start || bar.start >= bounds.end)
        : [];
      const bars = [...bufferedBars, ...visibleBars];
      const visibleIndexByStart = new Map(visibleBars.map((bar, index) => [bar.start, index]));
      const metric = CHART_METRICS[metricKey];
      const unit = metric.unit(this._lang(), this._currencyCode());
      const maximum = Math.max(0, ...visibleBars.filter((bar) => !bar.unavailable).map((bar) => bar.value));
      const scale = this._energyBarScale(maximum, metricKey);
      const width = Math.max(280, Math.round(this._chartW || 985));
      const narrow = width < 520;
      const panStripHeight = 34;
      const height = (narrow ? 200 : 228) + panStripHeight;
      const x0 = narrow ? 56 : 70;
      const x1 = width - (narrow ? 14 : 20);
      const y0 = 26;
      const panStripY = height - panStripHeight;
      const y1 = panStripY - 30;
      const plotWidth = x1 - x0;
      const visibleRange = Math.max(1, bounds.end - bounds.start);
      const slotFor = (bar) => plotWidth * Math.max(1, bar.end - bar.start) / visibleRange;
      const barWidthFor = (bar) => Math.max(2, Math.min(24, slotFor(bar) * 0.68));
      const Y = (value) => y1 - (Math.max(0, Math.min(scale.max, value)) / scale.max) * (y1 - y0);
      const horizontal = Array.from({ length: scale.count + 1 }, (_, index) => {
        const tick = index * scale.step;
        const y = Y(tick);
        const text = tick.toLocaleString(this._locale(), { maximumFractionDigits: metric.digits });
        return `<path d="M${x0} ${y.toFixed(1)}H${x1}"/><text x="${x0 - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end">${this._escape(text)}${index === scale.count ? ` ${this._escape(unit)}` : ''}</text>`;
      }).join('');
      const labelStep = Math.max(1, Math.ceil(visibleBars.length / (narrow ? 6 : 12)));
      const vertical = bars.map((bar) => {
        const center = x0 + ((bar.start + bar.end) / 2 - bounds.start) / visibleRange * plotWidth;
        const visibleIndex = visibleIndexByStart.get(bar.start);
        const show = visibleIndex === 0 || visibleIndex === visibleBars.length - 1 || Number.isInteger(visibleIndex) && visibleIndex % labelStep === 0;
        return show ? `<text class="chart-axis-label" x="${center.toFixed(1)}" y="${panStripY - 8}" text-anchor="middle">${this._escape(bar.label)}</text>` : '';
      }).join('');
      const fill = metricKey === 'cost_total' ? '#f5b94c' : '#16b5ff';
      const rects = bars.map((bar) => {
        const center = x0 + ((bar.start + bar.end) / 2 - bounds.start) / visibleRange * plotWidth;
        const barWidth = barWidthFor(bar);
        if (bar.unavailable) return `<text class="energy-bar-unavailable" x="${center.toFixed(1)}" y="${(y1 - 7).toFixed(1)}" text-anchor="middle" role="img" aria-label="${this._escape(this._energyTelemetryUnavailable()?.message || this._t('source_unknown'))}">—</text>`;
        const x = center - barWidth / 2;
        const y = Y(bar.value);
        const rectHeight = Math.max(1, y1 - y);
        const value = bar.value.toLocaleString(this._locale(), { maximumFractionDigits: metric.digits });
        const aria = `${bar.fullLabel}: ${value} ${unit}`;
        const visibleIndex = visibleIndexByStart.get(bar.start);
        const selected = this._energySelectedBar?.metricKey === metricKey && this._energySelectedBar.start === bar.start;
        const interactive = Number.isInteger(visibleIndex);
        return `<rect class="energy-bar${selected ? ' selected' : ''}" x="${x.toFixed(1)}" y="${(y1 - rectHeight).toFixed(1)}" width="${barWidth.toFixed(1)}" height="${rectHeight.toFixed(1)}" rx="3" fill="${fill}"${interactive ? ` role="button" tabindex="0" aria-pressed="${selected}" data-energy-bar="${visibleIndex}" data-energy-start="${bar.start}" data-energy-value="${bar.value}" aria-label="${this._escape(aria)}"` : ''}><title>${this._escape(aria)}</title></rect>`;
      }).join('');
      const title = metricKey === 'energy_total' ? this._t('energy_chart_title') : this._t('cost_chart_title');
      const clipId = this._id(`energy-${metricKey}-plot-clip`);
      const plotClip = `<clipPath id="${clipId}"><rect x="${x0}" y="0" width="${plotWidth}" height="${height}"/></clipPath>`;
      return `<svg class="energy-bars" data-chart-scope="energy" data-chart-start="${bounds.start}" data-chart-end="${bounds.end}" data-chart-w="${width}" data-chart-h="${height}" data-chart-x0="${x0}" data-chart-x1="${x1}" data-chart-y0="${y0}" data-chart-y1="${y1}" data-energy-bar-count="${visibleBars.length}" data-energy-start="${bounds.start}" data-energy-end="${bounds.end}" viewBox="0 0 ${width} ${height}" role="group" aria-label="${this._escape(title)}" style="width:100%;height:auto;display:block;overflow:visible"><defs>${plotClip}</defs><g class="chart-grid">${horizontal}</g><g class="chart-data energy-bars-data" data-role="chart-data" clip-path="url(#${clipId})">${vertical}${rects}</g>${this._chartPanAxisHtml(x0, x1, panStripY, panStripHeight, 'energy')}</svg>`;
    }

    _setChartMarker(chart, x, y, text, sub = '') {
      const width = Number(chart.dataset.chartW) || 1000;
      const left = Number(chart.dataset.chartX0) || 0;
      const boxW = sub ? 92 : 84; const boxH = sub ? 46 : 30;
      const boxX = Math.min(Math.max(x - boxW / 2, left - 8), width - boxW - 2);
      const boxY = Math.max(2, y - boxH - 14);
      const dot = chart.querySelector('[data-role="chart-dot"]');
      const tag = chart.querySelector('[data-role="chart-tag"]');
      const label = chart.querySelector('[data-role="chart-tag-text"]');
      const subLabel = chart.querySelector('[data-role="chart-tag-sub"]');
      const visible = text ? 'visible' : 'hidden';
      if (dot) { dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1)); dot.setAttribute('visibility', visible); }
      if (tag) { tag.setAttribute('x', boxX.toFixed(1)); tag.setAttribute('y', boxY.toFixed(1)); tag.setAttribute('width', boxW); tag.setAttribute('height', boxH); tag.setAttribute('visibility', visible); }
      if (label) { label.setAttribute('x', (boxX + boxW / 2).toFixed(1)); label.setAttribute('y', (boxY + 20).toFixed(1)); label.textContent = text; label.setAttribute('visibility', visible); }
      if (subLabel) { subLabel.setAttribute('x', (boxX + boxW / 2).toFixed(1)); subLabel.setAttribute('y', (boxY + 37).toFixed(1)); subLabel.textContent = sub; subLabel.setAttribute('visibility', sub ? 'visible' : 'hidden'); }
    }

    _nearestChartPoint(value) {
      if (!this._chartPts.length || !Number.isFinite(value)) return null;
      return this._chartPts.reduce((best, point) => Math.abs(point.t - value) < Math.abs(best.t - value) ? point : best, this._chartPts[0]);
    }

    _renderChartPoint(point) {
      const chart = this.shadowRoot.querySelector('svg.chart');
      if (!chart || !point) return;
      const metric = CHART_METRICS[this._chartMetric || 'power'];
      const unit = metric.unit(this._lang(), this._currencyCode());
      const when = new Date(point.t);
      const sub = when.toLocaleDateString(this._locale(), { day: '2-digit', month: '2-digit' }) + ' ' + when.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', hour12: false });
      this._setChartMarker(chart, point.x, point.y, `${point.v.toLocaleString(this._locale(), { maximumFractionDigits: metric.digits })} ${unit}`, sub);
      const cross = chart.querySelector('[data-role="chart-cross"]');
      if (cross) {
        cross.setAttribute('d', `M${point.x.toFixed(1)} ${chart.dataset.chartY0}V${chart.dataset.chartY1}`);
        cross.setAttribute('visibility', 'visible');
      }
    }

    _updateChartScrubber() {
      const slider = this.shadowRoot.querySelector('[data-role="chart-scrubber"]');
      if (slider) {
        slider.value = String(this._chartScrubPosition());
        slider.disabled = !this._chartPts.length;
      }
      const label = this.shadowRoot.querySelector('[data-role="chart-selected-time"]');
      if (label) label.textContent = this._scrubTime === null ? this._t('chart_select_time') : this._formatChartTimestamp(this._scrubTime);
      const live = this.shadowRoot.querySelector('[data-chart-live]');
      if (live) live.disabled = this._scrubTime === null && this._historyRange !== 'custom';
    }

    _selectChartPoint(point) {
      if (!point) return;
      const changed = this._scrubTime !== point.t;
      this._scrubTime = point.t;
      if (changed) {
        this._chartReadings = {};
        this._chartReadingsAt = null;
        this._chartReadingsError = false;
      }
      this._renderChartPoint(point);
      this._updateChartScrubber();
      this._updateChartReadings();
      this._updateChartRangeSummary();
      if (changed && this._chartReadingsAt !== point.t) this._queueChartReadings(point.t);
    }

    _chartScrubberInput(value) {
      const position = Number(value);
      const ctx = this._chartScrubContext();
      if (!ctx || !Number.isFinite(position)) return;
      const fraction = Math.max(0, Math.min(1000, position)) / 1000;
      const point = this._chartPointAtX(ctx.x0 + fraction * (ctx.x1 - ctx.x0));
      if (point) this._applyChartScrub(point, ctx);
    }

    _restoreChartScrub() {
      if (this._scrubTime === null) return false;
      const bounds = this._chartTimeBounds();
      const chart = this.shadowRoot?.querySelector('svg.chart');
      const x0 = Number(chart?.dataset.chartX0);
      const x1 = Number(chart?.dataset.chartX1);
      let point = null;
      if (bounds?.rangeMs > 0 && Number.isFinite(x0) && Number.isFinite(x1)) {
        const x = x0 + ((this._scrubTime - bounds.tStart) / bounds.rangeMs) * (x1 - x0);
        point = this._chartPointAtX(Math.max(x0, Math.min(x1, x)));
      }
      point = point || this._nearestChartPoint(this._scrubTime);
      if (!point) return false;
      this._renderChartPoint(point);
      this._updateChartScrubber();
      this._updateChartReadings();
      return true;
    }

    _chartFormatters() {
      const locale = this._locale();
      let cache = this._formatCache;
      if (!cache || cache.locale !== locale) {
        cache = {
          locale,
          day: new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }),
          clock: new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hour12: false }),
          dateFull: new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }),
          clockFull: new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }),
          numbers: new Map(),
        };
        this._formatCache = cache;
      }
      return cache;
    }

    _chartNumberFormat(digits) {
      const cache = this._chartFormatters();
      let format = cache.numbers.get(digits);
      if (!format) {
        format = new Intl.NumberFormat(cache.locale, { maximumFractionDigits: digits });
        cache.numbers.set(digits, format);
      }
      return format;
    }

    // Everything a drag over the chart needs is looked up once per gesture, like the zoom handles do,
    // so a pointer move only computes the nearest point and writes a few attributes.
    _chartScrubContext(fresh = false) {
      const live = this._scrubCtx;
      // While a finger is down the chart is not re-rendered (updates are deferred), so the cached context stays valid.
      if (!fresh && live && this._chartTouchScrubbing && live.pts === this._chartPts && live.chart.isConnected !== false
        && live.metric === (this._chartMetric || 'power')) return live;
      const chart = this.shadowRoot?.querySelector?.('svg.chart');
      if (!chart || !this._chartPts.length) { this._scrubCtx = null; return null; }
      let ctx = this._scrubCtx;
      const stale = !ctx || fresh || ctx.chart !== chart || ctx.pts !== this._chartPts || ctx.chart.isConnected === false
        || ctx.metric !== (this._chartMetric || 'power') || (!this._chartTouchScrubbing && Date.now() - ctx.at > 400);
      if (!stale) return ctx;
      const rect = chart.getBoundingClientRect();
      if (!rect.width) { this._scrubCtx = null; return null; }
      const keep = ctx && ctx.chart === chart && ctx.pts === this._chartPts && ctx.metric === (this._chartMetric || 'power') && !fresh ? ctx : null;
      const chartW = Number(chart.dataset.chartW) || rect.width;
      const metricKey = this._chartMetric || 'power';
      const metric = CHART_METRICS[metricKey];
      ctx = {
        chart, pts: this._chartPts, metric: metricKey, at: Date.now(), left: rect.left, width: rect.width, chartW,
        x0: Number(chart.dataset.chartX0) || 0, x1: Number(chart.dataset.chartX1) || chartW,
        y0: chart.dataset.chartY0, y1: chart.dataset.chartY1,
        tStart: Number(chart.dataset.chartStart), tEnd: Number(chart.dataset.chartEnd),
        unit: metric.unit(this._lang(), this._currencyCode()), digits: metric.digits,
        nodes: keep?.nodes || {
          cross: chart.querySelector?.('[data-role="chart-cross"]'), dot: chart.querySelector?.('[data-role="chart-dot"]'),
          tag: chart.querySelector?.('[data-role="chart-tag"]'), label: chart.querySelector?.('[data-role="chart-tag-text"]'),
          sub: chart.querySelector?.('[data-role="chart-tag-sub"]'),
          slider: this.shadowRoot.querySelector('[data-role="chart-scrubber"]'), time: this.shadowRoot.querySelector('[data-role="chart-selected-time"]'),
          live: this.shadowRoot.querySelector('[data-chart-live]'), panel: this.shadowRoot.querySelector('[data-role="chart-readings"]'),
          panelTime: this.shadowRoot.querySelector('[data-role="chart-readings-time"]'), panelStatus: this.shadowRoot.querySelector('[data-role="chart-readings-status"]'),
        },
        lastPoint: keep?.lastPoint || null, panelShown: keep?.panelShown || false, markerSized: keep?.markerSized || false,
      };
      this._scrubCtx = ctx;
      return ctx;
    }

    _nearestChartPointByX(x) {
      const pts = this._chartPts;
      if (!pts.length) return null;
      let lo = 0;
      let hi = pts.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (pts[mid].x <= x) lo = mid; else hi = mid;
      }
      return Math.abs(pts[lo].x - x) <= Math.abs(pts[hi].x - x) ? pts[lo] : pts[hi];
    }

    // The marker follows the finger continuously: position, time and value are interpolated between the
    // neighbouring chart points instead of snapping to the nearest one.
    _chartPointAtX(x) {
      const pts = this._chartPts;
      if (!pts.length) return null;
      if (x <= pts[0].x) return pts[0];
      const last = pts[pts.length - 1];
      if (x >= last.x) return last;
      let lo = 0;
      let hi = pts.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (pts[mid].x <= x) lo = mid; else hi = mid;
      }
      const a = pts[lo];
      const b = pts[hi];
      if (b.x === a.x) return a;
      const f = (x - a.x) / (b.x - a.x);
      return { x, y: a.y + (b.y - a.y) * f, v: a.v + (b.v - a.v) * f, t: Math.round(a.t + (b.t - a.t) * f) };
    }

    _chartScrubAtClientX(clientX) {
      const ctx = this._chartScrubContext();
      if (!ctx || !Number.isFinite(clientX)) return;
      const x = (clientX - ctx.left) * (ctx.chartW / ctx.width);
      const point = this._chartPointAtX(Math.max(ctx.x0, Math.min(ctx.x1, x)));
      if (point) this._applyChartScrub(point, ctx);
    }

    _applyChartScrub(point, ctx) {
      if (ctx.lastPoint && ctx.lastPoint.x === point.x && this._scrubTime === point.t) return;
      const changed = this._scrubTime !== point.t;
      ctx.lastPoint = point;
      this._scrubTime = point.t;
      if (changed) {
        this._chartReadings = {};
        this._chartReadingsAt = null;
        this._chartReadingsError = false;
      }
      const fmt = this._chartFormatters();
      const when = new Date(point.t);
      const nodes = ctx.nodes;
      const text = `${this._chartNumberFormat(ctx.digits).format(point.v)} ${ctx.unit}`;
      const sub = `${fmt.day.format(when)} ${fmt.clock.format(when)}`;
      const boxW = 92; const boxH = 46;
      const boxX = Math.min(Math.max(point.x - boxW / 2, ctx.x0 - 8 - (ctx.x0 - (Number(ctx.chart.dataset.chartX0) || 0))), ctx.chartW - boxW - 2);
      const boxY = Math.max(2, point.y - boxH - 14);
      if (nodes.dot) { nodes.dot.setAttribute('cx', point.x.toFixed(1)); nodes.dot.setAttribute('cy', point.y.toFixed(1)); nodes.dot.setAttribute('visibility', 'visible'); }
      if (nodes.tag) {
        nodes.tag.setAttribute('x', boxX.toFixed(1)); nodes.tag.setAttribute('y', boxY.toFixed(1));
        if (!ctx.markerSized) { nodes.tag.setAttribute('width', boxW); nodes.tag.setAttribute('height', boxH); nodes.tag.setAttribute('visibility', 'visible'); }
      }
      if (nodes.label) { nodes.label.setAttribute('x', (boxX + boxW / 2).toFixed(1)); nodes.label.setAttribute('y', (boxY + 20).toFixed(1)); nodes.label.textContent = text; if (!ctx.markerSized) nodes.label.setAttribute('visibility', 'visible'); }
      if (nodes.sub) { nodes.sub.setAttribute('x', (boxX + boxW / 2).toFixed(1)); nodes.sub.setAttribute('y', (boxY + 37).toFixed(1)); nodes.sub.textContent = sub; if (!ctx.markerSized) nodes.sub.setAttribute('visibility', 'visible'); }
      if (nodes.cross) { nodes.cross.setAttribute('d', `M${point.x.toFixed(1)} ${ctx.y0}V${ctx.y1}`); if (!ctx.markerSized) nodes.cross.setAttribute('visibility', 'visible'); }
      ctx.markerSized = true;
      const stamp = `${fmt.dateFull.format(when)} · ${fmt.clockFull.format(when)}`;
      if (nodes.slider) {
        const range = ctx.tEnd - ctx.tStart;
        const position = range > 0 ? Math.max(0, Math.min(1000, Math.round(((point.t - ctx.tStart) / range) * 1000))) : 1000;
        const value = String(position);
        if (nodes.slider.value !== value) nodes.slider.value = value;
        nodes.slider.disabled = false;
      }
      if (nodes.time) nodes.time.textContent = stamp;
      if (nodes.live && nodes.live.disabled) nodes.live.disabled = false;
      if (nodes.panel) {
        if (!ctx.panelShown) {
          ctx.panelShown = true;
          this._updateChartReadings();
          ctx.nodes.panelTime = this.shadowRoot.querySelector('[data-role="chart-readings-time"]');
          ctx.nodes.panelStatus = this.shadowRoot.querySelector('[data-role="chart-readings-status"]');
        } else {
          if (nodes.panelTime) nodes.panelTime.textContent = stamp;
          if (!ctx.panelStale) {
            ctx.panelStale = true;
            if (nodes.panelStatus) nodes.panelStatus.textContent = this._t('chart_readings_loading');
            nodes.panel.classList?.add('is-stale');
          }
        }
      }
      // While dragging, the readings request waits for the release instead of restarting a timer on every move.
      if (changed && !this._chartTouchScrubbing && this._chartReadingsAt !== point.t) this._queueChartReadings(point.t);
    }

    _queueChartScrub(clientX) {
      this._scrubPendingX = clientX;
      if (this._scrubFrame !== null && this._scrubFrame !== undefined) return;
      const run = () => {
        this._scrubFrame = null;
        const x = this._scrubPendingX;
        this._scrubPendingX = null;
        if (Number.isFinite(x)) this._chartScrubAtClientX(x);
      };
      if (typeof window.requestAnimationFrame === 'function') {
        this._scrubFrameKind = 'raf';
        this._scrubFrame = window.requestAnimationFrame(run);
      } else {
        this._scrubFrameKind = 'timeout';
        this._scrubFrame = window.setTimeout(run, 16);
      }
    }

    _flushChartScrubFrame() {
      if (this._scrubFrame === null || this._scrubFrame === undefined) return;
      if (this._scrubFrameKind === 'raf' && typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(this._scrubFrame);
      else window.clearTimeout(this._scrubFrame);
      this._scrubFrame = null;
      const x = this._scrubPendingX;
      this._scrubPendingX = null;
      if (Number.isFinite(x)) this._chartScrubAtClientX(x);
    }

    _chartHover(event) {
      this._queueChartScrub(event.clientX);
    }

    _queueChartReadings(timestamp, immediate = false) {
      if (this._chartReadingsTimer !== null) {
        if (typeof window !== 'undefined' && typeof window.clearTimeout === 'function') window.clearTimeout(this._chartReadingsTimer);
        else if (typeof clearTimeout === 'function') clearTimeout(this._chartReadingsTimer);
      }
      this._chartReadingsPendingTime = timestamp;
      this._chartReadingsTimer = window.setTimeout(() => {
        this._chartReadingsTimer = null;
        const pending = this._chartReadingsPendingTime;
        this._chartReadingsPendingTime = null;
        if (pending !== null) this._loadChartReadings(pending);
      }, immediate ? 0 : 300);
    }

    async _loadChartReadings(timestamp) {
      if (!this._hass || !Number.isFinite(timestamp) || this._scrubTime !== timestamp) return;
      if (this._chartReadingsLoading) {
        this._chartReadingsQueuedTime = timestamp;
        return;
      }
      const request = ++this._chartReadingsRequest;
      const requestTime = timestamp;
      const hass = this._hass;
      const keys = CHART_READINGS.map(({ key }) => key);
      const entityIds = keys.map((key) => this._entity(key)).filter((entityId) => hass.states?.[entityId]);
      this._chartReadingsLoading = true;
      this._chartReadingsRequestTime = requestTime;
      this._chartReadingsError = false;
      this._updateChartReadings();
      try {
        if (typeof hass.callApi !== 'function' || !entityIds.length) throw new Error('Measurement history unavailable');
        const start = new Date(timestamp - 60000);
        const end = new Date(timestamp + 1);
        const path = `history/period/${encodeURIComponent(start.toISOString())}?filter_entity_id=${encodeURIComponent(entityIds.join(','))}&end_time=${encodeURIComponent(end.toISOString())}&minimal_response&no_attributes`;
        const response = await hass.callApi('GET', path);
        if (request !== this._chartReadingsRequest) return;
        const groups = Array.isArray(response) ? response : [];
        const byEntity = new Map();
        groups.forEach((group, index) => {
          if (!Array.isArray(group)) return;
          const first = group.find((item) => item?.entity_id);
          const entityId = first?.entity_id || entityIds[index];
          if (entityId) byEntity.set(entityId, group);
        });
        const values = {};
        CHART_READINGS.forEach(({ key, plausible }) => {
          const entityId = this._entity(key);
          let latest = null;
          (byEntity.get(entityId) || []).forEach((item) => {
            const time = Date.parse(item.last_updated || item.last_changed || '');
            const value = Number(item.state);
            if (!Number.isFinite(time) || time > timestamp || !Number.isFinite(value) || value < plausible[0] || value > plausible[1]) return;
            if (!latest || time > latest.time) latest = { time, value };
          });
          values[key] = latest?.value ?? null;
        });
        if (this._scrubTime === requestTime) {
          this._chartReadings = values;
          this._chartReadingsAt = requestTime;
        } else {
          this._chartReadingsQueuedTime = this._scrubTime;
        }
      } catch (_error) {
        if (request === this._chartReadingsRequest && this._scrubTime === requestTime) this._chartReadingsError = true;
      } finally {
        if (request === this._chartReadingsRequest) {
          this._chartReadingsLoading = false;
          this._chartReadingsRequestTime = null;
          this._updateChartReadings();
          const queued = this._chartReadingsQueuedTime;
          this._chartReadingsQueuedTime = null;
          if (queued !== null && queued === this._scrubTime && queued !== this._chartReadingsAt) this._queueChartReadings(queued, true);
        }
      }
    }

    _clearChartScrub() {
      this._chartTouchScrubbing = null;
      this._setChartGestureActive(this.shadowRoot?.querySelector?.('[data-role="chart-plot"]'), false);
      if (this._chartReadingsTimer !== null) window.clearTimeout(this._chartReadingsTimer);
      this._chartReadingsTimer = null;
      this._chartReadingsPendingTime = null;
      this._chartReadingsRequest += 1;
      this._chartReadingsQueuedTime = null;
      this._chartReadingsRequestTime = null;
      this._chartReadingsLoading = false;
      this._chartReadingsError = false;
      this._chartReadings = {};
      this._chartReadingsAt = null;
      this._scrubTime = null;
      this._updateChartScrubber();
      this._updateChartReadings();
    }

    _downsample(points, limit) {
      if (points.length <= limit) return points;
      const result = [];
      const step = (points.length - 1) / (limit - 1);
      for (let index = 0; index < limit; index += 1) result.push(points[Math.round(index * step)]);
      return result;
    }

    _ensureHistory() {
      if (this._chartZoomDrag || this._chartPan || !this._hass || !this._config || this._activeTab !== 'params' || !this._isActive()) return;
      const metricKey = this._chartMetric || 'power';
      const key = `${this._historyRange}${this._historyWindowToken()}:${metricKey}:${this._entity(metricKey)}`;
      if (key !== this._historyKey || Date.now() - this._historyAt >= 60000) this._loadHistory(key);
      if (metricKey === 'voltage') this._syncVoltageHistoryFromChart();
      else this._ensureVoltageHistory();
      if (metricKey === 'power') this._syncPowerHistoryFromChart();
      else this._ensurePowerHistory();
    }

    _energyHistoryBounds(range = this._energyHistoryRange, now = Date.now()) {
      const applyStatisticsStart = (bounds) => {
        const start = Number.isFinite(this._statsStart) ? Math.max(bounds.start, this._statsStart) : bounds.start;
        return { start, end: Math.max(start, bounds.end) };
      };
      if (range === 'custom' && this._energyCustomRange) return applyStatisticsStart({ ...this._energyCustomRange });
      const end = new Date(now);
      let start;
      if (range === 'hour') start = new Date(end.getTime() - 3600e3);
      else {
        start = new Date(end);
        start.setHours(0, 0, 0, 0);
        if (range === 'week') start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
        else if (range === 'month') start.setDate(1);
      }
      return applyStatisticsStart({ start: start.getTime(), end: end.getTime() });
    }

    _energyHistoryWindowToken() {
      return this._energyHistoryRange === 'custom' && this._energyCustomRange
        ? `:custom:${Math.round(this._energyCustomRange.start)}:${Math.round(this._energyCustomRange.end)}` : '';
    }

    _energyHistoryCacheKey(metricKey) {
      const statsStart = Number.isFinite(this._statsStart) ? Math.round(this._statsStart) : '';
      return `${this._energyHistoryRange}${this._energyHistoryWindowToken()}:stats:${statsStart}:${metricKey}:${this._entity(metricKey)}`;
    }

    _clearEnergyHistory() {
      this._energySelectedBar = null;
      for (const metricKey of ['energy_total', 'cost_total']) {
        this._energyHistoryRequests[metricKey] += 1;
        this._energyHistoryLoading[metricKey] = false;
        this._energyHistory[metricKey] = [];
        this._energyHistoryKeys[metricKey] = '';
        this._energyHistoryAt[metricKey] = 0;
        if (this._energyHistoryBufferStart) this._energyHistoryBufferStart[metricKey] = 0;
        if (this._energyHistoryBufferEnd) this._energyHistoryBufferEnd[metricKey] = 0;
      }
    }

    _ensureEnergyHistory() {
      if (this._chartZoomDrag || this._chartPan || !this._hass || !this._config || this._activeTab !== 'energy' || !this._isActive()) return;
      for (const metricKey of ['energy_total', 'cost_total']) {
        const key = this._energyHistoryCacheKey(metricKey);
        const keyChanged = key !== this._energyHistoryKeys[metricKey];
        if (keyChanged) {
          this._energyHistoryRequests[metricKey] += 1;
          this._energyHistoryLoading[metricKey] = false;
          this._energyHistoryKeys[metricKey] = key;
          this._energyHistoryAt[metricKey] = 0;
        }
        if (!this._energyHistoryLoading[metricKey] && (keyChanged || Date.now() - this._energyHistoryAt[metricKey] >= 60000)) this._loadEnergyHistory(metricKey, key);
      }
    }

    _energyHistoryUnitFactor(metricKey) {
      if (metricKey !== 'energy_total') return 1;
      const unit = String(this._state?.(metricKey)?.attributes?.unit_of_measurement || '').trim().toLowerCase();
      if (unit === 'wh') return 0.001;
      if (unit === 'kwh') return 1;
      if (unit === 'mwh') return 1000;
      return null;
    }

    _parseCumulativeHistory(response, metricKey, bounds, currentValue) {
      const [minimum, maximum] = CHART_METRICS[metricKey].plausible;
      const unitFactor = this._energyHistoryUnitFactor(metricKey);
      if (unitFactor === null) return [];
      const raw = (Array.isArray(response?.[0]) ? response[0] : [])
        .map((item) => ({ time: new Date(item.last_changed || item.last_updated), value: Number(item.state) * unitFactor }))
        .filter((item) => Number.isFinite(item.time.getTime()) && Number.isFinite(item.value) && item.value >= minimum && item.value <= maximum)
        .sort((a, b) => a.time - b.time);
      const start = bounds.start;
      const end = bounds.end;
      const before = raw.filter((item) => item.time.getTime() <= start).at(-1);
      const within = raw.filter((item) => item.time.getTime() > start && item.time.getTime() <= end);
      let previous = before?.value ?? raw.find((item) => item.time.getTime() > start)?.value;
      let cumulative = 0;
      // A small drop is the firmware restoring a slightly older saved value after a reboot, not a counter reset:
      // keep the high-water mark and count nothing. Only a drop to under half of the last value is a real reset.
      const step = (value, last) => {
        if (value >= last) return { add: value - last, next: value };
        if (value < last * 0.5) return { add: value, next: value };
        return { add: 0, next: last };
      };
      const result = [{ time: new Date(start), value: 0 }];
      let lastTime = start;
      for (const item of within) {
        if (previous === undefined) { previous = item.value; lastTime = item.time.getTime(); result.push({ time: new Date(lastTime), value: cumulative }); continue; }
        const counted = step(item.value, previous);
        cumulative += counted.add;
        previous = counted.next;
        lastTime = item.time.getTime();
        result.push({ time: new Date(lastTime), value: cumulative });
      }
      const currentStateTime = Date.parse(this._state(metricKey)?.last_changed || '');
      const normalizedCurrentValue = currentValue * unitFactor;
      if (Number.isFinite(normalizedCurrentValue) && normalizedCurrentValue >= minimum * unitFactor && normalizedCurrentValue <= maximum * unitFactor && Number.isFinite(currentStateTime) && currentStateTime <= end) {
        if (previous === undefined) previous = normalizedCurrentValue;
        else cumulative += step(normalizedCurrentValue, previous).add;
      }
      if (lastTime < end) result.push({ time: new Date(end), value: cumulative });
      else if (lastTime === end) result[result.length - 1] = { time: new Date(end), value: cumulative };
      return result;
    }

    async _loadEnergyHistory(metricKey, key = this._energyHistoryCacheKey(metricKey)) {
      if (!this._hass || this._energyHistoryLoading[metricKey]) return;
      const request = ++this._energyHistoryRequests[metricKey];
      const hass = this._hass;
      const bounds = this._energyHistoryBounds();
      const prefetchRange = Math.max(24 * 3600e3, bounds.end - bounds.start);
      const bufferStart = Math.max(Number.isFinite(this._statsStart) ? this._statsStart : 0, bounds.start - prefetchRange);
      const bufferBounds = { start: bufferStart, end: bounds.end };
      const start = new Date(Math.max(0, bufferBounds.start));
      const end = new Date(bufferBounds.end);
      const previousHistory = this._energyHistory[metricKey];
      this._energyHistoryLoading[metricKey] = true;
      this._refreshEnergyCharts();
      try {
        if (typeof hass.callApi !== 'function') throw new Error('History API unavailable');
        const path = `history/period/${encodeURIComponent(start.toISOString())}?filter_entity_id=${encodeURIComponent(this._entity(metricKey))}&end_time=${encodeURIComponent(end.toISOString())}&minimal_response&no_attributes`;
        const response = await hass.callApi('GET', path);
        if (request !== this._energyHistoryRequests[metricKey]) return;
        this._energyHistory[metricKey] = this._parseCumulativeHistory(response, metricKey, bufferBounds, this._num(metricKey));
        this._energyHistoryBufferStart[metricKey] = bufferBounds.start;
        this._energyHistoryBufferEnd[metricKey] = bufferBounds.end;
      } catch (_error) {
        if (request === this._energyHistoryRequests[metricKey] && !previousHistory?.length) this._energyHistory[metricKey] = [];
      } finally {
        if (request === this._energyHistoryRequests[metricKey]) {
          this._energyHistoryKeys[metricKey] = key;
          this._energyHistoryAt[metricKey] = Date.now();
          this._energyHistoryLoading[metricKey] = false;
          this._refreshEnergyCharts();
          this._updateValueBindings(new Set(['energy_today', 'cost_today']));
        }
      }
    }

    _refreshEnergyCharts() {
      if (this._chartZoomDrag || this._chartPan) {
        this._energyChartRefreshPending = true;
        return;
      }
      this._energyChartRefreshPending = false;
      const metricKey = this._energyChartMetric || 'energy_total';
      const plot = this.shadowRoot.querySelector('[data-energy-plot]');
      if (plot) {
        plot.dataset.energyPlot = metricKey;
        plot.innerHTML = this._energyBarSvg(metricKey, this._energyHistory[metricKey], this._energyHistoryLoading[metricKey]);
      }
      const selection = this.shadowRoot.querySelector('[data-energy-selection]');
      if (selection) selection.innerHTML = this._energyBarSelectionHtml(metricKey);
      const stats = this.shadowRoot.querySelector('[data-energy-stats]');
      if (stats) {
        stats.dataset.energyStats = metricKey;
        stats.innerHTML = this._chartStatsHtml(metricKey, this._energyHistory[metricKey], 'energy');
      }
      const title = this.shadowRoot.querySelector('[data-energy-chart-title]');
      if (title) title.textContent = this._t(metricKey === 'energy_total' ? 'energy_chart_title' : 'cost_chart_title');
      this.shadowRoot.querySelectorAll('[data-energy-metric]').forEach((button) => {
        const active = button.dataset.energyMetric === metricKey;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    }

    _voltageHistoryCacheKey() { return `${this._historyRange}${this._historyWindowToken()}:${this._entity('voltage')}`; }

    // Power and frequency only exist while the voltage does: the voltage outages cut their history so every metric ends together,
    // instead of a dead device's last power or frequency staying on the chart until Home Assistant notices the lost connection.
    _alignHistoryToVoltage(history, metricKey) {
      if ((metricKey !== 'power' && metricKey !== 'frequency') || !Array.isArray(history) || !history.length) return history;
      if (this._voltageHistoryKey !== this._voltageHistoryCacheKey()) return history;
      const voltage = this._voltageHistory;
      if (!Array.isArray(voltage) || !voltage.length) return history;
      const outages = [];
      for (let i = 0; i < voltage.length; i += 1) {
        const start = voltage[i].time?.getTime?.();
        if (!voltage[i].outage || !Number.isFinite(start) || (i > 0 && voltage[i - 1].outage)) continue;
        let j = i + 1;
        while (j < voltage.length && voltage[j].outage) j += 1;
        const end = j < voltage.length ? voltage[j].time?.getTime?.() : Infinity;
        outages.push({ start, end: Number.isFinite(end) ? end : Infinity });
      }
      if (!outages.length) return history;
      const entries = [];
      history.forEach((point) => {
        const t = point.time?.getTime?.();
        if (Number.isFinite(t) && outages.some((outage) => t >= outage.start && t < outage.end)) return;
        entries.push({ t: Number.isFinite(t) ? t : 0, rank: 2, point });
      });
      outages.forEach((outage) => {
        entries.push({ t: outage.start, rank: 0, point: metricKey === 'power' ? { time: new Date(outage.start), value: 0, outage: true } : { time: new Date(outage.start), value: null } });
        if (!Number.isFinite(outage.end)) return;
        // When the voltage is back, the metric continues from the last value that was recorded before that moment.
        let last = null;
        history.forEach((point) => { const t = point.time?.getTime?.(); if (Number.isFinite(t) && t < outage.end && (!last || t >= last.time.getTime())) last = point; });
        if (last) entries.push({ t: outage.end, rank: 1, point: { ...last, time: new Date(outage.end) } });
      });
      return entries.sort((a, b) => a.t - b.t || a.rank - b.rank).map((entry) => entry.point);
    }

    _syncVoltageHistoryFromChart() {
      const chartKey = `${this._historyRange}${this._historyWindowToken()}:voltage:${this._entity('voltage')}`;
      if (this._historyKey !== chartKey) return false;
      this._voltageHistory = this._history;
      this._voltageHistoryKey = this._voltageHistoryCacheKey();
      this._voltageHistoryAt = this._historyAt;
      return true;
    }

    _ensureVoltageHistory() {
      if (this._chartZoomDrag || this._chartPan || !this._hass || !this._config || this._activeTab !== 'params' || !this._isActive()) return;
      if ((this._chartMetric || 'power') === 'voltage') { this._syncVoltageHistoryFromChart(); return; }
      const key = this._voltageHistoryCacheKey();
      if (key === this._voltageHistoryKey && Date.now() - this._voltageHistoryAt < 60000) return;
      this._loadVoltageHistory(key);
    }

    _parseHistoryResponse(response, metricKey) {
      const series = Array.isArray(response?.[0]) ? response[0] : [];
      const [minValid, maxValid] = CHART_METRICS[metricKey].plausible;
      const statsStart = Number.isFinite(this._statsStart) ? this._statsStart : null;
      const parsed = series.flatMap((item, index) => {
        const value = Number(item.state);
        const plausible = Number.isFinite(value) && value >= minValid && value <= maxValid;
        const time = new Date(item.last_changed || item.last_updated);
        // No PZEM data (unavailable/unknown or below the mains threshold) means there was no voltage: draw 0, not a bridge.
        if (metricKey === 'voltage' && !plausible && !(Number.isFinite(value) && value > maxValid)) return [{ time, value: 0, outage: true }];
        if (metricKey === 'voltage' && plausible && !Number.isFinite(item.min)) {
          // The last sample of a dead device stays in Home Assistant until the connection times out. When the entity then turns
          // unavailable, the sample stops counting after the stale limit instead of being drawn as a live voltage for minutes.
          const following = series[index + 1];
          const followingTime = following ? new Date(following.last_changed || following.last_updated).getTime() : NaN;
          const staleEnd = time.getTime() + VOLTAGE_STALE_MS;
          if (following && !Number.isFinite(Number(following.state)) && followingTime > staleEnd) {
            return [{ time, value }, { time: new Date(staleEnd), value: 0, outage: true }];
          }
        }
        // Power without a reading (PZEM or ESP offline) drops to 0 with sharp steps, never a curve bridged across the outage.
        // Numeric but implausible samples (negative or above the limit) stay empty so they cannot distort the scale.
        if (metricKey === 'power' && !Number.isFinite(value)) return [{ time, value: 0, outage: true }];
        const point = { time, value: plausible ? value : null };
        // Long-term statistics rows keep the real extremes of their period, so range summaries do not lose peaks to the mean.
        if (plausible && Number.isFinite(item.min) && Number.isFinite(item.max)) {
          point.min = Math.max(minValid, item.min);
          point.max = Math.min(maxValid, item.max);
        }
        return [point];
      })
        .filter((item) => Number.isFinite(item.time.getTime()))
        .sort((a, b) => a.time - b.time);

      if (statsStart === null) return parsed;

      const clamped = [];
      for (let i = 0; i < parsed.length; i += 1) {
        const item = parsed[i];
        const next = parsed[i + 1];
        const t = item.time.getTime();
        const nextT = next ? next.time.getTime() : Infinity;
        if (nextT <= statsStart) continue;
        if (t < statsStart) {
          clamped.push({ ...item, time: new Date(statsStart) });
        } else {
          clamped.push(item);
        }
      }
      return clamped;
    }

    // Ranges longer than a day come from Home Assistant long-term statistics (5-minute or hourly mean/min/max) instead of
    // every raw state: with per-second telemetry the raw history of a week is hundreds of thousands of rows. The few
    // minutes the statistics have not compiled yet are read from the raw history, so the chart still reaches "now".
    async _fetchHistorySeries(hass, entityId, metricKey, start, end, visibleSpanMs = end.getTime() - start.getTime()) {
      const startMs = start.getTime();
      const endMs = end.getTime();
      const rawPath = (from) => `history/period/${encodeURIComponent(from.toISOString())}?filter_entity_id=${encodeURIComponent(entityId)}&end_time=${encodeURIComponent(end.toISOString())}&minimal_response`;
      const useStatistics = visibleSpanMs > HISTORY_STATISTICS_MIN_SPAN_MS && typeof hass.callWS === 'function';
      if (useStatistics) {
        try {
          const period = startMs >= Date.now() - HISTORY_FIVE_MINUTE_RETENTION_MS ? '5minute' : 'hour';
          const periodMs = period === '5minute' ? 300e3 : 3600e3;
          const result = await hass.callWS({
            type: 'recorder/statistics_during_period',
            start_time: start.toISOString(),
            end_time: end.toISOString(),
            statistic_ids: [entityId],
            period,
            types: ['mean', 'min', 'max']
          });
          const rows = Array.isArray(result?.[entityId]) ? result[entityId] : [];
          const toMs = (value) => (typeof value === 'number' ? value : Date.parse(value));
          const items = [];
          let lastEnd = NaN;
          for (const row of rows) {
            const rowStart = toMs(row.start);
            const rowEnd = Number.isFinite(toMs(row.end)) ? toMs(row.end) : rowStart + periodMs;
            if (!Number.isFinite(rowStart) || !Number.isFinite(Number(row.mean))) continue;
            // A missing period means the sensor recorded nothing (ESP or PZEM offline): mark it, never bridge across it.
            if (Number.isFinite(lastEnd) && rowStart > lastEnd + 1000) items.push({ state: 'unavailable', last_changed: new Date(lastEnd).toISOString() });
            items.push({ state: String(row.mean), min: Number(row.min), max: Number(row.max), last_changed: new Date(rowStart).toISOString() });
            lastEnd = rowEnd;
          }
          if (items.length) {
            if (lastEnd < endMs - 1000) {
              const tail = await hass.callApi('GET', rawPath(new Date(lastEnd)));
              const tailSeries = Array.isArray(tail?.[0]) ? tail[0] : [];
              items.push(...tailSeries.filter((item) => Date.parse(item.last_changed || item.last_updated) >= lastEnd - 1000));
            }
            return this._parseHistoryResponse([items], metricKey);
          }
        } catch (_error) {
          // Fall back to the raw history below.
        }
      }
      const response = await hass.callApi('GET', rawPath(start));
      return this._parseHistoryResponse(response, metricKey);
    }

    async _loadHistory(key = `${this._historyRange}${this._historyWindowToken()}:${this._chartMetric || 'power'}:${this._entity(this._chartMetric || 'power')}`) {
      if (!this._hass || this._historyLoading) return;
      this._historyLoading = true;
      this._historyError = false;
      const request = ++this._historyRequest;
      const hass = this._hass;
      const range = this._historyRange;
      const metricKey = this._chartMetric || 'power';
      const bounds = this._historyBounds(range);
      const fetchBounds = this._historyPrefetchBounds(bounds);
      const start = new Date(fetchBounds.start);
      const end = new Date(fetchBounds.end);
      const previousHistory = this._history;
      if (!previousHistory?.length) {
        this._refreshChart();
      }
      try {
        if (typeof hass.callApi !== 'function') throw new Error('History API unavailable');
        const series = await this._fetchHistorySeries(hass, this._entity(metricKey), metricKey, start, end, bounds.end - bounds.start);
        if (request !== this._historyRequest) return;
        this._history = series;
        this._historyBufferStart = fetchBounds.start;
        this._historyBufferEnd = fetchBounds.end;
        this._historyKey = key;
        this._historyAt = Date.now();
        if (metricKey === 'voltage') this._syncVoltageHistoryFromChart();
        if (metricKey === 'power') this._syncPowerHistoryFromChart();
      } catch (_error) {
        if (request === this._historyRequest) {
          if (!previousHistory?.length) this._history = [];
          this._historyError = true;
          this._historyKey = key;
          this._historyAt = Date.now();
          if (metricKey === 'voltage') this._syncVoltageHistoryFromChart();
          if (metricKey === 'power') this._syncPowerHistoryFromChart();
        }
      } finally {
        if (request === this._historyRequest) {
          this._historyLoading = false;
          this._refreshChart();
        }
      }
    }

    async _loadVoltageHistory(key = this._voltageHistoryCacheKey()) {
      if (!this._hass || this._voltageHistoryLoading) return;
      this._voltageHistoryLoading = true;
      const request = ++this._voltageHistoryRequest;
      const hass = this._hass;
      const range = this._historyRange;
      const bounds = this._historyBounds(range);
      const start = new Date(bounds.start);
      const end = new Date(bounds.end);
      try {
        if (typeof hass.callApi !== 'function') throw new Error('History API unavailable');
        const series = await this._fetchHistorySeries(hass, this._entity('voltage'), 'voltage', start, end);
        if (request !== this._voltageHistoryRequest) return;
        this._voltageHistory = series;
        this._voltageHistoryKey = key;
        this._voltageHistoryAt = Date.now();
      } catch (_error) {
        if (request === this._voltageHistoryRequest) {
          this._voltageHistory = [];
          this._voltageHistoryKey = key;
          this._voltageHistoryAt = Date.now();
        }
      } finally {
        if (request === this._voltageHistoryRequest) {
          this._voltageHistoryLoading = false;
          this._refreshChart();
        }
      }
    }

    _powerHistoryCacheKey() { return `${this._historyRange}${this._historyWindowToken()}:${this._entity('power')}`; }

    _syncPowerHistoryFromChart() {
      const chartKey = `${this._historyRange}${this._historyWindowToken()}:power:${this._entity('power')}`;
      if (this._historyKey !== chartKey) return false;
      this._powerHistory = this._history;
      this._powerHistoryKey = this._powerHistoryCacheKey();
      this._powerHistoryAt = this._historyAt;
      return true;
    }

    _ensurePowerHistory() {
      if (this._chartZoomDrag || this._chartPan || !this._hass || !this._config || this._activeTab !== 'params' || !this._isActive()) return;
      if ((this._chartMetric || 'power') === 'power') { this._syncPowerHistoryFromChart(); return; }
      const key = this._powerHistoryCacheKey();
      if (key === this._powerHistoryKey && Date.now() - this._powerHistoryAt < 60000) return;
      this._loadPowerHistory(key);
    }

    async _loadPowerHistory(key = this._powerHistoryCacheKey()) {
      if (!this._hass || this._powerHistoryLoading) return;
      this._powerHistoryLoading = true;
      const request = ++this._powerHistoryRequest;
      const hass = this._hass;
      const range = this._historyRange;
      const bounds = this._historyBounds(range);
      const start = new Date(bounds.start);
      const end = new Date(bounds.end);
      try {
        if (typeof hass.callApi !== 'function') throw new Error('History API unavailable');
        const series = await this._fetchHistorySeries(hass, this._entity('power'), 'power', start, end);
        if (request !== this._powerHistoryRequest) return;
        this._powerHistory = series;
        this._powerHistoryKey = key;
        this._powerHistoryAt = Date.now();
      } catch (_error) {
        if (request === this._powerHistoryRequest) {
          this._powerHistory = [];
          this._powerHistoryKey = key;
          this._powerHistoryAt = Date.now();
        }
      } finally {
        if (request === this._powerHistoryRequest) {
          this._powerHistoryLoading = false;
          this._refreshChart();
        }
      }
    }

    _flushDeferredChartUpdates() {
      if (this._chartZoomDrag || this._chartPan || this._chartZoomAnimation) return;
      if (this._chartFullRenderPending) {
        this._chartFullRenderPending = false;
        this._chartRefreshPending = false;
        this._energyChartRefreshPending = false;
        this._chartGestureChangedKeys?.clear();
        this._render();
      } else {
        if (this._chartGestureChangedKeys?.size) {
          const changed = this._chartGestureChangedKeys;
          this._chartGestureChangedKeys = new Set();
          this._updateChanged(changed);
        }
        if (this._statsExtremesApplyPending) this._applyStatsExtremes();
        if (this._chartRefreshPending) this._refreshChart();
        if (this._energyChartRefreshPending) this._refreshEnergyCharts();
      }
      this._ensureHistory();
      this._ensureEnergyHistory();
      this._ensureStatsExtremes();
      this._ensureOutageStats();
    }

    _refreshChart() {
      if (this._chartZoomDrag || this._chartPan || this._chartZoomAnimation) {
        this._chartRefreshPending = true;
        return;
      }
      this._chartRefreshPending = false;
      const plot = this.shadowRoot.querySelector('[data-role="chart-plot"]');
      if (plot) plot.innerHTML = `${this._chartSvg()}${this._chartZoomActionsHtml()}`;
      const stats = this.shadowRoot.querySelector('[data-role="chart-stats"]');
      if (stats) stats.innerHTML = this._chartStatsHtml();
      if (!this._restoreChartScrub()) this._updateChartCurrent();
      this._updateChartScrubber();
      this._updateChartReadings();
      this._updateChartZoomSelection();
      this._updateChartZoomConfirmButton();
      if (this._activeTab === 'params') this._updateRange();
    }

    _voltageRangeStats() {
      if (Number.isFinite(this._statsStart) && this._statsExtremes?.voltage && (Number.isFinite(this._statsExtremes.voltage.min) || Number.isFinite(this._statsExtremes.voltage.max))) {
        return {
          min: this._statsExtremes.voltage.min ?? null,
          max: this._statsExtremes.voltage.max ?? null,
        };
      }
      const values = this._realVoltagePoints(this._voltageHistory, this._historyBounds()).map((point) => point.v);
      return {
        min: values.length ? Math.min(...values) : null,
        max: values.length ? Math.max(...values) : null,
      };
    }

    _formatVoltage(value) {
      if (value === null || !Number.isFinite(value)) return '—';
      const metric = CHART_METRICS.voltage;
      return `${value.toLocaleString(this._locale(), { maximumFractionDigits: metric.digits })} ${metric.unit(this._lang())}`;
    }

    _voltageRangeDetail(bound, label, icon = '') {
      const value = this._voltageRangeStats()[bound];
      return `<div class="detail${icon ? ' has-icon' : ''}">${this._detailIcon(icon)}<span>${this._escape(label)}</span><b data-role="voltage-${bound}-period">${this._escape(this._formatVoltage(value))}</b></div>`;
    }

    _rangeLayout() {
      const pct = (value) => (value === null ? null : Math.max(0, Math.min(100, ((value - GAUGE.min) / (GAUGE.max - GAUGE.min)) * 100)));
      const voltageRange = this._voltageRangeStats();
      const low = pct(voltageRange.min); const high = pct(voltageRange.max);
      const sag = pct(this._num('sag_threshold')); const swell = pct(this._num('swell_threshold'));
      const now = pct(this._num('voltage'));
      const box = (left, width) => (left === null || width === null ? 'display:none' : `left:${left.toFixed(1)}%;width:${Math.max(0, width).toFixed(1)}%`);
      return {
        zoneLow: sag === null ? 'display:none' : box(0, sag),
        zoneHigh: swell === null ? 'display:none' : box(swell, 100 - swell),
        span: low === null || high === null ? 'display:none' : box(low, Math.max(high - low, 1.2)),
        now: now === null ? 'display:none' : `left:${now.toFixed(1)}%`,
      };
    }

    _rangeCard() {
      const layout = this._rangeLayout();
      const voltageRange = this._voltageRangeStats();
      return `<div class="range-card" data-role="range-card">
        <div class="range-head"><h3>${this._escape(this._t('range_title'))}</h3><div class="range-values"><span>${this._escape(this._t('min_voltage'))} <b data-role="voltage-min-period">${this._escape(this._formatVoltage(voltageRange.min))}</b></span><span>${this._escape(this._t('max_voltage'))} <b data-role="voltage-max-period">${this._escape(this._formatVoltage(voltageRange.max))}</b></span></div></div>
        <div class="range-track"><i class="range-zone low" data-role="range-zone-low" style="${layout.zoneLow}"></i><i class="range-zone high" data-role="range-zone-high" style="${layout.zoneHigh}"></i><i class="range-span" data-role="range-span" style="${layout.span}"></i><b class="range-now" data-role="range-now" style="${layout.now}"></b></div>
        <div class="range-scale"><span>${GAUGE.min}</span><span>${Math.round((GAUGE.min + GAUGE.max) / 2)}</span><span>${GAUGE.max}</span></div>
      </div>`;
    }

    _updateRange() {
      const layout = this._rangeLayout();
      const apply = (role, style) => { const node = this.shadowRoot.querySelector(`[data-role="${role}"]`); if (node) node.setAttribute('style', style); };
      apply('range-zone-low', layout.zoneLow); apply('range-zone-high', layout.zoneHigh); apply('range-span', layout.span); apply('range-now', layout.now);
      const voltageRange = this._voltageRangeStats();
      this.shadowRoot.querySelectorAll('[data-role="voltage-min-period"]').forEach((node) => { node.textContent = this._formatVoltage(voltageRange.min); });
      this.shadowRoot.querySelectorAll('[data-role="voltage-max-period"]').forEach((node) => { node.textContent = this._formatVoltage(voltageRange.max); });
      const power = this._powerRangeLayout();
      apply('power-range-span', power.span); apply('power-range-now', power.now);
      const unit = this._lang() === 'uk' ? 'Вт' : 'W';
      const mid = this.shadowRoot.querySelector('[data-role="power-range-mid"]');
      if (mid) mid.textContent = (power.top / 2).toLocaleString(this._locale(), { maximumFractionDigits: 0 });
      const top = this.shadowRoot.querySelector('[data-role="power-range-top"]');
      if (top) top.textContent = `${power.top.toLocaleString(this._locale(), { maximumFractionDigits: 0 })} ${unit}`;
    }

    _powerScaleMax() {
      const peak = this._num('power_peak');
      const base = Math.max(peak ?? 0, 500) * 1.15;
      const magnitude = 10 ** Math.floor(Math.log10(base));
      return [1, 2, 2.5, 5, 10].map((multiplier) => multiplier * magnitude).find((value) => value >= base) ?? 10 * magnitude;
    }

    _powerRangeLayout() {
      const top = this._powerScaleMax();
      const pct = (value) => (value === null ? null : Math.max(0, Math.min(100, (value / top) * 100)));
      const low = pct(this._num('power_min')); const high = pct(this._num('power_peak')); const now = pct(this._num('power'));
      return {
        top,
        span: low === null || high === null ? 'display:none' : `left:${low.toFixed(1)}%;width:${Math.max(high - low, 1.2).toFixed(1)}%`,
        now: now === null ? 'display:none' : `left:${now.toFixed(1)}%`,
      };
    }

    _powerRangeCard() {
      const layout = this._powerRangeLayout();
      const unit = this._lang() === 'uk' ? 'Вт' : 'W';
      const fmt = (value) => value.toLocaleString(this._locale(), { maximumFractionDigits: 0 });
      return `<div class="range-card power-range" data-role="power-range-card">
        <div class="range-head"><h3>${this._escape(this._t(!Number.isFinite(this._statsStart) ? 'power_range_title' : 'power_range_period'))}</h3><div class="range-values"><span>${this._escape(this._t('stat_min'))} <b data-value-key="power_min" data-value-digits="1">${this._escape(this._formatted('power_min', 1))}</b></span><span>${this._escape(this._t('stat_max'))} <b data-value-key="power_peak" data-value-digits="0">${this._escape(this._formatted('power_peak', 0))}</b></span></div></div>
        <div class="range-track"><i class="range-span" data-role="power-range-span" style="${layout.span}"></i><b class="range-now" data-role="power-range-now" style="${layout.now}"></b></div>
        <div class="range-scale"><span>0</span><span data-role="power-range-mid">${fmt(layout.top / 2)}</span><span data-role="power-range-top">${fmt(layout.top)} ${this._escape(unit)}</span></div>
      </div>`;
    }

    _params() {
      return `<section class="detail-panel"><h2>${this._escape(this._t('params_title'))}</h2>${this._chart()}${this._rangeCard()}${this._powerRangeCard()}<div class="detail-grid">
        ${this._detail('apparent_power', this._t('apparent'), 0, 'bolt')}${this._detail('reactive_power', this._t('reactive'), 0, 'frequency')}${this._detail('phase_angle', this._t('phase'), 1, 'angle')}
        ${this._detail('voltage_deviation', this._t('deviation'), 1, 'deviation')}${this._detail('voltage_average', this._t('average'), 1, 'average')}${this._detail('voltage_status', this._t('voltage_state'), 0, 'shield')}
        ${this._voltageRangeDetail('min', this._t('min_voltage'), 'arrow_down')}${this._voltageRangeDetail('max', this._t('max_voltage'), 'arrow_up')}${this._detail('current_max', this._t(!Number.isFinite(this._statsStart) ? 'max_current' : 'max_current_period'), 2, 'current')}${this._detail('power_peak', this._t(!Number.isFinite(this._statsStart) ? 'peak_power' : 'peak_power_period'), 0, 'peak')}
      </div><h2 class="subheading">${this._escape(this._t('events'))} <small class="outage-scope" data-role="outage-scope">${this._outageStats?.ok ? this._escape(this._outageScopeLabel()) : ''}</small></h2><div class="detail-grid">
        ${this._detail('inverter_events', this._t('inverter_events'), 0, 'alert')}${this._detail('inverter_current_duration', this._t('current_duration'), 1, 'clock')}${this._detail('last_inverter_duration', this._t('last_duration'), 1, 'clock')}${this._detail('total_inverter_time', this._t('total_duration'), 2, 'sum')}${this._detail('sag_count', this._t('sag_events'), 0, 'sag')}${this._detail('swell_count', this._t('swell_events'), 0, 'swell')}
      </div></section>`;
    }

    _energy() {
      const twoZone = this._raw('two_zone') === 'on';
      return `<section class="detail-panel energy-panel"><h2>${this._escape(this._t('energy_title'))}</h2>
        <div class="energy-hero">
          <article class="energy-visual energy-coin"><span class="eyebrow">${this._escape(this._t('today'))}</span><strong class="hero-number" data-value-key="energy_today" data-value-digits="2">${this._escape(this._formatted('energy_today', 2))}</strong><small>${this._escape(this._t('estimated_cost'))} · <span data-value-key="cost_today" data-value-digits="2">${this._escape(this._formatted('cost_today', 2))}</span></small>${this._energyCoinArt()}</article>
          <article class="energy-visual energy-load"><span class="eyebrow">${this._escape(this._t('current_load'))}</span><strong class="hero-number" data-value-key="power" data-value-digits="0">${this._escape(this._formatted('power', 0))}</strong><small>${this._escape(this._t('cost_rate'))} · <span data-value-key="cost_rate" data-value-digits="2">${this._escape(this._formatted('cost_rate', 2))}</span></small>${this._plugArt()}</article>
        </div>
        ${this._energyMeterCardHtml()}
        ${this._energyChart()}
        <div class="detail-grid energy-grid">
          ${this._detail('energy_today', this._t('today'), 3, 'energy')}${this._detail('energy_month', this._t('energy_month'), 2, 'calendar')}${this._detail('energy_total', this._t('energy_total'), 3, 'sum')}
          ${this._detail('cost_today', this._t('cost_today'), 2, 'coin')}${this._detail('cost_month', this._t('cost_month'), 2, 'calendar')}${this._detail('cost_total', this._t('cost_total'), 2, 'sum')}
          ${this._detail('tariff', this._t('tariff'), 2, 'tag')}${this._detail('cost_rate', this._t('cost_rate'), 2, 'gauge')}
          ${twoZone ? `<div class="detail tariff-state has-icon">${this._detailIcon('clock')}<span>${this._escape(this._t('two_zone'))}</span><b data-role="energy-two-zone-value" class="good">${this._escape(this._t('on'))}</b><i class="tariff-led active" data-role="energy-two-zone-led"></i></div>` : ''}
        </div>
      </section>`;
    }

    _energyChartControlsHtml() {
      const metric = this._energyChartMetric || 'energy_total';
      const metrics = [['energy_total', 'energy_metric_energy'], ['cost_total', 'energy_metric_cost']]
        .map(([key, label]) => `<button type="button" class="period-button ${metric === key ? 'active' : ''}" data-energy-metric="${key}" aria-pressed="${metric === key}">${this._escape(this._t(label))}</button>`).join('');
      const periods = ['hour', 'day', 'week', 'month'].map((period) => `<button type="button" class="period-button ${this._energyHistoryRange === period ? 'active' : ''}" data-energy-period="${period}" aria-pressed="${this._energyHistoryRange === period}">${this._escape(this._t(period))}</button>`).join('');
      return `<div class="periods chart-metric-periods" data-energy-metrics role="group" aria-label="${this._escape(this._t('energy_metric_group'))}">${metrics}</div><div class="periods chart-range-periods" role="group" aria-label="${this._escape(this._t('chart_period'))}">${periods}${this._chartDateRangeHtml('energy')}</div>`;
    }

    _energyChart(metricKey = this._energyChartMetric || 'energy_total') {
      const title = metricKey === 'energy_total' ? 'energy_chart_title' : 'cost_chart_title';
      return `<section class="card chart-card energy-history-card"><div class="chart-head"><h2><span class="chart-icon">${this._svg('chart')}</span><span data-energy-chart-title>${this._escape(this._t(title))}</span></h2>${this._energyChartControlsHtml()}</div><div class="chart-stats" data-energy-stats="${metricKey}">${this._chartStatsHtml(metricKey, this._energyHistory[metricKey], 'energy')}</div><div class="chart-plot energy-chart-plot" data-energy-plot="${metricKey}">${this._energyBarSvg(metricKey, this._energyHistory[metricKey], this._energyHistoryLoading[metricKey])}</div><div class="energy-selection" data-energy-selection role="status" aria-live="polite">${this._energyBarSelectionHtml(metricKey)}</div></section>`;
    }

    // ---------- Meter view (Energy tab) ----------
    // The card only shows the reading and sends the typed value to Home Assistant; the correction is calculated by the package script.

    _meterPackageReady() {
      const target = this._meterService('meter_calibrate');
      return Boolean(this._state('meter_status')) && Boolean(target && this._hass?.services?.[target.domain]?.[target.service]);
    }

    // What the drums show: the verified reading while it is valid, otherwise the plain PZEM total.
    // Without data (ESP or PZEM unreachable) the drums stay on the last reading instead of rolling back to zero.
    _meterValue() {
      const verified = this._num('meter_reading');
      let live = null;
      if (this._raw('meter_status') === 'ok' && verified !== null) live = { value: verified, verified: true };
      else {
        const total = this._num('energy_total');
        if (total !== null) live = { value: total, verified: false };
      }
      const last = this._meterLast();
      const cached = typeof last.drum === 'number' && Number.isFinite(last.drum) ? last.drum : null;
      if (live && (live.value > 0 || cached === null)) {
        this._meterRemember({ drum: live.value, drum_verified: live.verified });
        return { ...live, stale: false };
      }
      if (cached !== null) return { value: cached, verified: last.drum_verified === true, stale: true };
      return { value: live ? live.value : null, verified: false, stale: !live };
    }

    _meterLast() {
      const key = this._config?.prefix || 'grid_monitor';
      if (!METER_LAST.has(key)) METER_LAST.set(key, {});
      return METER_LAST.get(key);
    }

    _meterRemember(values) {
      const last = this._meterLast();
      let changed = false;
      Object.entries(values).forEach(([key, value]) => {
        if (last[key] !== value) { last[key] = value; changed = true; }
      });
      if (changed) last.at = Date.now();
    }

    // After a page reload during an outage nothing is in memory yet: take the last valid register reading from Home Assistant,
    // first from the raw history of the last two hours, then from the hourly long-term statistics of the last 30 days.
    async _loadMeterLastFromHistory() {
      const hass = this._hass;
      if (this._meterHistoryRequested || !hass) return;
      const wanted = ['meter_reading', 'energy_total'].map((key) => [key, this._entity(key)]).filter(([, id]) => id);
      if (!wanted.length) return;
      this._meterHistoryRequested = true;
      const found = {};
      const take = (key, value, at) => {
        if (value === null || value === undefined || value === '') return;
        const number = Number(value);
        if (!Number.isFinite(number) || !Number.isFinite(at)) return;
        if (!found[key] || at > found[key].at) found[key] = { value: number, at };
      };
      const end = new Date();
      if (typeof hass.callApi === 'function') {
        try {
          const start = new Date(end.getTime() - 2 * 3600e3);
          const ids = wanted.map(([, id]) => id).join(',');
          const result = await hass.callApi('GET', `history/period/${encodeURIComponent(start.toISOString())}?filter_entity_id=${encodeURIComponent(ids)}&end_time=${encodeURIComponent(end.toISOString())}&minimal_response`);
          (Array.isArray(result) ? result : []).forEach((series) => {
            if (!Array.isArray(series) || !series.length) return;
            const key = wanted.find(([, id]) => id === series[0]?.entity_id)?.[0];
            if (key) series.forEach((item) => take(key, item.state, Date.parse(item.last_changed || item.last_updated)));
          });
        } catch (_error) { /* fall back to the statistics below */ }
      }
      const missing = wanted.filter(([key]) => !found[key]);
      if (missing.length && typeof hass.callWS === 'function') {
        try {
          const result = await hass.callWS({
            type: 'recorder/statistics_during_period',
            start_time: new Date(end.getTime() - 30 * 24 * 3600e3).toISOString(),
            end_time: end.toISOString(),
            statistic_ids: missing.map(([, id]) => id),
            period: 'hour',
            types: ['mean', 'state'],
          });
          missing.forEach(([key, id]) => (Array.isArray(result?.[id]) ? result[id] : []).forEach((row) => {
            const at = typeof row.end === 'number' ? row.end : Date.parse(row.end);
            take(key, row.mean ?? row.state, at);
          }));
        } catch (_error) { /* no history: the meter keeps its placeholders */ }
      }
      const last = this._meterLast();
      const apply = {};
      if (typeof last.drum !== 'number') {
        const reading = found.meter_reading && found.meter_reading.value > 0 ? found.meter_reading : null;
        const pick = reading || found.energy_total;
        if (pick) { apply.drum = pick.value; apply.drum_verified = Boolean(reading); }
      }
      if (!Object.keys(apply).length) return;
      Object.assign(last, apply);
      if (!Number.isFinite(last.at)) last.at = Math.max(...Object.values(found).map((item) => item.at));
      this._updateMeter(false);
    }

    // Fresh PZEM data needs both the ESP online and the PZEM answering it.
    _meterPzemLive() {
      if (this._effectiveEspStatus() === 'off') return false;
      const mains = this._raw('mains');
      return mains !== 'off' && mains !== 'unavailable';
    }

    // Voltage, current and power under the meter are live only: without PZEM data they show a dash, never old numbers.
    _meterReading(key) {
      const live = this._meterPzemLive() ? this._num(key) : null;
      return { value: live, stale: live === null };
    }

    _meterTileText(key, digits) {
      const { value } = this._meterReading(key);
      if (value === null) return '—';
      const fallback = { voltage: 'V', current: 'A', power: 'W' }[key];
      const unit = this._unit(key) || (this._lang() === 'uk' ? ({ V: 'В', A: 'А', W: 'Вт' })[fallback] : fallback);
      return `${value.toLocaleString(this._locale(), { maximumFractionDigits: digits })} ${unit}`;
    }

    _meterStale() {
      return this._meterValue().stale || !this._meterPzemLive();
    }

    _meterStaleTime() {
      const at = Number(this._meterLast().at);
      if (!Number.isFinite(at) || at <= 0) return '';
      const date = new Date(at);
      const sameDay = date.toDateString() === new Date().toDateString();
      return date.toLocaleString(this._locale(), sameDay ? { hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    }

    // Position of every drum in digits (0..10). The red tenths drum rolls continuously; each higher drum only moves
    // while the drum below it passes from 9 to 0, like the mechanical register it imitates.
    _meterDrumTargets(value) {
      const safe = Number.isFinite(value) ? Math.min(Math.max(value, 0), 999999.9) : 0;
      const tenths = safe * 10;
      const positions = [tenths % 10];
      for (let index = 1; index <= METER_INTEGER_DRUMS; index += 1) {
        const digit = Math.floor(tenths / 10 ** index) % 10;
        positions.push(digit + Math.min(Math.max(positions[index - 1] - 9, 0), 1));
      }
      return positions;
    }

    _meterDrumsSvg(positions) {
      const windowY = METER_DRUM_Y;
      const cellH = METER_DRUM_CELL;
      const drums = [];
      for (let slot = 0; slot <= METER_INTEGER_DRUMS; slot += 1) {
        const index = slot < METER_INTEGER_DRUMS ? METER_INTEGER_DRUMS - slot : 0;
        const red = index === 0;
        const x = red ? METER_RED_X : METER_DRUM_X0 + slot * METER_DRUM_STEP;
        const width = red ? METER_RED_WIDTH : METER_DRUM_WIDTH;
        const position = positions[index];
        const digitX = red ? x + width / 2 - 8 : x + width / 2;
        const cells = Array.from({ length: 20 }, (_, cell) => {
          const top = windowY + cell * cellH;
          // The red tenths drum carries a printed scale on its right edge, like the real register.
          const ticks = red ? Array.from({ length: 10 }, (_, tick) => `<line x1="${x + width - (tick === 5 ? 22 : 14)}" x2="${x + width - 4}" y1="${top + 5 + tick * 10}" y2="${top + 5 + tick * 10}"/>`).join('') : '';
          return `<text x="${digitX}" y="${top + 78}" text-anchor="middle">${cell % 10}</text>${ticks ? `<g class="drum-ticks">${ticks}</g>` : ''}`;
        }).join('');
        const ridges = (edge) => Array.from({ length: 13 }, (_, i) => `<line x1="${edge}" x2="${edge + 5}" y1="${windowY + 2 + i * 8}" y2="${windowY + 2 + i * 8}"/>`).join('');
        drums.push(`<clipPath id="mtDrumClip${index}"><rect x="${x}" y="${windowY}" width="${width}" height="${cellH}" rx="4"/></clipPath>
          <g clip-path="url(#mtDrumClip${index})"><rect x="${x}" y="${windowY}" width="${width}" height="${cellH}" fill="${red ? 'url(#mtRed)' : 'url(#mtDrum)'}"/>
            <g class="drum-strip" data-drum="${index}" data-pos="${position}" style="transform:translateY(${-position * cellH}px)">${cells}</g>
            <g stroke="#000" stroke-opacity=".55" stroke-width="2">${ridges(x)}${ridges(x + width - 5)}</g>
            <rect x="${x}" y="${windowY}" width="${width}" height="${cellH}" fill="url(#mtCylinder)"/></g>`);
      }
      return drums.join('');
    }

    _meterBarcode() {
      // A fixed pseudo-random pattern, so the faceplate looks the same on every render.
      let seed = 7;
      const next = (max) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % max); };
      const bars = [];
      let x = 652;
      while (x < 1190) {
        const bar = next(3) * 2.4 + 1.2;
        if (x + bar > 1190) break;
        bars.push(`<rect x="${x.toFixed(1)}" y="764" width="${bar.toFixed(1)}" height="84"/>`);
        x += bar + next(3) * 2.4 + 1;
      }
      return bars.join('');
    }

    _meterLabels() {
      const value = (key) => String(this._config?.[`meter_${key}`] || METER_DEFAULTS[key]).trim();
      return { model: value('model'), year: value('year'), version: this._meterRepositoryVersion() };
    }

    // The installed card version from the HACS update entity of this repository; empty when HACS does not report it.
    _meterRepositoryVersion() {
      const states = this._hass?.states || {};
      for (const [entityId, state] of Object.entries(states)) {
        if (!entityId.startsWith('update.')) continue;
        if (!String(state?.attributes?.release_url || '').toLowerCase().includes(METER_REPOSITORY.toLowerCase())) continue;
        const version = String(state.attributes.installed_version || '').trim();
        if (version) return version;
      }
      return '';
    }

    // Fits a faceplate label into a width: long custom names are squeezed instead of running over the next label.
    _meterFitText(text, size, maxWidth, ratio = 0.56) {
      const estimate = String(text).length * size * ratio;
      return estimate > maxWidth ? ` textLength="${maxWidth}" lengthAdjust="spacingAndGlyphs"` : '';
    }

    _meterSvg(positions) {
      const labels = this._meterLabels();
      const e = (text) => this._escape(text);
      const ribs = (x1, x2, y1, y2, step) => Array.from({ length: Math.floor((y2 - y1) / step) + 1 }, (_, i) => `<line x1="${x1}" x2="${x2}" y1="${y1 + i * step}" y2="${y1 + i * step}"/>`).join('');
      const cols = (x1, x2, y1, y2, step) => Array.from({ length: Math.floor((x2 - x1) / step) + 1 }, (_, i) => `<line x1="${x1 + i * step}" x2="${x1 + i * step}" y1="${y1}" y2="${y2}"/>`).join('');
      const year = labels.year ? `${e(labels.year)} р.` : '';
      // Twisted sealing wire: a copper strand with a white strand wound around it.
      const wire = (d) => `<path d="${d}" stroke="#8c3b17" stroke-width="7"/><path d="${d}" stroke="#d56a33" stroke-width="4.5"/><path d="${d}" stroke="#f1e6da" stroke-width="3.4" stroke-dasharray="6 7"/>`;
      // A brass sealing screw: cast shadow, pressed washer, domed head with a bevelled slot and the drilled hole for the wire.
      const screw = (cx, cy, r) => `<ellipse cx="${cx + 4}" cy="${cy + 7}" rx="${r + 13}" ry="${r + 11}" fill="#000" opacity=".3"/>
          <circle cx="${cx}" cy="${cy}" r="${r + 11}" fill="url(#mtWasher)" stroke="#3d2b08" stroke-width="1.6"/>
          <circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="none" stroke="url(#mtRimDark)" stroke-width="2.4"/>
          <circle cx="${cx + 1.5}" cy="${cy + 2.5}" r="${r + 1}" fill="#2a1d04" opacity=".55"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#mtScrewHead)"/>
          <circle cx="${cx}" cy="${cy}" r="${r - 1.5}" fill="none" stroke="url(#mtScrewRim)" stroke-width="3"/>
          <g transform="rotate(-32 ${cx} ${cy})">
            <rect x="${cx - r + 4}" y="${cy - 5.5}" width="${2 * r - 8}" height="11" rx="2.5" fill="url(#mtSlot)"/>
            <path d="M${cx - r + 6} ${cy - 5.2}h${2 * r - 12}" stroke="#0b0701" stroke-width="2" opacity=".8"/>
            <path d="M${cx - r + 6} ${cy + 6.4}h${2 * r - 12}" stroke="#fff3c4" stroke-width="1.6" opacity=".75"/>
          </g>
          <circle cx="${cx + r * 0.5}" cy="${cy + r * 0.42}" r="5.5" fill="#140d02" stroke="#f6e3a4" stroke-opacity=".6" stroke-width="1.2"/>
          <ellipse cx="${cx - r * 0.38}" cy="${cy - r * 0.46}" rx="${r * 0.36}" ry="${r * 0.2}" transform="rotate(-35 ${cx - r * 0.38} ${cy - r * 0.46})" fill="#fffbe6" opacity=".7"/>`;
      const lamp = (cx, red) => `<circle cx="${cx}" cy="690" r="30" fill="url(#mtLedRing)" stroke="#6f767d" stroke-width="2"/>
          <ellipse cx="${cx}" cy="690" rx="24" ry="21" fill="${red ? 'url(#mtLedLens)' : 'url(#mtLamp)'}" stroke="${red ? '#5a1416' : '#8b9096'}" stroke-width="1.6"/>
          ${red ? '' : `<ellipse cx="${cx}" cy="690" rx="24" ry="21" fill="url(#mtMesh)"/>`}`;
      // Both seals are the same: a lead seal on a twisted wire through a brass screw; the right one is mirrored.
      const seal = `<rect x="466" y="430" width="56" height="82" rx="14" fill="#f2f4f6" fill-opacity=".35" stroke="#e6eaee" stroke-width="3"/>
          ${wire('M292 458c22 40 36 70 60 92M352 520c36-26 80-52 120-46s70 50 80 98c6 38-26 62-56 52M300 524c30 30 70 50 110 56s76 8 92 20')}
          <circle cx="356" cy="560" r="62" fill="url(#mtLead)" stroke="#3b4249" stroke-width="3"/>
          <circle cx="356" cy="560" r="44" stroke="#3b4249" stroke-opacity=".35" stroke-width="2"/>
          <path d="M318 548l70 18M326 584l58-10" stroke="#e6eaee" stroke-opacity=".45" stroke-width="3"/>
          ${screw(500, 598, 30)}`;
      return `<svg class="meter-svg" viewBox="${METER_VIEWBOX}" role="img" aria-label="${e(`${this._t('meter_heading')} ${labels.model}`)}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="mtHousing" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9ea4aa"/><stop offset=".08" stop-color="#d4d8dc"/><stop offset=".5" stop-color="#c3c8cd"/><stop offset=".92" stop-color="#d6dadd"/><stop offset="1" stop-color="#8f969d"/></linearGradient>
          <linearGradient id="mtSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9dcdf"/><stop offset=".35" stop-color="#c9cdd1"/><stop offset=".6" stop-color="#d6d9dc"/><stop offset="1" stop-color="#b9bec3"/></linearGradient>
          <linearGradient id="mtSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".38" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
          <linearGradient id="mtGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb6ff" stop-opacity=".42"/><stop offset=".5" stop-color="#3f79c8" stop-opacity=".26"/><stop offset="1" stop-color="#1c4a8c" stop-opacity=".4"/></linearGradient>
          <linearGradient id="mtGlassEdge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset=".5" stop-color="#5aa2ff"/><stop offset="1" stop-color="#a9d2ff"/></linearGradient>
          <linearGradient id="mtStrip" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa6b3"/><stop offset=".3" stop-color="#d3dae2"/><stop offset=".7" stop-color="#c3cbd4"/><stop offset="1" stop-color="#8d99a6"/></linearGradient>
          <linearGradient id="mtFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9d1da"/><stop offset=".45" stop-color="#aeb8c3"/><stop offset="1" stop-color="#8996a4"/></linearGradient>
          <linearGradient id="mtBevel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f6f9"/><stop offset=".5" stop-color="#c6ced7"/><stop offset="1" stop-color="#97a2ae"/></linearGradient>
          <linearGradient id="mtDrum" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050506"/><stop offset=".5" stop-color="#1d1f23"/><stop offset="1" stop-color="#050506"/></linearGradient>
          <linearGradient id="mtCylinder" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".9"/><stop offset=".24" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset=".76" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient>
          <linearGradient id="mtRed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e0c10"/><stop offset=".45" stop-color="#9d1b22"/><stop offset="1" stop-color="#5e0c10"/></linearGradient>
          <linearGradient id="mtGlare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".3" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
          <radialGradient id="mtBrass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff1bf"/><stop offset=".45" stop-color="#cfa03d"/><stop offset="1" stop-color="#6b4a0b"/></radialGradient>
          <radialGradient id="mtScrewHead" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff6d4"/><stop offset=".3" stop-color="#e7c165"/><stop offset=".7" stop-color="#a5781f"/><stop offset="1" stop-color="#57390a"/></radialGradient>
          <radialGradient id="mtWasher" cx=".4" cy=".34" r=".8"><stop offset="0" stop-color="#f4e7bd"/><stop offset=".5" stop-color="#c29c4a"/><stop offset=".85" stop-color="#7a5a1a"/><stop offset="1" stop-color="#43300a"/></radialGradient>
          <linearGradient id="mtScrewRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".5" stop-color="#c79a3a" stop-opacity=".2"/><stop offset="1" stop-color="#3d2906" stop-opacity=".9"/></linearGradient>
          <linearGradient id="mtSlot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0801"/><stop offset=".55" stop-color="#3a2806"/><stop offset="1" stop-color="#6b4c12"/></linearGradient>
          <linearGradient id="mtRimLight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#dcecff" stop-opacity=".35"/><stop offset=".7" stop-color="#0b1a30" stop-opacity=".35"/><stop offset="1" stop-color="#050d1a" stop-opacity=".9"/></linearGradient>
          <linearGradient id="mtRimDark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050d1a" stop-opacity=".75"/><stop offset=".5" stop-color="#050d1a" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></linearGradient>
          <radialGradient id="mtBrassRing" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#efe2b8"/><stop offset=".6" stop-color="#a98a46"/><stop offset="1" stop-color="#5a4313"/></radialGradient>
          <radialGradient id="mtLead" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#cfd3d8"/><stop offset=".55" stop-color="#7d858e"/><stop offset="1" stop-color="#3b4249"/></radialGradient>
          <radialGradient id="mtLamp" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fbf8f1"/><stop offset=".6" stop-color="#ddd6c8"/><stop offset="1" stop-color="#a9a294"/></radialGradient>
          <radialGradient id="mtLedRing" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#e7eaed"/><stop offset="1" stop-color="#8d949b"/></radialGradient>
          <radialGradient id="mtLedLens" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#8a3236"/><stop offset="1" stop-color="#3a0d10"/></radialGradient>
          <radialGradient id="mtLedLight" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff1ea"/><stop offset=".3" stop-color="#ff5a4a"/><stop offset="1" stop-color="#d0151a"/></radialGradient>
          <radialGradient id="mtLedHalo"><stop offset="0" stop-color="#ff3b30" stop-opacity=".75"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>
          <pattern id="mtBrushed" width="8" height="5" patternUnits="userSpaceOnUse"><line x1="0" x2="8" y1="1.5" y2="1.5" stroke="#fff" stroke-opacity=".16"/><line x1="0" x2="8" y1="4" y2="4" stroke="#000" stroke-opacity=".035"/></pattern>
          <pattern id="mtMesh" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3h6M3 0v6" stroke="#9a9284" stroke-opacity=".45" stroke-width="1"/></pattern>
        </defs>
        <g class="meter-housing">
          <rect x="462" y="96" width="1540" height="1122" rx="70" fill="#000" opacity=".22"/>
          <rect x="450" y="78" width="1540" height="1126" rx="68" fill="#000" opacity=".32"/>
          <rect x="440" y="60" width="1540" height="1130" rx="66" fill="url(#mtGlass)" stroke="url(#mtGlassEdge)" stroke-width="6"/>
          <rect x="444" y="64" width="1532" height="1122" rx="62" fill="none" stroke="url(#mtRimLight)" stroke-width="9"/>
          <rect x="459" y="79" width="1502" height="1092" rx="50" fill="none" stroke="url(#mtRimDark)" stroke-width="4"/>
          <rect x="454" y="74" width="1512" height="1102" rx="56" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5"/>
          <rect x="466" y="80" width="1488" height="1090" rx="46" fill="#5f7187" fill-opacity=".55" stroke="#9cc4f0" stroke-opacity=".45" stroke-width="2"/>
          <rect x="482" y="94" width="1456" height="1062" rx="40" fill="url(#mtFrame)" stroke="#6f7c8a" stroke-width="2"/>
          <rect x="485" y="97" width="1450" height="1056" rx="37" fill="none" stroke="url(#mtRimLight)" stroke-width="5" opacity=".8"/>
          <rect x="484" y="96" width="1452" height="1058" rx="38" fill="url(#mtStrip)" opacity=".55"/>
          <g stroke="#5c6875" stroke-width="2.6" stroke-opacity=".8">${ribs(488, 576, 146, 1106, 10)}${ribs(1844, 1932, 146, 1106, 10)}${cols(640, 1780, 100, 128, 10)}${cols(640, 1780, 1126, 1150, 10)}</g>
          <g stroke="#fff" stroke-width="1.6" stroke-opacity=".55">${ribs(488, 576, 149, 1106, 10)}${ribs(1844, 1932, 149, 1106, 10)}${cols(643, 1780, 100, 128, 10)}${cols(643, 1780, 1126, 1150, 10)}</g>
          <rect x="590" y="142" width="1252" height="986" rx="82" fill="#1b2530" opacity=".35"/>
          <rect x="584" y="134" width="1252" height="986" rx="82" fill="url(#mtBevel)" stroke="#8e9aa6" stroke-width="2.5"/>
          <rect x="587" y="137" width="1246" height="980" rx="79" fill="none" stroke="url(#mtRimLight)" stroke-width="4" opacity=".7"/>
          <rect x="598" y="148" width="1224" height="958" rx="70" fill="url(#mtSteel)" stroke="#8b9299" stroke-width="2.5"/>
          <rect x="598" y="148" width="1224" height="958" rx="70" fill="url(#mtBrushed)"/>
          <rect x="598" y="148" width="1224" height="958" rx="70" fill="url(#mtSheen)" opacity=".7"/>
        </g>
        <g class="meter-text" fill="#1b1f24">
          <text x="666" y="258" font-size="64" font-weight="900" letter-spacing="-1"${this._meterFitText(labels.model, 64, 860, 0.62)}>${e(labels.model)}</text>
        </g>
        <a href="${METER_QR_URL}" target="_blank" rel="noopener noreferrer" class="meter-qr"><title>${e(METER_QR_URL)}</title>
          <path transform="translate(1602 172) scale(${(150 / METER_QR_SIZE).toFixed(4)})" d="${METER_QR_PATH}" fill="#14181d"/></a>
        <g class="meter-register" transform="translate(652 302) scale(${METER_REGISTER_SCALE}) translate(-658 -318)">
        <rect x="658" y="318" width="490" height="144" rx="4" fill="#0d0e10" stroke="#2a2d31" stroke-width="3"/>
        <path d="M1148 330h128v128h-128z" fill="#0d0e10" stroke="#2a2d31" stroke-width="3"/>
        <g class="meter-drums">${this._meterDrumsSvg(positions)}</g>
        <rect x="658" y="318" width="618" height="144" rx="4" fill="url(#mtGlare)"/>
        <text class="meter-text" x="1138" y="486" font-size="44" font-weight="800" fill="#16191d">,</text>
        </g>
        <text class="meter-text" x="1404" y="418" font-size="66" font-weight="500" fill="#1b1f24">kW·h</text>
        <g class="meter-text" fill="#1b1f24" font-weight="500"><text x="672" y="556" font-size="42">220 V</text><text x="845" y="556" font-size="42">5(60) A</text><text x="1048" y="556" font-size="42">50 Hz</text><text x="678" y="634" font-size="42">ГОСТ 30207</text></g>
        <g class="meter-marks" fill="none" stroke="#1b1f24" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
          <circle cx="986" cy="620" r="27"/><text x="986" y="633" font-size="36" font-weight="500" text-anchor="middle" fill="#1b1f24" stroke="none">1</text>
          <circle cx="1046" cy="598" r="8"/><path d="M1046 606v28"/><circle cx="1046" cy="642" r="8"/>
          <rect x="1086" y="592" width="56" height="56"/><rect x="1097" y="603" width="34" height="34"/>
          <path d="M1210 588c5 0 8 13 12 16s17 1 19 6-10 12-11 17 6 18 2 21-16-4-22-4-17 8-21 5 2-17 0-21-14-11-12-16 15-3 19-6 9-18 14-18z"/><text x="1210" y="634" font-size="28" font-weight="600" text-anchor="middle" fill="#1b1f24" stroke="none">4</text>
          <circle cx="1302" cy="620" r="28"/><path d="M1318 608a19 17 0 1 0 0 24" stroke-width="10"/><ellipse cx="1300" cy="620" rx="9" ry="6" fill="#1b1f24" stroke="none"/>
          <path d="M1392.0 618.0L1392.4 617.8L1392.9 617.6L1393.4 617.6L1394.0 617.6L1394.6 617.7L1395.1 617.9L1395.7 618.2L1396.3 618.5L1396.8 619.0L1397.2 619.6L1397.6 620.3L1397.9 621.0L1398.1 621.8L1398.1 622.6L1398.1 623.5L1397.9 624.4L1397.6 625.3L1397.2 626.2L1396.6 627.0L1395.9 627.7L1395.1 628.4L1394.1 629.0L1393.1 629.4L1392.0 629.8L1390.8 629.9L1389.6 629.9L1388.4 629.7L1387.1 629.4L1385.9 628.9L1384.8 628.2L1383.7 627.3L1382.8 626.3L1381.9 625.2L1381.2 623.9L1380.7 622.5L1380.4 621.0L1380.2 619.5L1380.3 617.9L1380.6 616.3L1381.1 614.7L1381.8 613.2L1382.8 611.8L1383.9 610.4L1385.2 609.3L1386.7 608.3L1388.4 607.5L1390.1 606.9L1392.0 606.5L1393.9 606.4L1395.9 606.5L1397.8 606.9L1399.7 607.6L1401.6 608.5L1403.3 609.7L1404.8 611.2L1406.2 612.8L1407.4 614.6L1408.3 616.6L1409.0 618.8L1409.4 621.0L1409.5 623.3L1409.2 625.6L1408.7 627.9L1407.9 630.2L1406.7 632.3L1405.3 634.3L1403.6 636.1L1401.6 637.7L1399.5 639.0L1397.1 640.1L1394.6 640.8L1392.0 641.2L1389.3 641.3L1386.6 641.0L1384.0 640.4L1381.4 639.4L1378.9 638.0L1376.7 636.3L1374.6 634.3L1372.8 632.1L1371.3 629.6L1370.1 626.9L1369.3 624.0L1368.9 621.0L1368.8 618.0L1369.2 614.9L1370.0 611.9L1371.1 609.0L1372.7 606.2L1374.6 603.6L1376.9 601.3L1379.5 599.3L1382.3 597.6L1385.4 596.3L1388.6 595.5L1392.0 595.0"/>
        </g>
        <g class="meter-leds" transform="translate(${METER_LED_SHIFT} 0)">
        <g stroke="#b9bec3" stroke-width="2" stroke-opacity=".8"><line x1="1620" x2="1622" y1="598" y2="664"/><line x1="1690" x2="1692" y1="592" y2="664"/></g>
        ${lamp(1548, false)}${lamp(1618, false)}${lamp(1688, true)}
        <circle cx="1688" cy="690" r="58" fill="url(#mtLedHalo)" class="meter-led-light" data-role="meter-led-halo"/>
        <ellipse cx="1688" cy="690" rx="21" ry="18" fill="url(#mtLedLight)" class="meter-led-light" data-role="meter-led"/>
        <g class="meter-text" fill="#1b1f24" font-weight="500"><text x="1398" y="742" font-size="36">Земля</text><text x="1395" y="808" font-size="36">Реверс</text><text x="1392" y="878" font-size="35">6400 imp/kW·h</text></g>
        <g fill="none" stroke="#1b1f24" stroke-width="3"><path d="M1395 752H1522V716"/><path d="M1395 822H1590V716"/><path d="M1392 892H1658V716"/></g>
        </g>
        <g fill="#14181d">${this._meterBarcode()}</g>
        <rect x="645" y="850" width="555" height="50" fill="#cfd2d5"/>
        <text class="meter-text" x="668" y="887" font-size="30" font-weight="500" fill="#1b1f24"${this._meterFitText(labels.version ? `v${labels.version}` : '', 30, 270, 0.56)}>${labels.version ? `v${e(labels.version)}` : ''}</text>
        <text class="meter-text" x="960" y="888" font-size="35" font-weight="600" fill="#1b1f24">${year}</text>
        <g class="meter-text" fill="#1b1f24" font-weight="600" font-size="35"><text x="680" y="1016">Вироблено в Україні</text><text x="1756" y="1012" text-anchor="end">Made in Ukraine</text></g>
        <path d="M600 260c160-120 420-150 640-112" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="40"/>
        <g class="meter-seal" fill="none" stroke-linecap="round" stroke-linejoin="round">${seal}</g>
        <g class="meter-seal" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(2420 0) scale(-1 1)">${seal}</g>
      </svg>`;
    }

    _meterHeaderHtml() {
      return `<div class="meter-header">
          <span class="meter-header-icon" aria-hidden="true">${this._svg('bolt')}</span>
          <div class="meter-header-text"><h3>${this._escape(this._t('meter_heading'))}</h3></div>
          <div class="connection unknown" data-role="meter-connection" title="${this._escape(this._t('meter_status_hint'))}"><span class="meter-online"><span class="dot"></span><strong></strong></span><small data-role="meter-updated"></small></div>
        </div>`;
    }

    _energyMeterViewHtml() {
      const { value } = this._meterValue();
      const positions = this._meterDrumTargets(value);
      const tile = (icon, tone, key, digits, label) => `<div class="meter-tile ${tone}"><span class="meter-tile-icon">${this._svg(icon)}</span><b data-meter-tile="${key}" data-meter-digits="${digits}">${this._escape(this._meterTileText(key, digits))}</b><span>${this._escape(this._t(label))}</span></div>`;
      return `<div class="energy-meter-view${this._meterStale() ? ' meter-stale' : ''}" data-energy-meter-view>
        ${this._meterHeaderHtml()}
        <div class="meter-case">${this._meterSvg(positions)}<button type="button" class="meter-gear" data-meter-gear aria-label="${this._escape(this._t('meter_gear'))}" title="${this._escape(this._t('meter_gear'))}">${this._svg('gear')}</button></div>
        <div class="meter-tiles">${tile('bolt', 'tone-blue', 'voltage', 0, 'meter_tile_voltage')}${tile('current', 'tone-cyan', 'current', 1, 'meter_tile_current')}${tile('plug', 'tone-violet', 'power', 0, 'meter_tile_power')}</div>
        <p class="meter-note" data-role="meter-note" role="status"></p>
      </div>`;
    }

    // The meter is its own card on the Energy tab, between the current load and the energy/cost chart.
    _energyMeterCardHtml() {
      return `<section class="card chart-card energy-meter-card">${this._energyMeterViewHtml()}</section>`;
    }

    // Fills the status, drums, note and LED right after the Energy tab markup is inserted.
    _initEnergyMeter() {
      if (this._activeTab !== 'energy') return;
      this._meterLedShownRate = undefined;
      this._updateMeter(false);
    }

    _setMeterDrum(strip, position, animate, duration = METER_ROLL_MIN_MS) {
      strip.style.transition = animate ? `transform ${duration}ms ${duration > METER_ROLL_MIN_MS ? 'linear' : 'cubic-bezier(.3,.1,.2,1)'}` : 'none';
      strip.style.transform = `translateY(${-position * METER_DRUM_CELL}px)`;
      strip.dataset.pos = String(position);
      if (!animate) strip.getBoundingClientRect();
    }

    // The drums roll for as long as the readings take to arrive, so they turn steadily like a mechanical register
    // instead of jumping between the values the firmware reports.
    _meterRollDuration(value) {
      const now = Date.now();
      const previous = this._meterRollSeen;
      this._meterRollSeen = { value, at: now };
      if (!previous || previous.value === value || !Number.isFinite(previous.at)) return this._meterRollMs || METER_ROLL_MIN_MS;
      this._meterRollMs = Math.min(METER_ROLL_MAX_MS, Math.max(METER_ROLL_MIN_MS, now - previous.at));
      return this._meterRollMs;
    }

    _setMeterDrums(positions, animate, duration = METER_ROLL_MIN_MS) {
      this.shadowRoot.querySelectorAll('[data-energy-meter-view] .drum-strip').forEach((strip) => {
        const target = positions[Number(strip.dataset.drum)];
        if (!Number.isFinite(target)) return;
        window.clearTimeout(strip._meterNormalize);
        let previous = Number(strip.dataset.pos);
        if (!Number.isFinite(previous)) previous = target;
        // Digits 0..9 are printed twice, so position p and p + 10 look the same. A drum that passed 9 -> 0 stays on the
        // second copy while it is still rolling and keeps going forward from there.
        let goal = previous >= 10 ? target + 10 : target;
        if (animate && goal < previous - 5) goal += 10;
        if (!animate || goal >= 20) {
          this._setMeterDrum(strip, target, false);
          return;
        }
        this._setMeterDrum(strip, goal, true, duration);
        if (goal >= 10) strip._meterNormalize = window.setTimeout(() => this._setMeterDrum(strip, goal - 10, false), duration + 80);
      });
    }

    // The LED flashes METER_IMPULSES_PER_KWH times per kWh: the higher the load, the faster it blinks.
    _meterLedRate() {
      const power = this._num('power');
      const kilowatts = Number.isFinite(power) && power > 0 ? power / 1000 : 0;
      if (kilowatts <= 0) return 0;
      return Math.min(METER_LED_MAX_HZ, Math.max(1 / METER_LED_MAX_PERIOD_S, (kilowatts * METER_IMPULSES_PER_KWH) / 3600));
    }

    _updateMeterLed() {
      const rate = this._meterLedRate();
      // Restarting the CSS animation on every power update makes the LED stutter; only retune it when the rate really changes.
      const previous = this._meterLedShownRate ?? -1;
      if (previous === rate || (previous > 0 && rate > 0 && Math.abs(rate - previous) / previous < 0.08)) return;
      this._meterLedShownRate = rate;
      this.shadowRoot.querySelectorAll('[data-energy-meter-view] .meter-led-light').forEach((light) => {
        light.classList.toggle('blinking', rate > 0);
        if (rate > 0) light.style.setProperty('--meter-led-period', `${(1 / rate).toFixed(3)}s`);
      });
    }

    _meterNumber(value, digits = 1, signed = false) {
      if (!Number.isFinite(value)) return '—';
      const text = Math.abs(value).toLocaleString(this._locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
      if (!signed) return value < 0 ? `−${text}` : text;
      return `${value < 0 ? '−' : '+'}${text}`;
    }

    _meterVerifiedAt() {
      const raw = this._raw('meter_calibrated_at');
      if (!raw || raw === 'unknown' || raw === 'unavailable') return '';
      const time = Date.parse(String(raw).replace(' ', 'T'));
      return Number.isFinite(time) ? new Date(time).toLocaleString(this._locale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : String(raw);
    }

    _meterNoteText() {
      if (this._meterStale()) {
        const time = this._meterStaleTime();
        if (time) return this._t('meter_note_stale').replace('{time}', time);
      }
      const status = this._raw('meter_status');
      if (status === 'unavailable') return this._t('meter_note_waiting');
      if (!this._meterPackageReady()) return this._t('meter_note_package');
      if (status === 'not_calibrated') return this._t('meter_note_not_calibrated');
      if (status !== 'ok') return this._t('meter_note_waiting');
      const correction = this._num('meter_correction');
      return this._t('meter_note_ok').replace('{date}', this._meterVerifiedAt() || '—').replace('{corr}', `${this._meterNumber(correction, 2, true)}%`);
    }

    _updateMeter(animate = true) {
      const root = this.shadowRoot.querySelector('[data-energy-meter-view]');
      if (!root) return;
      const esp = this._effectiveEspStatus();
      const online = esp === 'on';
      const connection = root.querySelector('[data-role="meter-connection"]');
      if (connection) {
        // The status tells whether the meter receives measurements now, not only whether the ESP is online.
        const live = online && this._meterPzemLive();
        connection.className = `connection ${live ? 'online' : esp === 'off' ? 'offline' : 'unknown'}`;
        connection.querySelector('strong').textContent = live ? this._t('meter_live') : esp === 'off' ? this._t('meter_esp_offline') : online ? this._t('pzem_offline') : this._t('unknown');
        connection.querySelector('small').textContent = live ? `${this._t('meter_updated')}:\n${this._updatedTime()}` : `${this._t('meter_last_data')}:\n${this._meterStaleTime() || '—'}`;
      }
      const { value } = this._meterValue();
      const duration = this._meterRollDuration(value);
      this._setMeterDrums(this._meterDrumTargets(value), animate, duration);
      root.classList.toggle('meter-no-value', !Number.isFinite(value));
      const stale = this._meterStale();
      root.classList.toggle('meter-stale', stale);
      if (stale) this._loadMeterLastFromHistory();
      root.querySelectorAll('[data-meter-tile]').forEach((element) => {
        element.textContent = this._meterTileText(element.dataset.meterTile, Number(element.dataset.meterDigits ?? 1));
      });
      const note = root.querySelector('[data-role="meter-note"]');
      if (note) note.textContent = this._meterNoteText();
      this._updateMeterLed();
    }

    _parseMeterReading(text) {
      const cleaned = String(text ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.');
      if (!/^\d+(\.\d{1,3})?$/.test(cleaned)) return null;
      const value = Number(cleaned);
      return Number.isFinite(value) && value >= 0 && value <= 9999999 ? value : null;
    }

    _meterDialogFacts() {
      const ok = this._raw('meter_status') === 'ok';
      const never = this._t('meter_dialog_never');
      const lastDiff = this._num('meter_last_error');
      const lastPct = this._num('meter_last_error_percent');
      const verifiedAt = this._meterVerifiedAt();
      const rows = [
        [this._t('meter_dialog_estimate'), `${this._meterNumber(this._meterValue().value, 1)} ${this._t('meter_unit')}`],
        [this._t('meter_dialog_correction'), ok ? `${this._meterNumber(this._num('meter_correction'), 2, true)}%` : '—'],
        [this._t('meter_dialog_last'), verifiedAt || never],
      ];
      const window = this._num('meter_window');
      if (ok && window !== null) rows.push([this._t('meter_dialog_window'), `${this._meterNumber(window, 1)} / ${METER_MIN_WINDOW_KWH} ${this._t('meter_unit')}`]);
      if (verifiedAt && lastDiff !== null) rows.push([this._t('meter_dialog_last_diff'), `${this._meterNumber(lastDiff, 2, true)} ${this._t('meter_unit')} (${this._meterNumber(lastPct, 2, true)}%)`]);
      return rows.map(([label, value]) => `<div><dt>${this._escape(label)}</dt><dd>${this._escape(value)}</dd></div>`).join('');
    }

    _meterResultText(code) {
      const diff = `${this._meterNumber(this._num('meter_last_error'), 2, true)}`;
      const pct = `${this._meterNumber(this._num('meter_last_error_percent'), 2, true)}%`;
      const corr = `${this._meterNumber(this._num('meter_correction'), 2, true)}%`;
      const min = String(METER_MIN_WINDOW_KWH);
      if (code === 'first') return this._t('meter_result_first').replace('{min}', min);
      if (code === 'set') {
        const factor = this._num('meter_correction');
        return Number.isFinite(factor) && Math.abs(factor) >= 0.005 ? this._t('meter_result_set').replace('{corr}', corr) : this._t('meter_result_set_plain');
      }
      if (code === 'updated') return this._t('meter_result_updated').replace('{diff}', diff).replace('{pct}', pct).replace('{corr}', corr);
      if (code !== 'kept') return this._t('meter_result_saved');
      return this._t('meter_result_kept').replace('{window}', this._meterNumber(this._num('meter_last_window'), 1)).replace('{min}', min).replace('{diff}', diff).replace('{pct}', pct);
    }

    _meterServiceReady(key) {
      const target = this._meterService(key);
      return Boolean(target && this._hass?.services?.[target.domain]?.[target.service]);
    }

    // ESPHome names actions after the node (grid-monitor → esphome.grid_monitor_meter_calibrate), while entity IDs
    // may carry an extra prefix such as an area (sensor.zal_grid_monitor_…). Resolve the action that really exists.
    _meterService(key) {
      const plan = this._entityPlan(key);
      if (!plan) return null;
      const split = (id) => {
        const [domain, ...rest] = String(id || '').split('.');
        const service = rest.join('.');
        return domain && service ? { domain, service } : null;
      };
      if (plan.forced) return split(plan.requested);
      const target = split(plan.candidate);
      if (!target) return null;
      const services = this._hass?.services?.[target.domain];
      if (!services || services[target.service]) return target;
      const suffix = String(DEFAULTS[key] || '').split('.').slice(1).join('.').replace(/^grid_monitor_/, '');
      const prefix = target.service.slice(0, -(suffix.length + 1));
      const parts = prefix.split('_');
      for (let index = 1; index < parts.length; index += 1) {
        const service = `${parts.slice(index).join('_')}_${suffix}`;
        if (services[service]) return { domain: target.domain, service };
      }
      if (services[`grid_monitor_${suffix}`]) return { domain: target.domain, service: `grid_monitor_${suffix}` };
      const matches = Object.keys(services).filter((service) => service.endsWith(`_${suffix}`));
      return matches.length === 1 ? { domain: target.domain, service: matches[0] } : target;
    }

    _meterResultStamp() {
      const state = this._state('meter_result');
      return state ? `${state.state}|${state.last_changed || state.last_updated || ''}` : '';
    }

    // The ESP answers with "processing" and then a result code; any new final state after the call is our answer.
    async _waitForMeterResult(previousStamp) {
      for (let attempt = 0; attempt < 60; attempt += 1) {
        const code = this._raw('meter_result');
        if (this._meterResultStamp() !== previousStamp && code && !['processing', 'unknown', 'unavailable'].includes(code)) return code;
        await new Promise((resolve) => window.setTimeout(resolve, 150));
      }
      return null;
    }

    _openMeterDialog() {
      if (this._dialogResolver) this._finishDialog(false);
      const ready = this._meterPackageReady();
      return new Promise((resolve) => {
        this._dialogResolver = resolve;
        this._dialogReturnFocus = this.shadowRoot.activeElement;
        const dialog = document.createElement('div');
        dialog.className = 'app-dialog-backdrop';
        dialog.dataset.dialogRoot = '';
        const ok = this._raw('meter_status') === 'ok';
        const canSet = ok && this._meterServiceReady('meter_set');
        const corrText = `${this._meterNumber(this._num('meter_correction'), 2, true)}%`;
        const modes = canSet
          ? `<fieldset class="meter-mode-choice" data-meter-modes><legend>${this._escape(this._t('meter_mode_label'))}</legend>
              <label class="meter-mode-option"><input type="radio" name="meter-mode" value="correct" checked><span><b>${this._escape(this._t('meter_mode_correct'))}</b><small>${this._escape(this._t('meter_mode_correct_hint'))}</small></span></label>
              <label class="meter-mode-option"><input type="radio" name="meter-mode" value="set"><span><b>${this._escape(this._t('meter_mode_set'))}</b><small>${this._escape(this._t('meter_mode_set_hint').replace('{corr}', corrText))}</small></span></label>
            </fieldset>`
          : ok ? `<p class="meter-dialog-hint">${this._escape(this._t('meter_note_set_missing'))}</p>` : '';
        const body = ready
          ? `<p class="meter-dialog-hint">${this._escape(this._t(ok ? 'meter_dialog_hint' : 'meter_dialog_first_hint'))}</p>${this._effectiveEspStatus() === 'off' ? `<p class="meter-dialog-error" role="alert">${this._escape(this._t('meter_dialog_offline'))}</p>` : ''}
            <dl class="meter-dialog-facts">${this._meterDialogFacts()}</dl>
            <label class="meter-dialog-field"><span>${this._escape(this._t('meter_dialog_input'))}</span><input type="text" inputmode="decimal" autocomplete="off" data-meter-input></label>
            ${modes}
            <p class="meter-dialog-preview" data-meter-preview role="status" aria-live="polite"></p>
            <p class="meter-dialog-error" data-meter-error role="alert" hidden></p>
            <div class="dialog-actions"><button type="button" class="dialog-button secondary" data-dialog-action="cancel">${this._escape(this._t('dialog_cancel'))}</button><button type="button" class="dialog-button primary" data-meter-save>${this._escape(this._t('meter_dialog_save'))}</button></div>
            ${this._raw('meter_status') !== 'not_calibrated' ? `<button type="button" class="meter-dialog-reset" data-meter-reset>${this._escape(this._t('meter_dialog_reset'))}</button>` : ''}`
          : `<p>${this._escape(this._t('meter_note_package'))}</p><div class="dialog-actions"><button type="button" class="dialog-button primary" data-dialog-action="close">${this._escape(this._t('dialog_close'))}</button></div>`;
        dialog.innerHTML = `<section class="app-dialog meter-dialog" role="dialog" aria-modal="true" aria-labelledby="grid-monitor-dialog-title"><div class="dialog-mark" aria-hidden="true">${this._svg('gear')}</div><h2 id="grid-monitor-dialog-title">${this._escape(this._t('meter_dialog_title'))}</h2><div data-meter-dialog-body>${body}</div></section>`;
        dialog.addEventListener('keydown', (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            this._finishDialog(false);
            return;
          }
          if (event.key === 'Enter' && event.target?.matches?.('[data-meter-input]')) {
            event.preventDefault();
            dialog.querySelector('[data-meter-save]')?.click();
            return;
          }
          if (event.key !== 'Tab') return;
          const focusable = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]):not([type="radio"]), input[type="radio"]:checked')];
          if (!focusable.length) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && this.shadowRoot.activeElement === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && this.shadowRoot.activeElement === last) { event.preventDefault(); first.focus(); }
        });
        const input = () => dialog.querySelector('[data-meter-input]');
        dialog.addEventListener('input', (event) => {
          if (!event.target?.matches?.('[data-meter-input]')) return;
          const preview = dialog.querySelector('[data-meter-preview]');
          const error = dialog.querySelector('[data-meter-error]');
          if (error) error.hidden = true;
          const typed = this._parseMeterReading(event.target.value);
          const { value: current } = this._meterValue();
          preview.textContent = typed !== null && ok && Number.isFinite(current)
            ? `${this._t('meter_dialog_diff')}: ${this._meterNumber(typed - current, 2, true)} ${this._t('meter_unit')}`
            : '';
        });
        dialog.addEventListener('click', async (event) => {
          const save = event.target.closest?.('[data-meter-save]');
          const reset = event.target.closest?.('[data-meter-reset]');
          if (reset) {
            this._finishDialog(false);
            const confirmed = await this._showDialog({ title: this._t('meter_reset_title'), message: this._t('meter_reset_message'), confirm: true, confirmLabel: this._t('meter_dialog_reset') });
            if (!confirmed) return;
            const target = this._meterService('meter_reset');
            const stamp = this._meterResultStamp();
            try {
              if (!target) throw new Error('missing');
              await this._hass.callService(target.domain, target.service, {});
            } catch (error) {
              await this._showDialog({ title: this._t('dialog_error_title'), message: `${this._t('meter_error')}: ${error?.message || error}` });
              return;
            }
            const code = await this._waitForMeterResult(stamp);
            if (code !== 'reset') await this._showDialog({ title: this._t('dialog_error_title'), message: this._t('meter_reject_timeout') });
            return;
          }
          if (!save) return;
          const field = input();
          const error = dialog.querySelector('[data-meter-error]');
          const value = this._parseMeterReading(field?.value);
          if (value === null) {
            error.textContent = this._t('meter_invalid');
            error.hidden = false;
            field?.focus();
            return;
          }
          const mode = dialog.querySelector('input[name="meter-mode"]:checked')?.value === 'set' ? 'set' : 'correct';
          const target = this._meterService(mode === 'set' ? 'meter_set' : 'meter_calibrate');
          const stamp = this._meterResultStamp();
          const fail = (message) => {
            error.textContent = message;
            error.hidden = false;
            save.disabled = false;
            save.textContent = this._t('meter_dialog_save');
          };
          save.disabled = true;
          save.textContent = this._t('meter_dialog_saving');
          try {
            if (!target) throw new Error('missing');
            // Sent as text: the firmware parses it as a double, so a ~36000 kWh reading keeps its decimals.
            await this._hass.callService(target.domain, target.service, { reading: String(value) });
          } catch (failure) {
            fail(`${this._t('meter_error')}: ${failure?.message || failure}`);
            return;
          }
          const code = await this._waitForMeterResult(stamp);
          if (!code) { fail(this._t('meter_reject_timeout')); return; }
          if (['invalid', 'lower', 'ratio'].includes(code)) { fail(this._t(`meter_reject_${code}`)); return; }
          const bodyElement = dialog.querySelector('[data-meter-dialog-body]');
          if (bodyElement) {
            bodyElement.innerHTML = `<p class="meter-dialog-result" role="status">${this._escape(this._meterResultText(code))}</p><div class="dialog-actions"><button type="button" class="dialog-button primary" data-dialog-action="close">${this._escape(this._t('meter_dialog_close'))}</button></div>`;
            bodyElement.querySelector('[data-dialog-action]')?.focus();
          }
        });
        this._isolateDialog(dialog);
        this.shadowRoot.append(dialog);
        (input() || dialog.querySelector('button'))?.focus();
      });
    }

    _energyCoinArt() {
      return `
        <svg viewBox="0 0 130 130" class="energy-object coin-object real-vector-art" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="coinGold" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#fff4b8"/>
              <stop offset="25%" stop-color="#ffd24d"/>
              <stop offset="65%" stop-color="#d69615"/>
              <stop offset="90%" stop-color="#946200"/>
              <stop offset="100%" stop-color="#593b00"/>
            </radialGradient>
            <linearGradient id="hrnGold" x1="0" y1="0" x2="0.35" y2="1">
              <stop offset="0%" stop-color="#fff8cc"/>
              <stop offset="35%" stop-color="#ffd54f"/>
              <stop offset="70%" stop-color="#d9981a"/>
              <stop offset="100%" stop-color="#a86f06"/>
            </linearGradient>
            <linearGradient id="coinRim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffe885"/>
              <stop offset="50%" stop-color="#b8800a"/>
              <stop offset="100%" stop-color="#543700"/>
            </linearGradient>
            <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur"/>
              <feMerge>
                <feMergeNode in="blur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <!-- Outer Glow -->
          <circle cx="65" cy="65" r="54" fill="none" stroke="#ffd24d" stroke-width="1" opacity="0.4"/>

          <!-- Drop Shadow -->
          <ellipse cx="65" cy="116" rx="42" ry="7" fill="#030812" opacity="0.6"/>

          <!-- Outer Reeded Coin Rim -->
          <circle cx="65" cy="63" r="50" fill="url(#coinRim)"/>

          <!-- Reeded Notches -->
          <circle cx="65" cy="63" r="48" fill="none" stroke="#7a5000" stroke-width="2.5" stroke-dasharray="2,3"/>

          <!-- Inner Coin Face -->
          <circle cx="65" cy="63" r="44" fill="url(#coinGold)"/>

          <!-- Concentric Ring Detail -->
          <circle cx="65" cy="63" r="38" fill="none" stroke="#ffea8a" stroke-width="1.2" opacity="0.6"/>
          <circle cx="65" cy="63" r="35" fill="none" stroke="#996300" stroke-width="0.8" opacity="0.7"/>

          <!-- 3D Embossed Hryvnia Symbol ₴ (outline of the real glyph) -->
          <g filter="url(#goldGlow)" transform="translate(65, 63)">
            <path d="M19.7 8.5V1.7H-19.7V8.5H-15.1C-16.3 10 -17 11.9 -17 13.8C-17 21.4 -11.1 26 0.1 26C11.8 26 17.3 21.8 17.8 12.3H7.2C7 16.2 4.3 17.6 0.1 17.6C-4.1 17.6 -6.6 15.9 -6.6 13.1C-6.6 11.5 -5.9 9.8 -4.6 8.5ZM0.3 -17.5C4.2 -17.5 6.1 -16 6.1 -13.6C6.1 -11.8 5.4 -10.4 4.1 -9.1H-19.7V-2.1H19.7V-9.1H14.6C15.7 -10.6 16.4 -12.4 16.4 -14.4C16.4 -21.4 10.6 -26 0.2 -26C-10.5 -26 -15.8 -21.2 -16.3 -12.8H-5.8C-5.7 -14.9 -4.5 -17.5 0.3 -17.5Z" fill="#3d2800" transform="translate(1.7 2.3)"/>
            <path d="M19.7 8.5V1.7H-19.7V8.5H-15.1C-16.3 10 -17 11.9 -17 13.8C-17 21.4 -11.1 26 0.1 26C11.8 26 17.3 21.8 17.8 12.3H7.2C7 16.2 4.3 17.6 0.1 17.6C-4.1 17.6 -6.6 15.9 -6.6 13.1C-6.6 11.5 -5.9 9.8 -4.6 8.5ZM0.3 -17.5C4.2 -17.5 6.1 -16 6.1 -13.6C6.1 -11.8 5.4 -10.4 4.1 -9.1H-19.7V-2.1H19.7V-9.1H14.6C15.7 -10.6 16.4 -12.4 16.4 -14.4C16.4 -21.4 10.6 -26 0.2 -26C-10.5 -26 -15.8 -21.2 -16.3 -12.8H-5.8C-5.7 -14.9 -4.5 -17.5 0.3 -17.5Z" fill="#7a5000" stroke="#7a5000" stroke-width="1.4" stroke-linejoin="round" transform="translate(.8 1.1)"/>
            <path d="M19.7 8.5V1.7H-19.7V8.5H-15.1C-16.3 10 -17 11.9 -17 13.8C-17 21.4 -11.1 26 0.1 26C11.8 26 17.3 21.8 17.8 12.3H7.2C7 16.2 4.3 17.6 0.1 17.6C-4.1 17.6 -6.6 15.9 -6.6 13.1C-6.6 11.5 -5.9 9.8 -4.6 8.5ZM0.3 -17.5C4.2 -17.5 6.1 -16 6.1 -13.6C6.1 -11.8 5.4 -10.4 4.1 -9.1H-19.7V-2.1H19.7V-9.1H14.6C15.7 -10.6 16.4 -12.4 16.4 -14.4C16.4 -21.4 10.6 -26 0.2 -26C-10.5 -26 -15.8 -21.2 -16.3 -12.8H-5.8C-5.7 -14.9 -4.5 -17.5 0.3 -17.5Z" fill="url(#hrnGold)" stroke="#fff3b0" stroke-width=".7" stroke-linejoin="round"/>
            <path d="M19.7 8.5V1.7H-19.7V8.5H-15.1C-16.3 10 -17 11.9 -17 13.8C-17 21.4 -11.1 26 0.1 26C11.8 26 17.3 21.8 17.8 12.3H7.2C7 16.2 4.3 17.6 0.1 17.6C-4.1 17.6 -6.6 15.9 -6.6 13.1C-6.6 11.5 -5.9 9.8 -4.6 8.5ZM0.3 -17.5C4.2 -17.5 6.1 -16 6.1 -13.6C6.1 -11.8 5.4 -10.4 4.1 -9.1H-19.7V-2.1H19.7V-9.1H14.6C15.7 -10.6 16.4 -12.4 16.4 -14.4C16.4 -21.4 10.6 -26 0.2 -26C-10.5 -26 -15.8 -21.2 -16.3 -12.8H-5.8C-5.7 -14.9 -4.5 -17.5 0.3 -17.5Z" fill="none" stroke="#fffbe0" stroke-width=".35" opacity=".85" transform="translate(-.5 -.6)"/>
          </g>

          <!-- Electric Energy Spark in Corner -->
          <path d="M96 28 L91 38 L99 37 L93 49" fill="none" stroke="#35ed91" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
    }

    _plugArt() {
      return `
        <svg viewBox="0 0 130 130" class="energy-object plug-object real-vector-art" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="plugBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#2a3f61"/>
              <stop offset="60%" stop-color="#15243d"/>
              <stop offset="100%" stop-color="#0a1324"/>
            </linearGradient>
            <linearGradient id="brassPin" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#fff0aa"/>
              <stop offset="28%" stop-color="#e0a828"/>
              <stop offset="55%" stop-color="#fff1b0"/>
              <stop offset="100%" stop-color="#805505"/>
            </linearGradient>
            <filter id="arcGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur"/>
              <feMerge>
                <feMergeNode in="blur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <!-- Shadow -->
          <ellipse cx="65" cy="118" rx="45" ry="7" fill="#030812" opacity="0.6"/>

          <!-- Heavy Power Cable Tail -->
          <path d="M65,116 C65,105 60,94 65,84" fill="none" stroke="#091424" stroke-width="15" stroke-linecap="round"/>
          <path d="M65,116 C65,105 60,94 65,84" fill="none" stroke="#162947" stroke-width="12" stroke-linecap="round"/>
          <path d="M61,111 C61,103 59,97 62,89" fill="none" stroke="#527099" stroke-opacity=".45" stroke-width="1.5" stroke-linecap="round"/>

          <!-- Strain Relief Collar -->
          <rect x="56" y="80" width="18" height="10" rx="3" fill="#1b2e4d" stroke="#2c4c7c" stroke-width="1.2"/>
          <line x1="56" y1="84" x2="74" y2="84" stroke="#0d182b" stroke-width="1.2"/>
          <line x1="58" y1="82" x2="58" y2="88" stroke="#527099" stroke-opacity=".6" stroke-width=".8"/>
          <line x1="62" y1="82" x2="62" y2="88" stroke="#091424" stroke-width=".8"/>
          <line x1="66" y1="82" x2="66" y2="88" stroke="#527099" stroke-opacity=".6" stroke-width=".8"/>
          <line x1="70" y1="82" x2="70" y2="88" stroke="#091424" stroke-width=".8"/>

          <!-- Main Plug Ergonomic Body -->
          <path d="M40,46 C40,40 50,38 65,38 C80,38 90,40 90,46 L86,80 C86,83 80,85 65,85 C50,85 44,83 44,80 Z" fill="url(#plugBody)" stroke="#385b8c" stroke-width="1.5"/>

          <!-- Ergonomic Grip Grooves -->
          <line x1="48" y1="56" x2="82" y2="56" stroke="#0e1b2e" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="48" y1="56" x2="82" y2="56" stroke="#4872ab" stroke-width="1" stroke-linecap="round"/>
          <line x1="50" y1="65" x2="80" y2="65" stroke="#0e1b2e" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="50" y1="65" x2="80" y2="65" stroke="#4872ab" stroke-width="1" stroke-linecap="round"/>

          <!-- Rounded European plug pins with metallic highlights and recessed tips -->
          <g stroke="#624508" stroke-width=".7">
            <rect x="49" y="15" width="7" height="26" rx="3.5" fill="url(#brassPin)"/>
            <rect x="74" y="15" width="7" height="26" rx="3.5" fill="url(#brassPin)"/>
          </g>
          <path d="M51 19v17M76 19v17" fill="none" stroke="#fff6cf" stroke-opacity=".72" stroke-width="1" stroke-linecap="round"/>
          <ellipse cx="52.5" cy="17" rx="2.4" ry="1.2" fill="#76510a"/>
          <ellipse cx="77.5" cy="17" rx="2.4" ry="1.2" fill="#76510a"/>

          <!-- Side grounding contacts typical of a Schuko-style plug -->
          <path d="M42 57Q37 62 42 68M88 57Q93 62 88 68" fill="none" stroke="#d2dee8" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M42 59Q39 62 42 66M88 59Q91 62 88 66" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".8" stroke-linecap="round"/>
        </svg>
      `;
    }


    _settings() {
      const twoZone = this._raw('two_zone') === 'on';
      const esp = this._effectiveEspStatus();
      const deviceState = esp === 'on' ? this._t('online') : esp === 'off' ? this._t('offline') : esp === 'unavailable' ? this._t('unavailable') : this._t('unknown');
      const deviceClass = esp === 'on' ? 'online' : esp === 'off' ? 'offline' : 'unknown';
      return `<section class="detail-panel settings-panel"><h2>${this._escape(this._t('settings_title'))}</h2>
        <div class="settings-hero">${this._chipArt()}<div class="device-copy"><strong>${this._escape(this._t('device_name'))}</strong><span>${this._escape(this._t('device_description'))}</span></div><div class="device-status ${deviceClass}" data-role="device-status"><i></i><b data-role="device-state">${this._escape(deviceState)}</b></div></div>
        <div class="detail-grid settings-grid">
        ${this._setting('sag_threshold', this._t('sag'))}${this._setting('swell_threshold', this._t('swell'))}${this._setting('nominal_voltage', this._t('nominal'))}${this._setting('tariff_day', this._t('tariff_day'))}${twoZone ? this._setting('tariff_night', this._t('tariff_night')) : ''}
        <div class="detail switch-setting"><span>${this._escape(this._t('two_zone'))}</span><strong data-role="switch-value">${this._escape(twoZone ? this._t('on') : this._t('off'))}</strong><button class="switch-button ${twoZone ? 'on' : ''}" data-switch="two_zone" aria-pressed="${twoZone}">${this._svg('gear')}<span data-role="switch-label">${this._escape(twoZone ? this._t('on') : this._t('off'))}</span></button></div>
      </div>${this._statsStartSetting()}<h2 class="subheading">${this._escape(this._t('diagnostics'))}</h2><div class="detail-grid">
        ${this._detail('wifi_signal', this._t('wifi'), 0)}${this._detail('esp_temperature', this._t('temperature'), 1)}${this._detail('uptime', this._t('uptime'), 0)}${this._detail('ip_address', this._t('ip'), 0)}${this._detail('ssid', this._t('ssid'), 0)}${this._detail('inverter_events', this._t('inverter_events'), 0)}${this._detail('pzem_responses', this._t('pzem_responses'), 0)}${this._detail('pzem_readings', this._t('pzem_readings'), 0)}${this._detail('pzem_min_interval', this._t('pzem_min_interval'), 0)}
      </div><h2 class="subheading">${this._escape(this._t('actions'))}</h2><div class="actions-section" data-role="actions-section"><button type="button" class="actions-toggle" data-actions-toggle aria-expanded="${this._actionsOpen ? 'true' : 'false'}" aria-controls="grid-monitor-actions"><span data-role="actions-toggle-label">${this._escape(this._t(this._actionsOpen ? 'actions_hide' : 'actions_show'))}</span><span class="actions-chevron" aria-hidden="true"></span></button><div class="actions-body" id="grid-monitor-actions" data-role="actions-body" ${this._actionsOpen ? '' : 'hidden'}><p class="history-cleanup-hint">${this._escape(this._t('history_cleanup_hint'))}</p><div class="action-grid">
        ${this._action('reset_energy', this._t('reset_energy'))}${this._action('reset_events', this._t('reset_events'))}${this._action('reset_cost', this._t('reset_cost'))}${this._action('reset_stats', this._t('reset_stats'))}${this._action('restart', this._t('restart'))}${this._historyCleanupActions()}
      </div></div></div>${this._firmwareSection()}</section>`;
    }

    _chipArt() {
      return `
        <svg viewBox="0 0 140 140" class="chip-art real-vector-art" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pcbGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#142c1b"/>
              <stop offset="100%" stop-color="#08140c"/>
            </linearGradient>
            <linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#cfd8dc"/>
              <stop offset="40%" stop-color="#90a4ae"/>
              <stop offset="80%" stop-color="#546e7a"/>
              <stop offset="100%" stop-color="#37474f"/>
            </linearGradient>
            <radialGradient id="ledGlowGreen" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#35ed91" stop-opacity="1"/>
              <stop offset="60%" stop-color="#35ed91" stop-opacity="0.4"/>
              <stop offset="100%" stop-color="#35ed91" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="ledGlowBlue" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#12b5ff" stop-opacity="1"/>
              <stop offset="60%" stop-color="#12b5ff" stop-opacity="0.4"/>
              <stop offset="100%" stop-color="#12b5ff" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <!-- Drop Shadow -->
          <rect x="24" y="24" width="92" height="96" rx="6" fill="#02060e" opacity="0.6"/>

          <!-- Matte Black/Deep Emerald PCB Substrate -->
          <rect x="20" y="16" width="100" height="108" rx="6" fill="#0d1b2a" stroke="#1f3b5c" stroke-width="1.5"/>

          <!-- Gold Plated Castellated Edge Pads (Left & Right) -->
          <g fill="#ffd24d">
            <!-- Left Side Pins -->
            <rect x="18" y="28" width="5" height="4" rx="1"/>
            <rect x="18" y="36" width="5" height="4" rx="1"/>
            <rect x="18" y="44" width="5" height="4" rx="1"/>
            <rect x="18" y="52" width="5" height="4" rx="1"/>
            <rect x="18" y="60" width="5" height="4" rx="1"/>
            <rect x="18" y="68" width="5" height="4" rx="1"/>
            <rect x="18" y="76" width="5" height="4" rx="1"/>
            <rect x="18" y="84" width="5" height="4" rx="1"/>
            <rect x="18" y="92" width="5" height="4" rx="1"/>
            <rect x="18" y="100" width="5" height="4" rx="1"/>

            <!-- Right Side Pins -->
            <rect x="117" y="28" width="5" height="4" rx="1"/>
            <rect x="117" y="36" width="5" height="4" rx="1"/>
            <rect x="117" y="44" width="5" height="4" rx="1"/>
            <rect x="117" y="52" width="5" height="4" rx="1"/>
            <rect x="117" y="60" width="5" height="4" rx="1"/>
            <rect x="117" y="68" width="5" height="4" rx="1"/>
            <rect x="117" y="76" width="5" height="4" rx="1"/>
            <rect x="117" y="84" width="5" height="4" rx="1"/>
            <rect x="117" y="92" width="5" height="4" rx="1"/>
            <rect x="117" y="100" width="5" height="4" rx="1"/>
          </g>

          <!-- 2.4 GHz Inverted-F PCB Meander Antenna -->
          <rect x="30" y="20" width="80" height="16" fill="#08101a" rx="2"/>
          <path d="M36 28 H60 V24 H70 V28 H84 V24 H94 V28 H104" fill="none" stroke="#e6b800" stroke-width="2.5" stroke-linecap="round"/>

          <!-- RF Shielding Metal Can (ESP-WROOM) -->
          <rect x="28" y="42" width="84" height="66" rx="4" fill="url(#shieldGrad)" stroke="#b0bec5" stroke-width="1.2"/>

          <!-- Laser Engraved SoC Markings -->
          <text x="70" y="58" font-family="monospace" font-size="8" font-weight="bold" fill="#263238" text-anchor="middle">ESPRESSIF</text>
          <text x="70" y="70" font-family="monospace" font-size="9" font-weight="bold" fill="#1a2327" text-anchor="middle">ESP32-C3</text>
          <text x="70" y="82" font-family="monospace" font-size="6.5" fill="#37474f" text-anchor="middle">RISC-V 160MHz</text>
          <text x="70" y="94" font-family="monospace" font-size="5.5" fill="#455a64" text-anchor="middle">FCC ID: 2AC7Z-ESPC3</text>

          <!-- Crystal Oscillator & SMT Capacitors -->
          <rect x="34" y="112" width="10" height="6" fill="#cfd8dc" stroke="#78909c" stroke-width="0.8" rx="1"/>
          <rect x="50" y="113" width="5" height="4" fill="#b08d57" rx="0.5"/>
          <rect x="58" y="113" width="5" height="4" fill="#b08d57" rx="0.5"/>

          <!-- Power & TX/RX Micro-LEDs -->
          <circle cx="96" cy="114" r="5" fill="url(#ledGlowGreen)"/>
          <circle cx="96" cy="114" r="1.8" fill="#35ed91"/>

          <circle cx="106" cy="114" r="5" fill="url(#ledGlowBlue)"/>
          <circle cx="106" cy="114" r="1.8" fill="#12b5ff"/>
        </svg>


      `;
    }

    _action(key, label) {
      return `<button class="action-button" data-action="${key}" ${!this._state(key) ? 'disabled' : ''}><span>${this._svg(key === 'restart' ? 'gear' : 'energy')}</span>${this._escape(label)}</button>`;
    }

    _tabs(position) {
      const tab = (id, key, icon) => `<button class="tab ${this._activeTab === id ? 'active' : ''}" data-tab="${id}" aria-selected="${this._activeTab === id}"><span class="tab-icon">${this._svg(icon)}</span>${this._escape(this._t(key))}</button>`;
      return `<nav class="tabs card tabs-${position}" aria-label="${this._escape(this._t('home'))}">${tab('home', 'home', 'home')}${tab('params', 'params_tab', 'params')}${tab('energy', 'energy_tab', 'energy')}${tab('settings', 'settings_tab', 'settings')}</nav>`;
    }

    _render() {
      if (!this._config || !this._hass) return;
      if (this._chartZoomDrag || this._chartPan || this._chartZoomAnimation) {
        this._chartFullRenderPending = true;
        return;
      }
      this._chartFullRenderPending = false;
      if (this._dialogResolver) {
        this._renderPending = true;
        return;
      }
      const status = this._displayStatus();
      const online = status.esp === 'on';
      const readyClass = this._hasRendered ? ' render-ready' : '';
      const homeClass = this._activeTab === 'home' ? ' home-active' : '';
      const activeContent = this._activeTab === 'home' ? this._home() : this._activeTab === 'params' ? this._params() : this._activeTab === 'energy' ? this._energy() : this._settings();
      this.shadowRoot.innerHTML = `<style>${GridMonitorCard.CSS}</style><main class="shell ${status.stateClass}${readyClass}${homeClass}${this._ecoClass()}">
        ${this._activeTab === 'home' ? '' : this._headerHtml()}
        ${this._activeTab === 'home' ? this._tabs('top') : ''}
        <div class="page-layout">
          <div class="view">${activeContent}</div>
        </div>
        <footer class="footer"><span>ESPHome · Grid Monitor</span><span data-value-key="ssid" data-value-digits="0">${this._escape(this._formatted('ssid', 0))}</span></footer>
      </main>${this._supportCardHtml()}<button class="back-to-top" type="button" popover="manual" data-scroll-top aria-label="${this._escape(this._t('scroll_to_top'))}" title="${this._escape(this._t('scroll_to_top'))}">${this._svg('arrow_up')}</button>`;
      this._hasRendered = true;
      this._renderedLanguage = this._lang();
      this._updateScrollTopVisibility();
      this._updateSupportCardVisibility();
      this._updateChartZoomConfirmButton();
      this._initEnergyMeter();
      this._queueChartMeasure();
    }

    _activeContent() {
      return this._activeTab === 'home' ? this._home() : this._activeTab === 'params' ? this._params() : this._activeTab === 'energy' ? this._energy() : this._settings();
    }

    _selectEnergyBar(index, restoreFocus = false) {
      const metricKey = this._energyChartMetric || 'energy_total';
      const bars = this._energyHistoryBars(this._energyHistory[metricKey] || [], this._energyHistoryBounds(), this._energyHistoryRange);
      const bar = bars[index];
      if (!bar || bar.unavailable) return;
      this._energySelectedBar = { metricKey, start: bar.start };
      this._refreshEnergyCharts();
      if (restoreFocus) this.shadowRoot.querySelector(`[data-energy-bar="${index}"]`)?.focus?.();
    }

    _handleCardKeydown(event) {
      const handle = event.target?.closest?.('[data-chart-zoom-handle]');
      if (handle && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        const bounds = this._chartZoomSelectionBounds();
        if (!bounds) return;
        const state = this._chartZoomWindow || { start: bounds.start, end: bounds.end, dirty: false };
        const step = event.shiftKey ? 60e3 : 1000;
        if (handle.dataset.chartZoomHandle === 'start') {
          if (event.key === 'Home') state.start = bounds.start;
          else if (event.key === 'End') state.start = state.end - 1000;
          else state.start = Math.max(bounds.start, Math.min(state.end - 1000, state.start + (event.key === 'ArrowRight' ? step : -step)));
        } else {
          if (event.key === 'Home') state.end = state.start + 1000;
          else if (event.key === 'End') state.end = bounds.end;
          else state.end = Math.min(bounds.end, Math.max(state.start + 1000, state.end + (event.key === 'ArrowRight' ? step : -step)));
        }
        const isExtreme = (state.start <= bounds.start + 999 && state.end >= bounds.end - 999);
        if (isExtreme) {
          state.dirty = false;
          this._chartRangeSummaryApplied = false;
          this._chartRangeSummaryRange = null;
        } else {
          state.dirty = true;
        }
        this._chartZoomWindow = state;
        this._chartZoomConfirmHandle = state.dirty ? handle.dataset.chartZoomHandle : null;
        this._updateChartZoomSelection();
        this._updateChartZoomConfirmButton();
        this._updateChartRangeSummary();
        event.preventDefault?.();
        return;
      }
      if (event.key === 'Escape') {
        const supportCard = this.shadowRoot?.querySelector?.('[data-support-card]');
        if (supportCard && (!supportCard.hidden || (typeof supportCard.matches === 'function' && supportCard.matches(':popover-open')))) {
          this._supportCardOpen = false;
          this._updateSupportCardVisibility();
          event.preventDefault?.();
          return;
        }
      }
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target?.closest?.('[data-energy-bar]');
      if (!target) return;
      event.preventDefault?.();
      this._selectEnergyBar(Number(target.dataset.energyBar), true);
    }

    _handleCardClick(event) {
      this._handleChartDatePointerDown(event);
      if (this.shadowRoot?.querySelector?.('[data-chart-calendar]')) {
        const calendarNav = event.target?.closest?.('[data-chart-calendar-nav]');
        if (calendarNav) { this._navigateChartDateCalendar(Number(calendarNav.dataset.chartCalendarNav), calendarNav.dataset.chartScope || 'params'); return; }
        const calendarDay = event.target?.closest?.('[data-chart-calendar-day]');
        if (calendarDay && !calendarDay.disabled) { this._selectChartCalendarDate(calendarDay.dataset.chartCalendarDay, calendarDay.dataset.chartScope || 'params'); return; }
      }
      const dialogAction = event.target?.closest?.('[data-dialog-action]');
      if (dialogAction) {
        this._finishDialog(dialogAction.dataset.dialogAction === 'confirm' || dialogAction.dataset.dialogAction === 'close');
        return;
      }
      const infoButton = event.target?.closest?.('[data-metric-info]');
      if (infoButton) {
        const info = METRIC_INFO[infoButton.dataset.metricInfo];
        if (info) this._showDialog({ title: this._t(info.label), message: this._t(info.description), info: true });
        return;
      }
      const target = event.target?.closest?.('[data-scroll-top], [data-support-open], [data-support-dismiss], [data-support-donate], [data-actions-toggle], [data-firmware-toggle], [data-firmware-select], [data-firmware-copy], [data-firmware-reload], [data-tab], [data-period], [data-energy-period], [data-energy-metric], [data-meter-gear], [data-energy-bar], [data-metric], [data-action], [data-number-save], [data-switch], [data-chart-live], [data-chart-zoom], [data-chart-zoom-apply], [data-chart-range-reset], [data-chart-date-toggle], [data-chart-date-apply], [data-stats-start-apply], [data-stats-start-clear], [data-stats-helper-create], [data-history-delete]');
      if (!target) return;
      if (target.dataset.scrollTop !== undefined) { this._scrollPageToTop(); return; }
      if (target.dataset.supportOpen !== undefined) {
        this._supportCardOpen = true;
        this._updateSupportCardVisibility();
        return;
      }
      if (target.dataset.supportDismiss !== undefined || target.dataset.supportDonate !== undefined) {
        this._supportCardOpen = false;
        this._updateSupportCardVisibility();
        return;
      }
      if (target.dataset.energyBar !== undefined) { this._selectEnergyBar(Number(target.dataset.energyBar)); return; }
      if (target.dataset.chartDateToggle !== undefined) {
        const panel = this.shadowRoot.getElementById(target.getAttribute('aria-controls'));
        let isOpen = false;
        try { isOpen = panel?.matches(':popover-open'); } catch (_error) { isOpen = !panel?.hidden; }
        if (isOpen) this._closeChartDateRangePopover(panel);
        else {
          this._closeChartDateRangePopover();
          this._openChartDateCalendar(target.dataset.chartScope || 'params');
        }
        return;
      }
      if (target.dataset.actionsToggle !== undefined) { this._toggleActions(); return; }
      if (target.dataset.firmwareToggle !== undefined) { this._toggleFirmware(); return; }
      if (target.dataset.firmwareSelect !== undefined) { this._selectFirmware(); return; }
      if (target.dataset.firmwareCopy !== undefined) { this._copyFirmware(); return; }
      if (target.dataset.firmwareReload !== undefined) { this._loadFirmware(); return; }
      if (target.dataset.firmwareDownload !== undefined) { this._downloadFirmware(); return; }
      if (target.dataset.tab) {
        if (target.dataset.tab === this._activeTab) return;
        if (this._activeTab === 'settings') this._setActionsOpen(false);
        const wasHome = this._activeTab === 'home';
        if (this._activeTab === 'params' && target.dataset.tab !== 'params') this._clearChartScrub();
        this._activeTab = target.dataset.tab;
        if (wasHome !== (this._activeTab === 'home')) {
          this._render();
          this._ensureHistory();
          this._ensureEnergyHistory();
          return;
        }
        this.shadowRoot.querySelector('.shell')?.classList.toggle('home-active', this._activeTab === 'home');
        this.shadowRoot.querySelectorAll('[data-tab]').forEach((button) => {
          const active = button.dataset.tab === this._activeTab;
          button.classList.toggle('active', active);
          button.setAttribute('aria-selected', String(active));
        });
        const view = this.shadowRoot.querySelector('.view');
        if (view) view.innerHTML = this._activeContent();
        this._initEnergyMeter();
        this._queueChartMeasure();
        this._updateScrollTopVisibility();
        this._updateSupportCardVisibility();
        this._ensureHistory();
        this._ensureEnergyHistory();
        return;
      }
      if (target.dataset.chartLive !== undefined) {
        this._resetChartZoomSelection();
        const wasCustom = this._historyRange === 'custom';
        if (wasCustom) {
          this._historyRange = this._historyReturnRange || 'hour';
          this._historyCustomRange = null;
          this._historyKey = '';
          this._history = [];
          this._voltageHistoryKey = '';
          this._voltageHistory = [];
          this._powerHistoryKey = '';
          this._powerHistory = [];
          this.shadowRoot.querySelectorAll('[data-period]').forEach((button) => {
            const active = button.dataset.period === this._historyRange;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
          });
          this._updateChartDateRangeControls();
        }
        this._clearChartScrub();
        if (wasCustom) this._reloadChartHistory();
        else this._updateChartCurrent();
        return;
      }
      if (target.hasAttribute?.('data-chart-zoom-apply')) { this._applyChartZoomSelection(); return; }
      if (target.dataset.chartRangeReset !== undefined) { this._resetChartZoomSelectionAndSetDay(); return; }
      if (target.dataset.chartZoom) { this._zoomChart(target.dataset.chartZoom); return; }
      if (target.dataset.chartDateApply !== undefined) { this._applyChartDateRange(target.dataset.chartScope || 'params'); return; }
      if (target.dataset.statsStartApply !== undefined) { this._applyStatsStartInput(); return; }
      if (target.dataset.statsStartClear !== undefined) { this._setStatsStart(null); return; }
      if (target.dataset.statsHelperCreate !== undefined) { this._createStatsStartHelper(); return; }
      if (target.dataset.historyDelete !== undefined) { this._deletePanelHistory(target.dataset.historyDelete); return; }
      if (target.dataset.metric) {
        if (this._chartMetric === target.dataset.metric) return;
        // Keep the zoomed interval, the handle selection and the range summary when switching between power and voltage.
        this._clearChartScrub();
        this._historyRequest += 1;
        this._historyLoading = false;
        this._chartMetric = target.dataset.metric;
        this._historyKey = '';
        this._history = [];
        this.shadowRoot.querySelectorAll('[data-metric]').forEach((button) => {
          const active = button.dataset.metric === this._chartMetric;
          button.classList.toggle('active', active);
          button.setAttribute('aria-pressed', String(active));
        });
        this._refreshChart();
        this._ensureHistory();
        return;
      }
      if (target.dataset.meterGear !== undefined) {
        this._openMeterDialog();
        return;
      }
      if (target.dataset.energyMetric) {
        if (this._energyChartMetric === target.dataset.energyMetric) return;
        this._energyChartMetric = target.dataset.energyMetric;
        this._energySelectedBar = null;
        this._refreshEnergyCharts();
        return;
      }
      if (target.dataset.energyPeriod) {
        if (this._energyHistoryRange === target.dataset.energyPeriod) return;
        this._energyHistoryRange = target.dataset.energyPeriod;
        this._energyCustomRange = null;
        this._clearEnergyHistory();
        this.shadowRoot.querySelectorAll('[data-energy-period]').forEach((button) => {
          const active = button.dataset.energyPeriod === this._energyHistoryRange;
          button.classList.toggle('active', active);
          button.setAttribute('aria-pressed', String(active));
        });
        this._updateChartDateRangeControls('energy');
        this._closeChartDateRangePopover();
        this._refreshEnergyCharts();
        this._ensureEnergyHistory();
        return;
      }
      if (target.dataset.period) {
        if (this._historyRange === target.dataset.period && !this._historyCustomRange) return;
        this._setHistoryPeriod(target.dataset.period);
        return;
      }
      if (target.dataset.action) this._call(target.dataset.action);
      else if (target.dataset.numberSave) this._saveNumber(target.dataset.numberSave);
      else if (target.dataset.switch) this._toggleSwitch(target.dataset.switch);
    }

    _updateValueBindings(changed) {
      for (const key of changed) {
        this.shadowRoot.querySelectorAll(`[data-value-key="${key}"]`).forEach((element) => {
          const digits = Number(element.dataset.valueDigits ?? 1);
          element.textContent = this._formatted(key, digits);
        });
        this.shadowRoot.querySelectorAll(`[data-unit-key="${key}"]`).forEach((element) => {
          element.textContent = this._unit(key);
        });
      }
    }

    _updateChanged(changed) {
      if (changed.has('stats_start')) {
        if (this._hasStatsStartHelper()) this._statsHelperCreated = false;
        let start = this._readStatsStart();
        if (start === null && this._statsNeedsPersist && Number.isFinite(this._statsStart)) {
          this._migrateStatsStart(false);
          start = this._statsStart;
        }
        if (start !== this._statsStart) this._setStatsStart(start, false);
        this._updateStatsControls();
      }
      this._updateValueBindings(changed);
      if (changed.has('esp_status') || changed.has('esp_connectivity')) this._refreshConnectivityUI();
      if (changed.has('voltage') || changed.has('power') || changed.has('current')) this._updateHeaderTime();
      if (changed.has('mains') || changed.has('inverter') || changed.has('source_status') || changed.has('voltage_status') || changed.has('esp_status') || changed.has('voltage_alarm')) {
        this._updateStatusClasses();
        }
      if (Number.isFinite(this._statsStart) && this._statsExtremes && Date.now() >= this._statsStart) {
        let extremesChanged = false;
        for (const metric of STATS_METRIC_KEYS) {
          if (changed.has(metric)) {
            const raw = this._raw(metric);
            const val = raw !== null && raw !== 'unknown' && raw !== 'unavailable' ? Number(raw) : NaN;
            if (Number.isFinite(val)) {
              const { plausible: [lowest, highest], positiveMin } = STATS_METRICS[metric];
              if (val >= lowest && val <= highest) {
                const ext = this._statsExtremes[metric] = this._statsExtremes[metric] || { min: null, max: null };
                if (ext.max === null || val > ext.max) { ext.max = val; extremesChanged = true; }
                if ((!positiveMin || val > 0) && (ext.min === null || val < ext.min)) { ext.min = val; extremesChanged = true; }
              }
            }
          }
        }
        if (extremesChanged) {
          this._applyStatsExtremes();
        }
      }
      if (this._activeTab === 'home') this._updateHome(changed);
      if (this._activeTab === 'params') {
        if (this._chartZoomDrag || this._chartPan) this._chartRefreshPending = true;
        else {
          this._updateRange();
          if (changed.has(this._chartMetric || 'power')) this._refreshChart();
        }
      }
      if (changed.has('two_zone') && (this._activeTab === 'energy' || this._activeTab === 'settings')) {
        const view = this.shadowRoot.querySelector('.view');
        if (view) view.innerHTML = this._activeContent();
        this._initEnergyMeter();
        this._queueChartMeasure();
        if (this._activeTab === 'energy') this._ensureEnergyHistory();
        return;
      }
      if (this._activeTab === 'energy') this._updateEnergy(changed);
      if (this._activeTab === 'settings') this._updateSettings(changed);
    }

    _updateConnectionStatus() {
      const esp = this._effectiveEspStatus();
      const connection = this.shadowRoot.querySelector('.connection');
      const label = connection?.querySelector('strong');
      if (!connection || !label) return;
      const online = esp === 'on';
      connection.className = `connection ${online ? 'online' : esp === 'off' ? 'offline' : 'unknown'}`;
      label.textContent = online ? this._t('online') : esp === 'off' ? this._t('offline') : this._t('unknown');
    }

    _updateHeaderTime() {
      const element = this.shadowRoot.querySelector('[data-role="updated-time"]');
      if (element) element.textContent = `${this._t('updated')}: ${this._updatedTime()}`;
    }

    _updateStatusClasses() {
      const status = this._displayStatus();
      const shell = this.shadowRoot.querySelector('.shell');
      const voltage = this.shadowRoot.querySelector('[data-role="voltage-card"]');
      const indicator = this.shadowRoot.querySelector('[data-role="state-indicator"]');
      const banner = this.shadowRoot.querySelector('[data-role="home-banner"]');
      if (shell) shell.className = `shell ${status.stateClass}${this._hasRendered ? ' render-ready' : ''}${this._activeTab === 'home' ? ' home-active' : ''}${this._ecoClass()}`;
      if (voltage) voltage.className = `card voltage ${status.stateClass}`;
      if (indicator) indicator.className = `state-indicator ${status.stateClass}`;
      const indicatorLabel = indicator?.querySelector('[data-role="state-label"]');
      if (indicatorLabel) indicatorLabel.textContent = status.status;
      if (banner) banner.className = `card banner ${status.stateClass}`;
      const light = this._houseLighting(status);
      this.shadowRoot.querySelectorAll('[data-role="house-scene"]').forEach((scene) => {
        scene.classList.toggle('interior-off', light.interiorOff);
        scene.classList.toggle('exterior-off', light.exteriorOff);
      });
      const bannerLabel = banner?.querySelector('[data-role="home-banner-label"]');
      if (bannerLabel) bannerLabel.textContent = status.banner;
      this._syncOutageTicker();
    }

    _updateGauge() {
      const voltage = this._num('voltage');
      const progress = gaugeProgress(voltage);
      const number = voltage === null ? this._formatted('voltage') : voltage.toLocaleString(this._locale(), { maximumFractionDigits: 1 });
      const unit = voltage === null ? '' : this._unit('voltage') || (this._lang() === 'uk' ? 'В' : 'V');
      const numberNode = this.shadowRoot.querySelector('[data-role="voltage-number"]');
      const unitNode = this.shadowRoot.querySelector('[data-role="voltage-unit"]');
      if (numberNode) numberNode.textContent = number;
      if (unitNode) unitNode.textContent = unit;
      this.shadowRoot.querySelectorAll('[data-role="gauge-progress"], [data-role="gauge-progress-glow"]').forEach((arc) => {
        arc.setAttribute('stroke-dasharray', `${progress} 100`);
        arc.setAttribute('visibility', voltage === null ? 'hidden' : 'visible');
      });
      this.shadowRoot.querySelector('[data-role="voltage-text"]')?.classList.toggle('empty', voltage === null);
      this.shadowRoot.querySelectorAll('[data-gauge-tick]').forEach((tick) => {
        tick.classList.toggle('active', voltage !== null && Number(tick.dataset.gaugeTick) / 24 * 100 <= progress);
      });
      const dot = this.shadowRoot.querySelector('[data-role="gauge-dot"]');
      if (dot) {
        if (voltage === null) dot.setAttribute('visibility', 'hidden');
        else {
          const [markerX, markerY] = gaugeMarker(progress);
          dot.setAttribute('cx', markerX.toFixed(1));
          dot.setAttribute('cy', markerY.toFixed(1));
          dot.setAttribute('visibility', 'visible');
        }
      }
    }

    _updateMetric(key) {
      const metric = this.shadowRoot.querySelector(`[data-metric-key="${key}"]`);
      if (!metric) return;
      const digits = Number(metric.dataset.metricDigits ?? 1);
      const value = this._num(key);
      const number = metric.querySelector('[data-role="metric-number"]');
      const unitNode = metric.querySelector('[data-role="metric-unit"]');
      metric.classList.toggle('empty', value === null);
      if (number) number.textContent = value === null ? this._formatted(key, digits) : value.toLocaleString(this._locale(), { maximumFractionDigits: digits });
      if (unitNode) {
        const unit = this._unit(key);
        unitNode.textContent = unit;
        unitNode.style.display = unit ? '' : 'none';
      }
    }

    _updateChartCurrent() {
      const chart = this.shadowRoot.querySelector('.chart');
      if (!chart) return;
      if (this._scrubTime !== null && this._restoreChartScrub()) return;
      const metricKey = this._chartMetric || 'power';
      const metric = CHART_METRICS[metricKey];
      const current = this._num(metricKey);
      const minimum = Number(chart.dataset.chartMin) || 0;
      const maximum = Math.max(minimum + 1, Number(chart.dataset.chartMax) || 250);
      const y0 = Number(chart.dataset.chartY0) || 26; const y1 = Number(chart.dataset.chartY1) || 170;
      const x1 = Number(chart.dataset.chartX1) || 980;
      const cross = chart.querySelector('[data-role="chart-cross"]');
      if (cross) cross.setAttribute('visibility', 'hidden');
      if (current === null || current < metric.plausible[0] || current > metric.plausible[1]) {
        this._setChartMarker(chart, x1, y1, '');
        return;
      }
      const value = Math.max(minimum, Math.min(maximum, current));
      const y = y1 - ((value - minimum) / (maximum - minimum)) * (y1 - y0);
      this._setChartMarker(chart, x1, y, `${current.toLocaleString(this._locale(), { maximumFractionDigits: metric.digits })} ${metric.unit(this._lang(), this._currencyCode())}`);
    }

    _updateEnergyTwoZone() {
      const active = this._raw('two_zone') === 'on';
      const label = this._t(active ? 'on' : 'off');
      const value = this.shadowRoot.querySelector('[data-role="energy-two-zone-value"]');
      const led = this.shadowRoot.querySelector('[data-role="energy-two-zone-led"]');
      if (value) { value.textContent = label; value.classList.toggle('good', active); }
      if (led) led.classList.toggle('active', active);
    }

    _updateSettings(changed) {
      const settingKeys = ['sag_threshold', 'swell_threshold', 'nominal_voltage', 'tariff_day', 'tariff_night'];
      for (const key of settingKeys) {
        if (!changed.has(key)) continue;
        const state = this._state(key);
        const input = this.shadowRoot.querySelector(`[data-number-input="${key}"]`);
        const save = this.shadowRoot.querySelector(`[data-number-save="${key}"]`);
        if (input) {
          if (this.shadowRoot.activeElement !== input) {
            const value = this._num(key);
            input.value = value === null ? '' : value;
          }
          const attributes = state?.attributes || {};
          input.dataset.min = Number.isFinite(Number(attributes.min)) ? Number(attributes.min) : '';
          input.dataset.max = Number.isFinite(Number(attributes.max)) ? Number(attributes.max) : '';
          input.dataset.step = Number.isFinite(Number(attributes.step)) && Number(attributes.step) > 0 ? Number(attributes.step) : 'any';
          input.disabled = !state;
        }
        if (save) save.disabled = !state;
      }
      if (changed.has('esp_status') || changed.has('esp_connectivity')) this._updateDeviceStatus();
      if (changed.has('two_zone')) this._updateSwitch();
      for (const key of ['reset_energy', 'reset_events', 'reset_cost', 'reset_stats', 'restart']) {
        if (!changed.has(key)) continue;
        const button = this.shadowRoot.querySelector(`[data-action="${key}"]`);
        if (button) button.disabled = !this._state(key);
      }
    }

    _updateDeviceStatus() {
      const esp = this._effectiveEspStatus();
      const status = this.shadowRoot.querySelector('[data-role="device-status"]');
      const label = this.shadowRoot.querySelector('[data-role="device-state"]');
      if (!status || !label) return;
      status.className = `device-status ${esp === 'on' ? 'online' : esp === 'off' ? 'offline' : 'unknown'}`;
      label.textContent = esp === 'on' ? this._t('online') : esp === 'off' ? this._t('offline') : esp === 'unavailable' ? this._t('unavailable') : this._t('unknown');
    }

    _updateSwitch() {
      const active = this._raw('two_zone') === 'on';
      const label = this._t(active ? 'on' : 'off');
      const button = this.shadowRoot.querySelector('[data-switch="two_zone"]');
      const value = this.shadowRoot.querySelector('[data-role="switch-value"]');
      const text = button?.querySelector('[data-role="switch-label"]');
      if (value) value.textContent = label;
      if (button) { button.classList.toggle('on', active); button.setAttribute('aria-pressed', String(active)); }
      if (text) text.textContent = label;
    }

    _updateHome(changed) {
      if (changed.has('voltage')) this._updateGauge();
      for (const key of ['power', 'current', 'frequency', 'power_factor']) {
        if (changed.has(key)) this._updateMetric(key);
      }
      if (changed.has('power')) this._updateChartCurrent();
    }

    _updateEnergy(changed) {
      if (changed.has('two_zone')) this._updateEnergyTwoZone();
      if (changed.has('energy_total') || changed.has('cost_total') || changed.has('energy_today') || changed.has('cost_today')) {
        this._updateValueBindings(new Set(['energy_today', 'cost_today']));
      }
      const meterKeys = ['power', 'voltage', 'current', 'mains', 'esp_status', 'esp_connectivity', 'energy_total', 'meter_reading', 'meter_status', 'meter_correction', 'meter_calibrated_at'];
      if (meterKeys.some((key) => changed.has(key))) this._updateMeter(true);
      const tileKeys = ['voltage', 'current', 'power'].filter((key) => changed.has(key));
      if (tileKeys.length) this._updateValueBindings(new Set(tileKeys));
    }

    _showDialog({ title, message, confirm = false, info = false, confirmLabel = '' }) {
      if (this._dialogResolver) this._finishDialog(false);
      return new Promise((resolve) => {
        this._dialogResolver = resolve;
        this._dialogReturnFocus = this.shadowRoot.activeElement;
        const dialog = document.createElement('div');
        dialog.className = 'app-dialog-backdrop';
        dialog.dataset.dialogRoot = '';
        const cancelButton = confirm
          ? `<button type="button" class="dialog-button secondary" data-dialog-action="cancel">${this._escape(this._t('dialog_cancel'))}</button>`
          : '';
        const primaryAction = confirm ? 'confirm' : 'close';
        const primaryLabel = confirm ? (confirmLabel || this._t('dialog_confirm')) : this._t('dialog_close');
        dialog.innerHTML = `<section class="app-dialog" role="dialog" aria-modal="true" aria-labelledby="grid-monitor-dialog-title" aria-describedby="grid-monitor-dialog-message">
          <div class="dialog-mark" aria-hidden="true">${confirm ? this._svg('gear') : info ? 'i' : '!'}</div>
          <h2 id="grid-monitor-dialog-title">${this._escape(title)}</h2>
          <p id="grid-monitor-dialog-message">${this._escape(message)}</p>
          <div class="dialog-actions">${cancelButton}<button type="button" class="dialog-button primary" data-dialog-action="${primaryAction}">${this._escape(primaryLabel)}</button></div>
        </section>`;
        dialog.addEventListener('keydown', (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            this._finishDialog(false);
            return;
          }
          if (event.key === 'Tab') {
            const buttons = [...dialog.querySelectorAll('button:not([disabled])')];
            if (!buttons.length) return;
            const first = buttons[0];
            const last = buttons[buttons.length - 1];
            if (event.shiftKey && this.shadowRoot.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && this.shadowRoot.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }
        });
        this._isolateDialog(dialog);
        this.shadowRoot.append(dialog);
        const focusTarget = dialog.querySelector('[data-dialog-action="confirm"], [data-dialog-action="close"]');
        if (focusTarget) focusTarget.focus();
      });
    }

    // Keep gestures inside an open dialog: the page and the card underneath must not scroll or pan.
    _isolateDialog(dialog) {
      const scroller = (target) => {
        const panel = dialog.querySelector('.app-dialog');
        return panel && target instanceof Node && panel.contains(target) ? panel : null;
      };
      const canScroll = (panel, delta) => {
        if (!panel || panel.scrollHeight <= panel.clientHeight + 1) return false;
        if (delta < 0) return panel.scrollTop > 0;
        if (delta > 0) return panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1;
        return false;
      };
      let touchY = null;
      dialog.addEventListener('wheel', (event) => {
        if (!canScroll(scroller(event.target), event.deltaY)) event.preventDefault();
        event.stopPropagation();
      }, { passive: false });
      dialog.addEventListener('touchstart', (event) => {
        touchY = event.touches?.[0]?.clientY ?? null;
        event.stopPropagation();
      }, { passive: true });
      dialog.addEventListener('touchmove', (event) => {
        const y = event.touches?.[0]?.clientY;
        const delta = touchY === null || y === undefined ? 0 : touchY - y;
        if (y !== undefined) touchY = y;
        if (event.touches?.length > 1 || !canScroll(scroller(event.target), delta)) event.preventDefault();
        event.stopPropagation();
      }, { passive: false });
      ['pointerdown', 'pointermove'].forEach((type) => dialog.addEventListener(type, (event) => event.stopPropagation()));
    }

    _finishDialog(result) {
      const dialog = this.shadowRoot.querySelector('[data-dialog-root]');
      if (dialog) dialog.remove();
      const resolve = this._dialogResolver;
      const returnFocus = this._dialogReturnFocus;
      this._dialogResolver = null;
      this._dialogReturnFocus = null;
      if (resolve) resolve(Boolean(result));
      if (this._renderPending) {
        this._renderPending = false;
        this._render();
      } else if (returnFocus?.isConnected) {
        returnFocus.focus();
      }
    }

    async _saveNumber(key) {
      const entity = this._entity(key);
      const input = this.shadowRoot.querySelector(`[data-number-input="${key}"]`);
      if (!input) return;
      const rawVal = String(input.value || '').replace(',', '.').trim();
      const value = Number(rawVal);
      const state = this._state(key);
      if (!state || !Number.isFinite(value)) {
        await this._showDialog({ title: this._t('dialog_error_title'), message: this._t('invalid_number') });
        return;
      }
      const min = Number(state.attributes?.min);
      const max = Number(state.attributes?.max);
      if ((Number.isFinite(min) && value < min) || (Number.isFinite(max) && value > max)) {
        await this._showDialog({ title: this._t('dialog_error_title'), message: this._t('invalid_number') });
        return;
      }
      await this._hass.callService('number', 'set_value', { entity_id: entity, value });
      const btn = this.shadowRoot.querySelector(`[data-number-save="${key}"]`);
      if (btn) {
        const origText = btn.textContent;
        btn.textContent = '✓ ' + this._t('save');
        btn.style.borderColor = '#35ed91';
        btn.style.color = '#35ed91';
        setTimeout(() => {
          btn.textContent = origText;
          btn.style.borderColor = '';
          btn.style.color = '';
        }, 1600);
      }
    }

    async _toggleSwitch(key) {
      const entity = this._entity(key);
      if (!this._state(key)) return;
      await this._hass.callService('switch', 'toggle', { entity_id: entity });
    }

    async _call(key) {
      const entity = this._entity(key);
      const state = this._state(key);
      if (!state || !this._hass) return;
      const confirmed = await this._showDialog({
        title: this._t('dialog_confirm_title'),
        message: `${this._t('confirm')}\n${state.attributes?.friendly_name || entity}`,
        confirm: true,
      });
      if (!confirmed) return;
      await this._hass.callService('button', 'press', { entity_id: entity });
    }

    static get CSS() {
      return `
        :host{display:block;container-type:inline-size;
        .real-vector-art { display: block; overflow: visible; }
        .tower-beacon { animation: beaconFlash 1.6s ease-in-out infinite; }
        @keyframes beaconFlash { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; filter: drop-shadow(0 0 7px #ff0033); } }
--bg:#07111f;--panel:#101e30;--panel2:#14243a;--line:#29415d;--muted:#9fb4d1;--text:#f3f7ff;--blue:#12aaff;--cyan:#13d5f4;--green:#35ed91;--purple:#b56aff;--amber:#ffb51b;--red:#ff526d;color:var(--text);font-family:var(--primary-font-family,Inter,Roboto,Arial,sans-serif)}
        *{box-sizing:border-box}.shell{width:100%;padding:clamp(12px,2vw,24px);background:radial-gradient(ellipse at 50% 0%,#142b48 0,#081321 55%,#050b14 100%);border:1px solid #173656;border-radius:28px;box-shadow:0 18px 55px #0008,inset 0 1px 0 #ffffff0b;overflow:hidden}
        .card{background:linear-gradient(145deg,rgba(20,36,57,.97),rgba(8,19,33,.98));border:1px solid #2a4564;border-radius:22px;box-shadow:0 10px 28px #0005,inset 0 1px 0 #ffffff0b}
        .icon{width:1em;height:1em;display:block;fill:currentColor}.header{display:flex;align-items:center;gap:18px;padding:4px 2px 18px}.logo{width:88px;height:88px;flex:none;border:1px solid #087ed0;border-radius:24px;background:linear-gradient(145deg,#073e7b,#07172d);display:grid;place-items:center;box-shadow:0 0 25px #008fff40;color:#39baff}.logo .icon{width:55px;height:55px;filter:drop-shadow(0 0 9px #00aaff)}
        .brand{min-width:0}.brand h1{font-size:clamp(23px,3.2cqw,39px);margin:0 0 3px;letter-spacing:-1px;line-height:1.1}.brand p{margin:0;color:#a9bedc;font-size:clamp(14px,1.8cqw,20px)}.headright{margin-left:auto;display:flex;align-items:center;gap:20px;color:#9eb5d5}.connection{text-align:right;white-space:nowrap}.connection strong{color:var(--green);font-size:18px}.connection.offline strong{color:var(--red)}.connection.unknown strong{color:var(--muted)}.connection small{display:block;color:#9eb5d5;margin-top:4px}.dot{display:inline-block;width:12px;height:12px;background:var(--green);border-radius:50%;margin-right:9px;box-shadow:0 0 15px var(--green)}.connection.offline .dot{background:var(--red);box-shadow:0 0 15px var(--red)}.connection.unknown .dot{background:#8194a9;box-shadow:none}
        .tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));padding:6px;gap:5px;margin-bottom:18px;background:linear-gradient(100deg,#15263b,#1b2c44)}.tabs-side{display:none}.tab{border:0;background:transparent;color:#a9bedc;padding:13px 8px;border-radius:17px;font:inherit;font-size:clamp(13px,1.5cqw,18px);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:11px;transition:background .18s,color .18s}.tab .tab-icon{font-size:24px;color:inherit}.tab .icon{width:25px;height:25px}.tab.active{background:linear-gradient(110deg,#078be9,#0875d5);color:white;box-shadow:0 5px 20px #008dff40}.tab:focus-visible,.period-button:focus-visible,.action-button:focus-visible,.save-button:focus-visible,.switch-button:focus-visible{outline:2px solid #8ce1ff;outline-offset:2px}
        .main-grid{display:grid;grid-template-columns:1.03fr 1fr;gap:14px}.voltage{min-height:385px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;position:relative;overflow:hidden}.voltage.alarm{border-color:#ff526d99}.voltage.inverter{border-color:#ffb51b99}.voltage.pzem-offline{border-color:#ffb51b99}.voltage-gauge{width:min(100%,490px);height:auto;overflow:visible}.voltage-value{font-size:70px;font-weight:800;letter-spacing:-2px;fill:#f7fbff}.voltage-unit{font-size:43px;letter-spacing:0}.voltage-label{font-size:25px;fill:#b3c8e4}.state-indicator{display:flex;align-items:center;gap:11px;color:var(--green);font-size:24px;font-weight:800;margin-top:-3px}.state-indicator.inverter{color:var(--amber)}.state-indicator.pzem-offline{color:var(--amber)}.state-indicator.alarm,.state-indicator.offline{color:var(--red)}.state-indicator.unknown{color:var(--muted)}.check-mark{width:32px;height:32px;border-radius:50%;background:var(--green);color:#052116;display:grid;place-items:center;box-shadow:0 0 18px #35ed9166}.check-mark .icon{width:23px;height:23px}.state-indicator.inverter .check-mark{background:var(--amber);color:#392400}.state-indicator.pzem-offline .check-mark{background:var(--amber);color:#392400}.state-indicator.alarm .check-mark,.state-indicator.offline .check-mark{background:var(--red);color:#390711}.state-indicator.unknown .check-mark{background:#53677e;color:#d6e5f6}
        .metrics{display:grid;grid-template-columns:1fr 1fr;gap:14px}.metric{min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;text-align:center}.metric-icon{font-size:48px;line-height:1.15;color:var(--blue);text-shadow:0 0 15px #009dff66}.metric-icon .icon{width:52px;height:52px}.metric.current .metric-icon{color:var(--cyan)}.metric.frequency .metric-icon{color:#08d6e7}.metric.pf .metric-icon{color:var(--purple)}.metric-value{font-size:clamp(30px,4cqw,53px);font-weight:800;letter-spacing:-1.5px;margin:4px 0;overflow-wrap:anywhere}.metric-value .unit{font-size:.62em;letter-spacing:0;white-space:nowrap}.metric-label{color:#b2c6e1;font-size:19px}
        .chart-card{margin-top:14px;padding:17px 20px 12px}.chart-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:8px}.chart-head h2{font-size:24px;margin:0;display:flex;align-items:center;gap:12px}.chart-icon{color:var(--blue);font-size:28px}.chart-icon .icon{width:30px;height:30px}.periods{margin-left:auto;display:flex;background:#1a2b42;border-radius:15px;padding:4px;gap:3px}.period-button{border:0;background:transparent;color:#b4c7e0;padding:8px 15px;border-radius:12px;font:inherit;font-size:15px;cursor:pointer}.period-button.active{background:#078de9;color:white;box-shadow:0 3px 12px #008fff55}.chart{width:100%;height:auto;display:block;overflow:visible}.chart-grid{fill:none;stroke:#29415c;stroke-width:1}.chart-grid text{fill:#b7c9df;stroke:none;font-size:14px}.chart-glow{fill:none;stroke:#0aaaff;stroke-width:8;opacity:.55}.chart-line{fill:none;stroke:#16b5ff;stroke-width:3.5;stroke-linejoin:round;stroke-linecap:round}.chart-dot{fill:#18baff;filter:drop-shadow(0 0 7px #18baff)}.chart-tag{fill:#0d2035;stroke:#08aaff}.chart-tag-text{fill:#fff!important;font-size:15px!important;font-weight:bold}.chart-empty{height:205px;display:grid;place-items:center;color:#91a8c3;font-size:14px;text-align:center;padding:20px}.chart-gesture-active{touch-action:none;contain:layout paint}.chart-gesture-active .chart-data{will-change:transform}.chart-gesture-active .chart-glow,.chart-gesture-active .chart-dot,.chart-gesture-active .chart-tag{filter:none!important}.chart-gesture-active .chart-glow{visibility:hidden}.chart-gesture-active .chart-dot,.chart-gesture-active .chart-tag{animation:none!important}.chart-gesture-active *{transition:none!important}
        .info{padding:17px 12px;min-height:128px;display:flex;align-items:center;justify-content:center;gap:12px;min-width:0}.info .symbol{font-size:38px;flex:none;color:var(--green);filter:drop-shadow(0 0 10px #35ed9166)}.info .symbol .icon{width:42px;height:42px}.info .symbol.blue{color:#91b8e9}.info .symbol.amber{color:var(--amber)}.info .small{color:#b6c9e2;font-size:16px}.info strong{display:block;font-size:20px;margin-top:5px;overflow-wrap:anywhere}.info .good{color:var(--green)}.info .cost-line{margin-top:3px}
        .banner{margin-top:14px;padding:18px 24px;min-height:88px;display:flex;align-items:center;gap:18px;border:1px solid #39d77e;background:linear-gradient(90deg,#0c302a,#0c2631 68%,#102b42);box-shadow:0 0 24px #28d87920}.banner.inverter{border-color:#ffb51b;background:linear-gradient(90deg,#382711,#18283a 80%);box-shadow:0 0 24px #ffb51b20}.banner.pzem-offline{border-color:#ffb51b;background:linear-gradient(90deg,#382711,#18283a 80%);box-shadow:0 0 24px #ffb51b20}.banner.alarm,.banner.offline{border-color:#ff526d;background:linear-gradient(90deg,#3a1420,#18283a 80%);box-shadow:0 0 24px #ff526d20}.banner.unknown{border-color:#53677e;background:linear-gradient(90deg,#1a2939,#101e30)}.banner-check{width:48px;height:48px;border-radius:50%;background:var(--green);color:#052116;display:grid;place-items:center;flex:none;box-shadow:0 0 18px #35ed9166}.banner-check .icon{width:36px;height:36px}.banner.inverter .banner-check{background:var(--amber);color:#392400}.banner.pzem-offline .banner-check{background:var(--amber);color:#392400}.banner.alarm .banner-check,.banner.offline .banner-check{background:var(--red);color:#390711}.banner.unknown .banner-check{background:#53677e;color:#d6e5f6}.banner strong{color:#4df29a;font-size:clamp(17px,2cqw,24px)}.banner.inverter strong{color:#ffd078}.banner.pzem-offline strong{color:#ffd078}.banner.alarm strong,.banner.offline strong{color:#ff8a9a}.banner.unknown strong{color:#b4c7df}.house-art{margin-left:auto;width:130px;max-width:22%;flex:none;filter:drop-shadow(0 0 11px #1b8fff)}.house-art svg{display:block;width:100%;height:auto}
        .detail-panel{padding:22px;margin-top:2px}.detail-panel h2{margin:0 0 18px;font-size:25px}.detail-panel h2.subheading{margin:24px 0 14px;font-size:19px}.detail-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.detail{padding:16px;border-radius:16px;background:#13243a;border:1px solid #2b4562;min-width:0}.detail>span,.detail label>span{display:block;color:#9fb5d1;font-size:14px;margin-bottom:7px}.detail b{font-size:22px;overflow-wrap:anywhere}.setting{display:flex;align-items:end;gap:10px}.setting label{flex:1;min-width:0}.setting-input{display:flex;align-items:center;gap:8px}.setting-input input{width:100%;min-width:0;background:#091727;border:1px solid #37526f;border-radius:9px;color:var(--text);padding:10px;font:inherit;font-size:18px}.setting-input small{color:#9fb5d1;white-space:nowrap}.save-button,.switch-button,.action-button{border:1px solid #278ed0;background:#092645;color:#d7efff;border-radius:10px;padding:9px 12px;font:inherit;cursor:pointer}.save-button:hover,.switch-button:hover,.action-button:hover{background:#0c3962}.save-button:disabled,.switch-button:disabled,.action-button:disabled{opacity:.45;cursor:not-allowed}.switch-setting{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}.switch-setting>span{color:#9fb5d1;font-size:14px}.switch-setting>strong{font-size:16px}.switch-button{grid-column:1/-1;display:flex;align-items:center;gap:8px;justify-content:center}.switch-button .icon{width:20px;height:20px}.switch-button.on{border-color:#35ed91;color:#35ed91}.action-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.action-button{min-height:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;text-align:center;font-size:13px;border-color:#2b8ed0}.action-button span{font-size:22px;color:#45bdff}.action-button .icon{width:25px;height:25px}.footer{display:flex;justify-content:space-between;gap:10px;margin:14px 2px 0;color:#6885a2;font-size:11px}.footer span:last-child{max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .chart-head .periods+.periods{margin-left:0}.chart-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:4px 0 10px}.chart-stats>div{background:#13243a;border:1px solid #2b4562;border-radius:14px;padding:9px 12px;min-width:0}.chart-stats span{display:block;color:#9fb5d1;font-size:13px}.chart-stats b{display:block;font-size:19px;margin-top:3px;overflow-wrap:anywhere}.chart-stats small{display:block;margin-top:3px;color:#86a1c1;font-size:12px;line-height:1.25}
        .voltage-brand{display:flex;align-items:flex-start;gap:10px;align-self:flex-start;width:100%;min-width:0;max-width:100%;margin-bottom:0;flex-wrap:wrap}.voltage-brand .logo{flex:none}.voltage-brand .brand{flex:1 1 auto}.voltage-brand .brand h1{margin:0 0 2px;line-height:1.15;font-size:clamp(20px,2.6cqw,32px)}.voltage-brand .brand p{font-size:clamp(13px,1.5cqw,16px);line-height:1.2}.voltage-brand .home-status{flex:none;align-self:flex-start;gap:8px;margin-left:auto;max-width:100%}.voltage-brand .home-status .connection small{margin-top:2px}.voltage .voltage-gauge{margin:0}.main-right{display:flex;flex-direction:column;gap:10px;min-width:0}.main-right>.metrics{flex:1}
        @container (min-width:960px){.shell.home-active>.tabs-top{display:none}.shell:not(.home-active)>.tabs-top{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:45%;min-width:360px;max-width:560px;margin:0 0 14px auto;padding:8px;gap:6px}.shell:not(.home-active)>.tabs-top .tab{padding:15px 8px}.shell:not(.home-active)>.page-layout{display:block;margin-top:-40px}.shell:not(.home-active)>.page-layout>.tabs-side{display:none}.home-view .main-grid{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);grid-template-rows:auto;align-items:stretch}.home-view .main-grid>.voltage{grid-column:1;grid-row:1}.home-view .main-grid>.main-right{grid-column:2;grid-row:1}.home-view .main-right>.tabs-side{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:0;align-self:stretch;width:100%}}
        @container (max-width:959px){.home-view .main-grid{grid-template-columns:minmax(0,1fr);align-items:start}.home-view .main-right{display:contents}.home-view .main-right>.tabs-side{display:none}.home-view .main-grid>.voltage{grid-column:1;grid-row:1}.home-view .main-right>.metrics{grid-column:1;grid-row:2}.shell:not(.home-active)>.tabs-top{display:grid}.shell:not(.home-active)>.page-layout{display:block;margin-top:-40px}.shell:not(.home-active)>.page-layout>.tabs-side{display:none}}
        @container (max-width:760px){.shell{padding:12px}.header{gap:11px;padding:5px 2px 14px}.logo{width:58px;height:58px;border-radius:17px}.logo .icon{width:38px;height:38px}.headright{gap:8px}.connection strong{font-size:14px}.connection small{font-size:10px}.tabs{margin-bottom:12px}.tab{gap:5px;padding:12px 3px;font-size:12px}.tab .tab-icon{font-size:19px}.tab .icon{width:20px;height:20px}.main-grid{grid-template-columns:1fr;gap:10px}.voltage{min-height:300px}.voltage-gauge{width:min(100%,420px)}.metrics{gap:10px}.metric{min-height:135px}.metric-icon .icon{width:38px;height:38px}.metric-label{font-size:15px}.chart-card{padding:13px 11px}.chart-head h2{font-size:19px}.periods{width:100%;margin:0}.period-button{flex:1;padding:8px 4px;font-size:13px}.info{min-height:100px;padding:12px 8px}.info .symbol .icon{width:30px;height:30px}.info .small{font-size:13px}.info strong{font-size:16px}.banner{padding:14px;min-height:70px}.banner-check{width:38px;height:38px}.banner-check .icon{width:28px;height:28px}.house-art{width:80px}.detail-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.detail-panel{padding:16px}.detail-panel h2{font-size:22px}.action-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @container (max-width:420px){.connection small{max-width:105px}.tab{font-size:11px}.tab .tab-icon{display:none}.metric{min-height:122px;padding:12px 8px}.metric-value{font-size:clamp(25px,8cqw,34px)}.info{gap:8px}.info .symbol .icon{width:26px;height:26px}.info .small{font-size:12px}.info strong{font-size:14px}.detail-grid{grid-template-columns:1fr}.setting{align-items:stretch}}
        /* Premium instrument finish: layered glass, metal highlights and soft depth. */
        :host{color-scheme:dark}.shell{position:relative;isolation:isolate;background:radial-gradient(ellipse at 12% 8%,#008bff25,transparent 32%),radial-gradient(ellipse at 88% 24%,#20e1b31a,transparent 30%),radial-gradient(ellipse at 50% 100%,#4351be20,transparent 42%),linear-gradient(145deg,#050b16,#091629 48%,#050b16);border-color:#70aee233;box-shadow:0 24px 60px #0009,inset 0 1px 0 #ffffff18,inset 0 -1px 0 #0008}
        .shell:before{content:"";position:absolute;inset:0;pointer-events:none;z-index:0;background:linear-gradient(122deg,#ffffff08,transparent 24%,transparent 77%,#16a6ff0b)}.shell>*{position:relative;z-index:1}
        .card{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(145deg,#192d48f5,#091526fa 68%,#0a1c30f7);border:1px solid #70aee23d;box-shadow:0 16px 34px #0007,inset 0 1px 0 #ffffff20,inset 0 -1px 0 #0006;backdrop-filter:blur(14px);transition:border-color .24s,box-shadow .24s,transform .24s}
        .card:before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;border-radius:inherit;background:linear-gradient(128deg,#ffffff12,transparent 23%,transparent 72%,#1da9ff0c)}.card:after{content:"";position:absolute;left:9%;right:9%;top:0;height:1px;z-index:0;pointer-events:none;background:linear-gradient(90deg,transparent,#c5ecff55,transparent)}.card>*{position:relative;z-index:1}
        .logo{position:relative;overflow:hidden;background:radial-gradient(circle at 34% 20%,#2580d0,#0a2c59 50%,#061428 82%);border-color:#3aaef2a8;box-shadow:0 0 0 4px #009bff12,0 14px 32px #007fff4a,inset 0 2px 13px #ffffff35,inset 0 -8px 18px #0007}.logo:after{content:"";position:absolute;inset:-65% 28% 28% -30%;transform:rotate(35deg);background:linear-gradient(90deg,transparent,#ffffff22,transparent);pointer-events:none}.logo .icon{filter:drop-shadow(0 0 10px #23baff) drop-shadow(0 4px 3px #0008)}
        .tabs{border:1px solid #79b7e34d;border-radius:23px;background:linear-gradient(180deg,#1a304beF,#091627f5);box-shadow:inset 0 1px 0 #ffffff20,0 12px 28px #0006}.tab.active{background:linear-gradient(120deg,#12b9ff,#087be9 52%,#1559c9);box-shadow:0 7px 22px #0090ff60,inset 0 1px 0 #ffffff65,inset 0 -2px 5px #003e9c80}
        .voltage{isolation:isolate;background:radial-gradient(ellipse at 50% 42%,#0093ff30,transparent 48%),linear-gradient(145deg,#173553,#071323 72%);border-color:#72b8ea4f;box-shadow:0 18px 38px #0007,inset 0 2px 0 #ffffff22,inset 0 -12px 28px #0007}.voltage:before{background:linear-gradient(125deg,#ffffff14,transparent 30%,transparent 72%,#26aeff12)}.voltage:after{content:"";position:absolute;inset:9px;z-index:0;pointer-events:none;border:1px solid #9fdfff13;border-radius:17px;box-shadow:inset 0 0 34px #0091ff18}.voltage-gauge{position:relative;z-index:1;filter:drop-shadow(0 14px 18px #0006);overflow:visible}.dial-tick{fill:none;stroke:#a9c4d8;stroke-opacity:.62;stroke-width:1.7;filter:drop-shadow(0 1px 0 #000a)}.dial-tick.active{stroke:#b5f7ff;stroke-opacity:.96;filter:drop-shadow(0 0 4px #19bdff)}.gauge-dot{stroke:#d6f4ff;stroke-width:2.5;filter:drop-shadow(0 3px 5px #000a) drop-shadow(0 0 8px #08c5ff)}.voltage-value{filter:drop-shadow(0 3px 8px #0009)}.state-indicator{position:relative;z-index:1;text-shadow:0 0 16px currentColor}.state-indicator .check-mark{box-shadow:0 0 0 5px #3fffa411,0 0 24px #3fffa070,inset 0 2px 4px #ffffff66}
        .metric{background:linear-gradient(145deg,#1c3452,#091628);border-color:#70aee247;box-shadow:inset 0 1px 0 #ffffff20,0 14px 28px #0006,inset 0 -8px 17px #0005}.metric:before{content:"";position:absolute;right:-62px;top:-76px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,#00aeff40,transparent 70%);pointer-events:none}.metric-icon{filter:drop-shadow(0 5px 9px #00a6ff65)}.metric-value{text-shadow:0 3px 14px #0007}.info{background:linear-gradient(145deg,#1a314d,#081425);border-color:#69a4d944;box-shadow:inset 0 1px 0 #ffffff1d,0 12px 27px #0006,inset 0 -7px 16px #0005}.info .symbol{filter:drop-shadow(0 5px 8px #0006) drop-shadow(0 0 10px currentColor)}
        .chart-card{background:linear-gradient(145deg,#142b45f7,#071221fa);box-shadow:0 18px 36px #0007,inset 0 1px 0 #ffffff20,inset 0 -9px 20px #0005}.chart-line{filter:drop-shadow(0 0 3px #05baff)}.chart-tag{filter:drop-shadow(0 5px 8px #0008)}
        .banner{position:relative;overflow:visible;background:linear-gradient(105deg,#07362bf7,#082830f7 55%,#082038f7);border-color:#43f5a0b3;box-shadow:0 0 0 1px #43f5a01a,0 0 30px #29dc8621,inset 0 1px 0 #ffffff2e,inset 0 -8px 20px #0005}.banner strong{text-shadow:0 2px 12px #24ff9d45}.banner .banner-check{box-shadow:0 0 0 6px #3fffa414,0 0 24px #3fffa078,inset 0 2px 4px #ffffff5c}.banner.inverter{background:linear-gradient(105deg,#403014f7,#222a32f7 58%,#10233af7)}.banner.pzem-offline{background:linear-gradient(105deg,#403014f7,#222a32f7 58%,#10233af7)}.banner.alarm,.banner.offline{background:linear-gradient(105deg,#401b27f7,#202336f7 62%,#171c2af7)}
        .house-art{position:relative;z-index:2;width:min(34%,250px);max-width:250px;opacity:1}.house-scene{position:relative;width:100%;aspect-ratio:1498/1014;isolation:isolate;pointer-events:none}.house-base{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:contain;transition:filter 1.2s ease;filter:drop-shadow(0 8px 12px #0008)}.house-fx{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}.house-street-off,.house-room-off,.house-glass-off{opacity:0;transition:opacity 1s ease}.house-scene.exterior-off .house-base{filter:brightness(.8) saturate(.82) drop-shadow(0 8px 12px #0008)}.house-scene.exterior-off .house-street-off,.house-scene.interior-off .house-room-off,.house-scene.interior-off .house-glass-off{opacity:1}.house-smoke{fill:none;stroke:#d9efff;stroke-width:8;stroke-linecap:round;opacity:0;filter:url(#hsBlur);stroke-dasharray:16 19;transform-box:fill-box;transform-origin:50% 100%;animation:houseSmoke 5.5s linear infinite}.house-smoke.two{stroke-width:6;animation-duration:7s;animation-delay:-2.4s}.house-scene.interior-off .house-smoke{display:none}@keyframes houseSmoke{0%{stroke-dashoffset:0;opacity:0;transform:translate(0,12px) scale(.8)}15%{opacity:.34}70%{opacity:.2}100%{stroke-dashoffset:-100;opacity:0;transform:translate(14px,-60px) scale(1.3)}}.house-canopy{transform-box:fill-box;transform-origin:center;animation:houseSway 4.2s ease-in-out infinite}.house-canopy.right{animation-duration:5.1s;animation-delay:-1.7s}@keyframes houseSway{0%,100%{transform:rotate(-1.5deg) translateX(-1px)}50%{transform:rotate(2.2deg) translateX(4px)}}@media(prefers-reduced-motion:reduce){.house-smoke,.house-canopy{animation:none!important}.house-base,.house-street-off,.house-room-off,.house-glass-off{transition:none}}
        .energy-hero{display:grid;grid-template-columns:1.08fr .92fr;gap:15px;margin:0 0 15px}.energy-visual{position:relative;isolation:isolate;min-height:170px;overflow:hidden;padding:20px;border-radius:19px;border:1px solid #70aee24f;box-shadow:inset 0 1px 0 #ffffff2c,0 16px 32px #0006,inset 0 -10px 20px #0004;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}.energy-visual:before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 82% 24%,#ffbd4a42,transparent 34%),linear-gradient(125deg,#193e68,#10213d 58%,#201d45)}.energy-load:before{background:radial-gradient(circle at 82% 24%,#19cdff40,transparent 35%),linear-gradient(125deg,#123f61,#10213d 60%,#122d50)}.energy-visual .eyebrow{color:#b4cbe6;font-size:12px;letter-spacing:.1em;text-transform:uppercase}.energy-visual .hero-number{position:relative;z-index:1;max-width:75%;margin:7px 0 3px;font-size:clamp(25px,4cqw,43px);line-height:1.12;font-weight:850;letter-spacing:-1px;text-shadow:0 4px 18px #0008;overflow-wrap:anywhere}.energy-visual small{position:relative;z-index:1;max-width:76%;color:#c1d4ea;font-size:13px}.energy-object{position:absolute;right:16px;bottom:10px;width:95px;height:95px;max-width:32%;max-height:80%;pointer-events:none;filter:drop-shadow(0 8px 14px #0008);opacity:.92;transition:transform .2s ease}.coin-object{transform:rotate(-3deg)}.plug-object{transform:rotate(4deg)}
        .settings-hero{display:flex;align-items:center;gap:15px;padding:14px 18px;margin:0 0 15px;border-radius:18px;background:linear-gradient(110deg,#163c5ff2,#17224bf2);border:1px solid #70aee24a;box-shadow:inset 0 1px 0 #ffffff27,0 14px 28px #0005}.chip-art{width:68px;height:68px;flex:none;filter:drop-shadow(0 6px 12px #0008) drop-shadow(0 0 10px #078fff35)}.device-copy{min-width:0}.device-copy strong{display:block;font-size:17px}.device-copy span{display:block;margin-top:4px;color:#a9bfdc;font-size:12px}.device-status{margin-left:auto;display:flex;align-items:center;gap:8px;white-space:nowrap;color:var(--muted);font-size:13px}.device-status i{width:10px;height:10px;border-radius:50%;background:#8597aa;box-shadow:0 0 8px #8597aa66}.device-status.online{color:var(--green)}.device-status.online i{background:var(--green);box-shadow:0 0 12px #35ed91a8}.device-status.offline{color:var(--red)}.device-status.offline i{background:var(--red);box-shadow:0 0 12px #ff526d88}.detail:hover,.visual-card:hover,.control:hover{border-color:#59bbef70;box-shadow:0 16px 32px #0007,0 0 24px #0099ff13}.tariff-state{position:relative}.tariff-led{position:absolute;right:14px;bottom:14px;width:8px;height:8px;border-radius:50%;background:#7e8ea2}.tariff-led.active{background:var(--green);box-shadow:0 0 12px #35ed91b0}
        .metric:hover,.info:hover,.action-button:hover,.save-button:hover,.switch-button:hover{transform:translateY(-3px);border-color:#54bdff80;box-shadow:0 18px 34px #0008,0 0 24px #0099ff1b}.tab,.period-button,.action-button,.save-button,.switch-button{transition:background .22s,color .22s,border-color .22s,box-shadow .22s,transform .22s}
        @media(prefers-reduced-motion:no-preference){.shell:not(.render-ready){animation:deviceBoot .7s cubic-bezier(.2,.8,.2,1) both}.logo .icon{animation:logoFloat 4.2s ease-in-out infinite}.gauge-dot{animation:gaugePulse 2.8s ease-in-out infinite}.chart-dot{animation:chartPulse 2.4s ease-in-out infinite}.voltage:after{animation:screenGlow 7s ease-in-out infinite alternate}@keyframes deviceBoot{from{opacity:0;transform:translateY(8px) scale(.995)}to{opacity:1;transform:translateY(0) scale(1)}}@keyframes logoFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}@keyframes gaugePulse{0%,100%{filter:drop-shadow(0 0 5px #08c5ff)}50%{filter:drop-shadow(0 0 12px #08c5ff)}}@keyframes chartPulse{0%,100%{opacity:.8}50%{opacity:1}}@keyframes screenGlow{from{box-shadow:inset 0 0 24px #0091ff10}to{box-shadow:inset 0 0 40px #0091ff24}}}
        @media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
        @container (max-width:760px){.energy-hero{grid-template-columns:1fr}.energy-visual{min-height:145px}.energy-object{width:76px;height:76px;right:10px;bottom:8px}.settings-hero{gap:11px;padding:12px}.chip-art{width:56px;height:56px}.device-copy strong{font-size:15px}.device-status{font-size:12px}}
        @container (max-width:420px){.energy-visual{min-height:130px;padding:15px}.energy-visual .hero-number{font-size:clamp(24px,7cqw,31px);max-width:80%}.energy-visual small{font-size:11px;max-width:80%}.energy-object{width:58px;height:58px;right:8px;bottom:6px;opacity:.8}.settings-hero{flex-wrap:wrap}.chip-art{width:46px;height:46px}.device-status{margin-left:6px}.banner strong{max-width:68%}}
        .app-dialog-backdrop{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));overflow:hidden;overscroll-behavior:contain;touch-action:none;background:rgba(2,8,18,.78);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px)}
        .app-dialog{width:min(100%,430px);min-width:0;max-height:calc(100dvh - 24px);overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:24px;border:1px solid #55bfff75;border-radius:22px;background:radial-gradient(ellipse at 50% 0%,#17436a,#0b1728 68%);color:#f3f7ff;box-shadow:0 24px 70px #000c,inset 0 1px 0 #ffffff20;text-align:center}
        .dialog-mark{width:48px;height:48px;margin:0 auto 14px;display:grid;place-items:center;border-radius:15px;border:1px solid #32b7ff6e;background:linear-gradient(145deg,#0d5893,#0b2949);color:#77d6ff;font-size:28px;font-weight:800;box-shadow:0 0 24px #078fff33}.dialog-mark .icon{width:25px;height:25px}
        .back-to-top{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:10000;width:54px;height:54px;display:grid;place-items:center;border:1px solid #75d5ff9c;border-radius:50%;background:linear-gradient(145deg,#0da8f4,#0759b7);color:#fff;box-shadow:0 8px 24px #0009,0 0 20px #079fff55;cursor:pointer;transition:transform .18s,box-shadow .18s}.back-to-top:hover{transform:translateY(-3px);box-shadow:0 11px 28px #000a,0 0 24px #079fff88}.back-to-top .icon{width:27px;height:27px}.back-to-top[hidden]{display:none}
        .back-to-top{inset:auto max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) auto;margin:0}.back-to-top:not(:popover-open){display:none}
        .back-to-top:popover-open{display:grid}
        .support-trigger{position:fixed;inset:auto auto max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));margin:0;z-index:9998;width:76px;height:70px;padding:0;border:0;background:none;box-shadow:none;overflow:visible;cursor:pointer;display:grid;place-items:center;-webkit-tap-highlight-color:transparent;transition:transform .18s}.support-trigger .support-cup{width:72px;height:65px;overflow:visible;filter:drop-shadow(0 5px 8px #000a) drop-shadow(0 0 12px #3fb4ff33)}.support-trigger .steam{animation:support-steam 2.6s ease-in-out infinite}.support-trigger:hover,.support-trigger:focus-visible{transform:translateY(-3px) rotate(-6deg)}.support-trigger:focus-visible{outline:2px solid #8ce1ff;outline-offset:2px;border-radius:14px}.support-trigger:not(:popover-open){display:none}.support-trigger[hidden]{display:none!important}@keyframes support-steam{0%,100%{opacity:.45;transform:translateY(2px)}50%{opacity:1;transform:translateY(-3px)}}@media(prefers-reduced-motion:reduce){.support-trigger .steam{animation:none}}
        .support-card{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));z-index:9999;width:min(340px,calc(100vw - 32px));padding:16px;border:1px solid #32b7ff4d;border-radius:18px;background:radial-gradient(ellipse at 50% 0%,#153c60,#0a1728 75%);color:#f3f7ff;box-shadow:0 16px 40px rgba(0,0,0,.65),0 0 20px rgba(10,140,255,.15),inset 0 1px 0 rgba(255,255,255,.15);font-family:inherit;box-sizing:border-box;animation:support-fade-in .25s ease-out}
        .support-card{inset:auto auto max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));margin:0}
        .support-card:not(:popover-open){display:none}
        .support-card:popover-open{display:block}
        .support-card[hidden]{display:none!important}
        @keyframes support-fade-in{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        .support-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
        .support-badge{display:inline-flex;align-items:center;padding:3px 9px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;border-radius:999px;background:rgba(10,140,255,.16);color:#72c5ff;border:1px solid rgba(114,197,255,.35)}
        .support-close{border:0;background:transparent;color:#8fb2dc;font-size:20px;line-height:1;padding:4px 8px;margin:-4px -6px 0 0;cursor:pointer;border-radius:8px;transition:color .15s,background .15s}
        .support-close:hover{color:#fff;background:rgba(255,255,255,.08)}
        .support-title{margin:0 0 6px;font-size:16px;font-weight:800;color:#eaf5ff;line-height:1.3}
        .support-text{margin:0 0 14px;font-size:13px;line-height:1.5;color:#b7cde6}
        .support-actions{display:flex;gap:8px;align-items:center;justify-content:flex-end}
        .support-btn{min-height:34px;padding:6px 13px;border-radius:10px;font-size:13px;font-weight:700;font-family:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;transition:transform .15s,background .15s,box-shadow .15s,border-color .15s}
        .support-btn:hover{transform:translateY(-1px)}
        .support-btn-secondary{background:#112338;color:#9bc0e7;border:1px solid #23456b}
        .support-btn-secondary:hover{background:#183350;color:#d6e8fa;border-color:#356294}
        .support-btn-primary{background:linear-gradient(135deg,#0a8cff,#005ecb);color:#fff;border:1px solid #75d5ff;box-shadow:0 4px 14px rgba(10,140,255,.4)}
        .support-btn-primary:hover{box-shadow:0 6px 18px rgba(10,140,255,.6)}
        @media(max-width:440px){.support-card{max-width:calc(100vw - 86px)}.support-btn{font-size:12px;padding:5px 10px}}
        .app-dialog h2{margin:0;color:#bdeaff;font-size:20px;line-height:1.3}.app-dialog p{margin:12px 0 22px;color:#c6d7ea;font-size:15px;line-height:1.55;white-space:pre-line;overflow-wrap:anywhere}
        .dialog-actions{display:flex;justify-content:center;gap:10px}.dialog-button{min-width:118px;min-height:44px;padding:10px 16px;border:1px solid transparent;border-radius:12px;font:inherit;font-weight:700;cursor:pointer;transition:transform .16s,box-shadow .16s,background .16s}.dialog-button:hover{transform:translateY(-1px)}.dialog-button:focus-visible{outline:2px solid #bcecff;outline-offset:3px}.dialog-button.primary{border-color:#36afff;background:linear-gradient(120deg,#0da8f4,#0867cb);color:#fff;box-shadow:0 6px 18px #008eff45}.dialog-button.secondary{border-color:#58718c;background:#182a3f;color:#d7e6f6}.dialog-button.secondary:hover{background:#213b58}
        @media(max-width:480px){.app-dialog{padding:20px 16px;border-radius:18px}.dialog-actions{flex-direction:column-reverse}.dialog-button{width:100%}}
        /* ===== Design refinement: gauge, tiles, status row, banner, chart, mobile ===== */
        .header{padding:4px 2px 18px}
        .brand{flex:1 1 auto}
        .brand h1{font-weight:800;text-shadow:0 2px 18px #0a8cff40}
        .brand p{color:#8fb2dc;letter-spacing:.2px}
        .connection strong{font-weight:800;letter-spacing:.2px}
        .connection small{font-size:12px;opacity:.85}

        .tab{font-weight:650}
        .tab:not(.active):hover{background:#ffffff0d;color:#e6f4ff}

        .main-grid{gap:16px}
        .voltage{min-height:0;padding:10px 12px 8px;justify-content:center;align-items:center;gap:0}
        .voltage-gauge{width:min(110%,594px);margin:-4px 0 0}
        .voltage-value{font-size:72px;font-weight:800;letter-spacing:-2px}
        .voltage-unit{font-size:40px;font-weight:700;fill:#dcecff}
        .voltage-label{font-size:22px;fill:#a9c2e2;letter-spacing:.3px}
        .gauge-end{font-size:14px;fill:#6f8db1;letter-spacing:.3px}
        .gauge-usage{font-size:17px;font-weight:700;fill:#dcecff;letter-spacing:.2px}
        .gauge-usage-cost{font-size:14px;font-weight:600;fill:#9fb7d6}
        .gauge-fill-glow{mix-blend-mode:screen}
        .dial-tick{stroke:#9db8cd;stroke-opacity:.6;stroke-width:1.6;stroke-linecap:round}
        .dial-tick.major{stroke-width:2.2;stroke-opacity:.72}
        .dial-tick.active{stroke:#d9fbff;stroke-opacity:1}
        .voltage.alarm .arc-a{stop-color:#ffb51b}
        .voltage.alarm .arc-b{stop-color:#ff8a3d}
        .voltage.alarm .arc-c{stop-color:#ff526d}
        .voltage.pzem-offline .arc-a,.voltage.inverter .arc-a{stop-color:#ffd25a}
        .voltage.pzem-offline .arc-b,.voltage.inverter .arc-b{stop-color:#ffb51b}
        .voltage.pzem-offline .arc-c,.voltage.inverter .arc-c{stop-color:#ff8a3d}
        .voltage.offline .arc-a,.voltage.offline .arc-b,.voltage.offline .arc-c,.voltage.unknown .arc-a,.voltage.unknown .arc-b,.voltage.unknown .arc-c{stop-color:#6a7f99}
        .state-indicator{margin-top:-8px;padding:6px 18px 6px 10px;border-radius:999px;background:#ffffff0a;border:1px solid #ffffff14;font-size:20px}

        .metrics{gap:16px}
        .metric{min-height:0;padding:20px 12px 18px;gap:0}
        .metric:before{right:-50px;top:-60px;width:180px;height:180px;background:radial-gradient(circle,var(--mc,#12aaff)44,transparent 68%)}
        .metric.power{--mc:#12aaff}
        .metric.current{--mc:#13d5f4}
        .metric.frequency{--mc:#1ee3c4}
        .metric.pf{--mc:#b56aff}
        .metric-icon .icon{width:46px;height:46px}
        .metric-value{display:flex;align-items:baseline;justify-content:center;gap:.22em;flex-wrap:wrap;font-size:clamp(30px,4.2cqw,54px);margin:6px 0 4px;letter-spacing:-1px}
        .metric-value .unit{margin:0;font-size:.52em;font-weight:700;color:#cfe4ff;opacity:.92}
        .metric-label{font-size:17px;color:#a9c2e2}

        .chart-card{margin-top:16px;padding:18px 22px 14px}
        .chart-head h2{font-size:22px;font-weight:750}
        .periods{background:#0c1a2b;border:1px solid #ffffff12;box-shadow:inset 0 2px 5px #0006}
        .period-button{font-weight:600}
        .chart-plot{touch-action:none;position:relative;cursor:grab;user-select:none}.chart-plot.is-panning{cursor:grabbing}
        .chart{overflow:visible}
        .chart-grid{stroke:#7fb2e133}
        .chart-grid text,.energy-bars .chart-axis-label{fill:#8fa9c9;stroke:none;font-size:12.5px;letter-spacing:.2px}
        .chart-line{stroke:#25c2ff;stroke-width:3}
        .chart-dot{fill:#fff;stroke:#18baff;stroke-width:3.5}
        .chart-cross{fill:none;stroke:#8fd6ff;stroke-opacity:.6;stroke-dasharray:3 4}
        .chart-tag{fill:#0b1d33;stroke:#1aa6ff;stroke-width:1.2}
        .chart-tag-text{font-size:14px!important}
        .chart-tag-sub{fill:#9fb7d6;font-size:11.5px;stroke:none}

        .info{min-height:0;padding:16px 16px;justify-content:flex-start;align-items:center;gap:14px;text-align:left}
        .info>div{min-width:0}
        .info .symbol{width:54px;height:54px;flex:none;display:grid;place-items:center;border-radius:17px;font-size:0;background:radial-gradient(circle at 30% 18%,#ffffff1f,#ffffff06);border:1px solid #ffffff1c;filter:none;box-shadow:0 8px 18px #0005,inset 0 1px 0 #ffffff1c}
        .info .symbol .icon{width:28px;height:28px}
        .info .symbol.green{background:radial-gradient(circle at 30% 18%,#35ed9130,#35ed9108);border-color:#35ed9144}
        .info .symbol.blue{color:#7fc4ff;background:radial-gradient(circle at 30% 18%,#2f9bff30,#2f9bff08);border-color:#2f9bff44}
        .info .symbol.amber{background:radial-gradient(circle at 30% 18%,#ffb51b30,#ffb51b08);border-color:#ffb51b44}
        .info .small{font-size:13px;line-height:1.3;color:#9fb7d6}
        .info strong{font-size:17px;line-height:1.25;margin-top:4px;overflow-wrap:break-word;word-break:normal;hyphens:auto}
        .info .cost-line{font-size:13px;color:#9fb7d6;margin-top:4px}

        .banner{margin-top:16px;padding:12px 22px;min-height:84px;gap:16px}
        .banner strong{font-size:clamp(16px,1.9cqw,22px);font-weight:750}
        .house-art{width:min(39%,285px);max-width:285px;margin:-46px -34px -46px auto}

        .footer{margin-top:16px;padding-left:78px;font-size:12px;color:#5f7f9f}

        @container (min-width:960px){
          .home-view .main-right>.tabs-side{padding:8px;gap:6px}
          .home-view .main-right>.tabs-side .tab{padding:15px 8px}
          .home-view .main-right>.metrics{align-content:stretch}
        }

        @container (max-width:900px){
        }

        @container (max-width:760px){
          .main-grid{gap:12px}
          .voltage{padding:10px 10px 8px;gap:0}
          .metrics{gap:12px}
          .metric{padding:16px 8px 14px}
          .metric-icon .icon{width:38px;height:38px}
          .info{padding:14px 12px}
          .chart-card{padding:14px 12px 10px}
        }

        @container (max-width:520px){
          .shell{padding:12px 10px;border-radius:24px}
          .header{gap:10px;padding:2px 2px 12px}
          .brand h1{font-size:clamp(19px,5.6cqw,24px);letter-spacing:-.4px}
          .brand p{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
          .connection strong{font-size:14px}
          .connection small{font-size:11px}
          .dot{width:10px;height:10px;margin-right:7px}
          .tabs{padding:5px;gap:3px}
          .tab{flex-direction:column;gap:4px;padding:9px 2px;font-size:clamp(10px,2.9cqw,12.5px);letter-spacing:-.1px;min-width:0}
          .tab .tab-icon{display:block;font-size:20px}
          .tab .icon{width:21px;height:21px}
          .voltage-value{font-size:70px}
          .state-indicator{font-size:19px}
          .metric-value{font-size:clamp(26px,8.4cqw,36px)}
          .metric-label{font-size:14px}
          .info{flex-direction:column;align-items:flex-start;gap:10px;padding:14px 13px}
          .info .symbol{width:44px;height:44px;border-radius:14px}
          .info .symbol .icon{width:24px;height:24px}
          .info strong{font-size:16px}
          .banner{padding:12px 14px;min-height:76px;gap:12px}
          .banner strong{max-width:none}
          .house-art{width:156px;margin:-28px -22px -28px auto}
          .logo{width:50px;height:50px;border-radius:15px}
          .logo .icon{width:32px;height:32px}
          .chart-head h2{font-size:19px}
          .footer{font-size:11px}
        }

        /* ===== Placeholders, parameters, settings ===== */
        .voltage-value.empty{font-size:34px;letter-spacing:0;fill:#9fb7d6}
        .metric-value.empty{font-size:clamp(17px,2.2cqw,21px);font-weight:700;letter-spacing:0;color:#9fb7d6;margin:14px 0 12px;text-shadow:none}
        .metric-value.empty .unit{display:none!important}

        .detail-panel{padding:24px}
        .detail-panel h2{font-size:24px;font-weight:800;letter-spacing:-.3px}
        .detail-panel h2.subheading{margin:26px 0 14px;font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#8fb2dc;display:flex;align-items:center;gap:12px}
        .detail-panel h2.subheading:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#5d96ca55,transparent)}
        .detail{position:relative;padding:15px 16px 15px 20px;background:linear-gradient(145deg,#182d46,#0d1c30);border-color:#5d96ca33;box-shadow:inset 0 1px 0 #ffffff14,0 8px 18px #0004;overflow:hidden}
        .detail:before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:0 3px 3px 0;background:linear-gradient(#12aaff,#13d5f4);box-shadow:0 0 10px #12aaff80}
        .detail>span,.detail label>span{font-size:13px;color:#9fb7d6;margin-bottom:6px}
        .detail b{font-size:21px;font-weight:750;letter-spacing:-.2px}
        .detail.has-icon{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto 1fr;column-gap:13px;align-items:start;align-content:start}
        .detail.has-icon>.detail-icon{grid-row:1/3;grid-column:1;align-self:start;justify-self:start;margin:0;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:#7fd4ff;background:radial-gradient(circle at 30% 18%,#2a6aa355,#0f2a4655);border:1px solid #5d96ca44;box-shadow:inset 0 1px 0 #ffffff1c}
        .detail.has-icon>.detail-icon .icon{width:22px;height:22px}
        .detail.has-icon>span:not(.detail-icon),.detail.has-icon>b{grid-column:2;min-width:0}
        .detail.has-icon>span:not(.detail-icon){margin-bottom:3px}
        .energy-panel .energy-grid{margin-top:14px}
        .metric{position:relative}
        .metric .metric-info-button,.detail .metric-info-button{position:absolute;top:8px;right:8px;z-index:3;width:28px;height:28px;display:grid;place-items:center;padding:0;border:1px solid #64caff88;border-radius:50%;background:linear-gradient(145deg,#0d5791,#082340);color:#c5efff;font-family:inherit;font-size:15px;font-weight:800;line-height:1;cursor:pointer;box-shadow:0 0 12px #009dff26}
        .metric .metric-info-button:hover,.detail .metric-info-button:hover{background:linear-gradient(145deg,#0e78bf,#0a3961);color:#fff;border-color:#8edcff}
        .metric .metric-info-button:focus-visible,.detail .metric-info-button:focus-visible{outline:2px solid #bcecff;outline-offset:2px}
        .detail.metric-info-card>span{padding-right:34px}.detail.metric-info-card>.detail-icon{padding:0}

        @container (min-width:761px){.metric{min-height:0;padding:12px 10px}.metric-icon{font-size:40px}.metric-icon .icon{width:40px;height:40px}.metric-value{font-size:clamp(30px,3.4cqw,46px);margin:0}.metric-range{margin-top:6px}}
        .metric-range{display:flex;justify-content:center;flex-wrap:wrap;gap:2px 16px;margin-top:8px;color:#9fb7d6;font-size:14px}.metric-range b{color:#e6f0ff;font-size:15px;font-weight:700;margin-left:4px}
        .voltage:after{display:none}
        .range-card{position:relative;padding:18px 20px 14px;margin:0 0 16px;border-radius:18px;background:linear-gradient(145deg,#1a3350,#0b1a2d);border:1px solid #5d96ca3a;box-shadow:inset 0 1px 0 #ffffff1a,0 12px 26px #0005}
        .range-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 18px;margin-bottom:22px}
        .range-head h3{margin:0;font-size:16px;font-weight:750}
        .range-values{display:flex;flex-wrap:wrap;gap:4px 18px;color:#9fb7d6;font-size:13px}
        .range-values b{color:#f3f7ff;font-size:15px;margin-left:4px}
        .range-track{position:relative;height:14px;border-radius:99px;background:#0a1626;box-shadow:inset 0 2px 5px #000a;border:1px solid #ffffff10}
        .range-track i,.range-track b{position:absolute;top:0;bottom:0}
        .range-zone{background:repeating-linear-gradient(135deg,#ff526d55 0 4px,#ff526d22 4px 8px)}
        .range-zone.low{border-radius:99px 0 0 99px}
        .range-zone.high{border-radius:0 99px 99px 0}
        .range-span{border-radius:99px;background:linear-gradient(90deg,#0a84ff,#12d3e8 55%,#3cf08a);box-shadow:0 0 14px #12d3e880;min-width:6px}
        .range-now{width:20px;height:20px;top:50%!important;bottom:auto!important;margin:-10px 0 0 -10px;border-radius:50%;background:#fff;border:4px solid #1aa6ff;box-shadow:0 0 14px #1aa6ff;box-sizing:border-box}
        .range-scale{display:flex;justify-content:space-between;margin-top:9px;color:#6f8db1;font-size:12px}

        .setting-input input{background:#07121f;border-color:#3f6288;border-radius:11px;font-weight:650;transition:border-color .2s,box-shadow .2s}
        .setting-input input:focus{outline:none;border-color:#1aa6ff;box-shadow:0 0 0 3px #1aa6ff30}
        .save-button{background:linear-gradient(145deg,#0f4a84,#0a2f57);border-color:#2b9cf0;font-weight:650}
        .switch-setting>strong{display:none}
        .switch-setting{grid-template-columns:1fr;align-content:center}
        .switch-button{position:relative;grid-column:auto;justify-content:flex-start;gap:12px;padding:10px 12px 10px 66px;min-height:44px;background:#07121f;border-color:#3f6288;color:#c5d8ef;font-weight:650}
        .switch-button .icon{display:none}
        .switch-button:before{content:"";position:absolute;left:12px;top:50%;width:42px;height:24px;margin-top:-12px;border-radius:99px;background:#26394f;box-shadow:inset 0 2px 4px #0008;transition:background .2s}
        .switch-button:after{content:"";position:absolute;left:15px;top:50%;width:18px;height:18px;margin-top:-9px;border-radius:50%;background:#dbe8f7;box-shadow:0 2px 5px #0008;transition:transform .2s,background .2s}
        .switch-button.on{color:#7dffbc;border-color:#35ed9199}
        .switch-button.on:before{background:linear-gradient(90deg,#14b86a,#35ed91)}
        .switch-button.on:after{transform:translateX(18px);background:#fff}
        .switch-button:hover{transform:none}

        .action-button{min-height:74px;font-weight:600;line-height:1.25}
        .action-grid .action-button:nth-child(-n+3){border-color:#ffb51b66;background:linear-gradient(145deg,#2b2412,#0d1b2e)}
        .action-grid .action-button:nth-child(-n+3) span{color:#ffc54d}
        .action-grid .action-button:nth-child(4){border-color:#ff526d80;background:linear-gradient(145deg,#2c1520,#0d1b2e)}
        .action-grid .action-button:nth-child(4) span{color:#ff8a9a}
        .history-cleanup-hint{margin:0 0 10px;color:#9fb5d1;font-size:13px;line-height:1.5}

        @container (max-width:520px){
          .detail-panel{padding:16px 12px}
          .range-card{padding:14px 14px 12px}
          .detail b{font-size:19px}
        }

        .shell:not(.home-active)>.header>.brand{flex:1 1 auto}@container (min-width:960px){.shell:not(.home-active)>.header>.tabs-top{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));flex:0 0 calc((100% - 16px) / 2.2);width:calc((100% - 16px) / 2.2);min-width:0;max-width:none;margin:0 0 0 auto;padding:8px;gap:6px}}
        @container (min-width:960px){.shell:not(.home-active)>.header>.tabs-top .tab{padding:15px 8px}}
        .chart-scrubber{display:grid;grid-template-columns:minmax(180px,auto) minmax(0,1fr) auto;align-items:center;gap:12px;margin-top:8px;padding:4px 2px}
        .chart-scrubber-label{color:#b7c9df;font-size:13px;overflow-wrap:anywhere}
        .chart-scrubber input[type=range]{width:100%;min-width:0;accent-color:#12aaff;touch-action:pan-x;cursor:ew-resize}
        .chart-live-button{border:1px solid #278ed0;background:#092645;color:#d7efff;border-radius:10px;padding:7px 13px;font:inherit;cursor:pointer}
        .chart-live-button:disabled{opacity:.5;cursor:not-allowed}
        .chart-readings{margin-top:10px;padding-top:12px;border-top:1px solid #29415c}
        .chart-readings[hidden]{display:none}
        .chart-readings-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px}
        .chart-readings-head h3{margin:0;color:#eff7ff;font-size:16px}
        .chart-readings-head>span{color:#b7c9df;font-size:13px}
        .chart-readings-head .chart-readings-status{margin-left:auto;color:#9fb5d1}
        .chart-range-summary{margin-top:10px;padding-top:12px;border-top:1px solid #29415c}
        .chart-range-summary[hidden]{display:none}
        .chart-range-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px}
        .chart-range-title-group{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
        .chart-range-title-group h3{margin:0;color:#eff7ff;font-size:15px;font-weight:600}
        .chart-range-badge{padding:2px 7px;border-radius:6px;background:#13243a;border:1px solid #2b4562;color:#72d6ec;font-size:12px;font-family:inherit}
        .chart-range-actions{display:flex;align-items:center;gap:6px;margin-left:auto}
        .chart-range-button{padding:4px 10px;font-size:12px;line-height:1.2;cursor:pointer}
        .chart-range-grid .chart-reading small{display:block;margin-top:4px;color:#7da5c9;font-size:11px;line-height:1.25}
        .chart-reading-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
        .chart-reading{min-width:0;padding:11px 12px;border-radius:14px;background:#13243a;border:1px solid #2b4562}
        .chart-reading span{display:block;color:#9fb5d1;font-size:12px;line-height:1.3}
        .chart-reading strong{display:block;margin-top:5px;color:#f3f7ff;font-size:clamp(15px,1.7cqw,20px);overflow-wrap:anywhere}
        @container (max-width:959px){.shell:not(.home-active)>.header{flex-wrap:wrap;gap:11px;padding:0 0 8px}.shell:not(.home-active)>.header>.brand{flex:1 1 auto}.shell:not(.home-active)>.header>.tabs-top{order:-1;flex:1 0 100%;width:100%;min-width:0;max-width:none;margin:0 0 10px;grid-template-columns:repeat(4,minmax(0,1fr))}.shell:not(.home-active)>.page-layout{margin-top:0}}
        @container (max-width:900px){.chart-reading-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
        @container (max-width:760px){.chart-scrubber{grid-template-columns:minmax(0,1fr) auto;gap:8px}.chart-scrubber-label{grid-column:1/-1}.chart-readings-head .chart-readings-status{margin-left:0}}
        @container (max-width:520px){.chart-reading-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.chart-reading{padding:10px}.chart-reading strong{font-size:16px}}

        .voltage{padding:5px 12px 4px;justify-content:space-between}
        .shell:not(.home-active)>.header{align-items:flex-start;padding:0 0 1px;z-index:2}
        @container (max-width:959px){.shell:not(.home-active)>.header{padding-bottom:8px}.shell:not(.home-active)>.header>.tabs-top{margin-bottom:10px}}
        @container (max-width:760px){.voltage{padding:5px 10px 4px}}
        .voltage-brand,.voltage-gauge,.state-indicator{transform:translateY(-4px)}
        .action-grid{grid-template-columns:repeat(5,minmax(0,1fr))}
        @container (max-width:760px){.action-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;overflow:visible}.action-button{min-height:72px;padding:10px 8px;font-size:12px}.action-grid .action-button:nth-child(5){grid-column:1/-1}}

        /* Mobile polish: readable layouts, touch-sized controls, and no sideways scrolling. */
        @container (max-width:760px){
          .shell{padding:10px;border-radius:22px}
          .header{gap:9px;padding:4px 2px 10px}
          .shell.home-active>.tabs-top{margin:0 0 10px}
          .shell:not(.home-active)>.header>.tabs-top{margin:0 0 10px}
          .tabs{gap:4px;padding:4px;margin-bottom:10px;border-radius:17px}
          .tab{min-height:44px;gap:4px;padding:8px 3px;font-size:12px;border-radius:13px}
          .home-view .main-grid{grid-template-columns:minmax(0,1fr);gap:10px}
          .home-view .main-grid>.voltage{grid-column:1;grid-row:1}
          .home-view .main-right>.metrics{grid-column:1;grid-row:2}
          .voltage{min-height:0;padding:4px 10px 6px}
          .voltage-brand{display:grid;grid-template-columns:50px minmax(0,1fr) auto;align-items:center;gap:8px;flex-wrap:nowrap}
          .voltage-brand .logo{width:50px;height:50px;border-radius:15px}
          .voltage-brand .logo .icon{width:32px;height:32px}
          .voltage-brand .brand{min-width:0}
          .voltage-brand .brand h1{font-size:clamp(17px,4.8cqw,22px);letter-spacing:-.4px}
          .voltage-brand .brand p{font-size:clamp(10px,3cqw,12px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
          .voltage-brand .home-status{max-width:90px;min-width:0}
          .voltage-brand .home-status .connection{text-align:right;white-space:normal}
          .voltage-brand .home-status .connection strong{font-size:12px}
          .voltage-brand .home-status .connection small{max-width:90px;font-size:9px;line-height:1.2;overflow-wrap:anywhere}
          .voltage-gauge{width:min(100%,410px);margin:-7px 0 -4px;transform:translateY(-4px)}
          .state-indicator{margin-top:-7px;padding:5px 14px 5px 10px;font-size:18px;transform:translateY(-4px)}
          .state-indicator .check-mark{width:27px;height:27px}
          .state-indicator .check-mark .icon{width:19px;height:19px}
          .metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
          .metric{min-height:122px;padding:14px 8px;border-radius:18px}
          .metric-icon .icon{width:34px;height:34px}
          .metric-value{font-size:clamp(24px,7cqw,32px);gap:.16em}
          .metric-label{font-size:13px}
          .info{min-height:106px;flex-direction:row;align-items:flex-start;justify-content:flex-start;gap:9px;padding:12px 10px;border-radius:18px}
          .info .symbol{width:36px;height:36px;border-radius:12px}
          .info .symbol .icon{width:21px;height:21px}
          .info .small{font-size:11px;line-height:1.25}
          .info strong{font-size:14px;line-height:1.25}
          .banner{margin-top:12px;padding:12px 14px;min-height:68px;gap:10px}
          .banner-check{width:34px;height:34px}
          .banner-check .icon{width:25px;height:25px}
          .banner strong{flex:1;min-width:0;max-width:none;font-size:clamp(14px,4cqw,17px);line-height:1.3}
          .house-art{width:114px;max-width:30%;margin:-22px -18px -22px auto}
          .chart-card{margin-top:12px;padding:14px 12px 11px;border-radius:19px}
          .chart-head{gap:8px}
          .chart-head h2{font-size:18px}
          .chart-head h2 .chart-icon .icon{width:23px;height:23px}
          .periods{width:100%;margin:0;justify-content:stretch}
          .period-button{flex:1;min-width:0;min-height:42px;padding:8px 4px;font-size:12px}
          .chart-scrubber{margin-top:6px;gap:6px}
          .chart-scrubber input[type=range]{min-height:30px}
          .chart-readings{margin-top:8px;padding-top:10px}
          .chart-readings-head h3{font-size:14px}
          .chart-reading-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
          .chart-reading{padding:9px;border-radius:12px}
          .chart-reading span{font-size:11px}
          .chart-reading strong{font-size:14px}
          .chart-stats{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
          .chart-stats>div{padding:8px;border-radius:11px}
          .chart-stats span{font-size:11px}
          .chart-stats b{font-size:15px}
          .energy-selection-detail{grid-template-columns:minmax(0,1fr) auto}
          .energy-selection-detail>span{grid-column:1/-1}
          .energy-selection-detail>b{font-size:15px}
          .detail-panel{padding:18px 14px;border-radius:20px}
          .detail-panel h2{font-size:21px;margin-bottom:14px}
          .detail-panel h2.subheading{margin:22px 0 12px;font-size:12px}
          .detail-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
          .detail{padding:12px 11px 12px 15px;border-radius:14px}
          .detail>span,.detail label>span{font-size:12px}
          .detail b{font-size:18px}
          .detail.has-icon{column-gap:10px}.detail.has-icon>.detail-icon{width:34px;height:34px;border-radius:10px}.detail.has-icon>.detail-icon .icon{width:19px;height:19px}.energy-panel .energy-grid{margin-top:12px}
          .settings-grid{grid-template-columns:1fr}
          .setting{flex-direction:column;align-items:stretch;gap:8px}
          .setting label,.setting-input{width:100%}
          .setting-input input{min-height:44px}
          .save-button{min-height:44px;width:100%}
          .switch-button{min-height:46px}
          .settings-hero{display:grid;grid-template-columns:46px minmax(0,1fr);gap:8px 10px;padding:12px;border-radius:17px}
          .chip-art{width:46px;height:46px;grid-row:span 2}
          .device-copy strong{font-size:14px}
          .device-copy span{font-size:11px}
          .device-status{grid-column:2;margin-left:0;font-size:11px}
          .energy-hero{grid-template-columns:1fr;gap:10px}
          .energy-visual{min-height:138px;padding:16px}
          .energy-visual .hero-number{font-size:clamp(25px,7cqw,34px);max-width:76%}
          .energy-object{width:65px;height:65px}
          .action-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;overflow:visible}
          .action-button{min-height:72px;padding:10px 8px;font-size:12px}
          .action-grid .action-button:nth-child(5){grid-column:1/-1}
          .footer{margin-top:12px;font-size:10px;flex-wrap:wrap}
        }
        @container (max-width:420px){
          .header .logo{width:46px;height:46px;border-radius:14px}
          .header .logo .icon{width:30px;height:30px}
          .brand h1{font-size:clamp(17px,5cqw,21px)}
          .brand p{font-size:11px}
          .voltage-brand{grid-template-columns:44px minmax(0,1fr) auto;gap:7px}
          .voltage-brand .logo{width:44px;height:44px}
          .voltage-brand .logo .icon{width:29px;height:29px}
          .voltage-brand .brand h1{font-size:clamp(16px,4.6cqw,19px)}
          .voltage-brand .brand p{font-size:10px}
          .voltage-brand .home-status{max-width:76px}
          .voltage-brand .home-status .connection strong{font-size:11px}
          .voltage-brand .home-status .connection small{font-size:8.5px}
          .tab{font-size:11px}
          .metric{min-height:112px;padding:12px 7px}
          .metric-value{font-size:clamp(22px,7.4cqw,29px)}
          .metric-icon .icon{width:30px;height:30px}
          .info{padding:10px 9px;gap:8px}
          .info .symbol{width:32px;height:32px}
          .info .symbol .icon{width:19px;height:19px}
          .info strong{font-size:13px}
          .detail-panel{padding:16px 11px}
          .detail-grid{gap:8px}
          .detail{padding:11px 9px 11px 13px}
          .detail>span,.detail label>span{font-size:11px}
          .detail b{font-size:16px}
          .range-card{padding:12px 11px}
          .chart-reading-grid{gap:7px}
          .chart-reading strong{font-size:13px}
          .action-button{min-height:68px;font-size:11.5px}
          .banner{padding:11px 10px}
          .banner-check{width:31px;height:31px}
          .house-art{width:52px}
        }
        @container (max-width:360px){
          .detail-grid:not(.settings-grid){grid-template-columns:1fr}
          .tabs{gap:2px;padding:3px}
          .tab{padding:8px 1px;font-size:10px}
        }

        .chart-tools{display:flex;align-items:center;gap:6px;margin-left:auto}
        .chart-zoom-button,.chart-date-apply{min-width:38px;min-height:36px;border:1px solid #278ed0;border-radius:10px;background:#092645;color:#d7efff;font:inherit;font-weight:700;cursor:pointer}
        .chart-zoom-button:hover,.chart-date-apply:hover{background:#0c3962}
        .chart-date-range{position:relative;display:inline-flex;z-index:1000}
        .chart-date-range-panel{position:fixed;inset:auto;margin:0;z-index:2147483647;display:flex;align-items:stretch;flex-direction:column;gap:10px;width:min(360px,calc(100vw - 16px));max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:auto;padding:14px;border:1px solid #37526f;border-radius:16px;background:linear-gradient(155deg,#11243a,#081522 72%);color:var(--text);box-shadow:0 14px 40px rgba(0,0,0,.82)}
        .chart-date-range-panel[hidden]{display:none!important}
        .chart-date-range-panel:popover-open{display:flex}
        .chart-date-range-panel input[type="hidden"]{display:none}
        .chart-date-summary{color:#9fb5d1;font-size:12px;line-height:1.35;text-align:center}
        .chart-date-summary:empty{display:none}
        .chart-date-calendar{width:100%;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
        .chart-date-calendar[hidden]{display:none!important}
        .chart-calendar-heading{display:grid;grid-template-columns:36px minmax(0,1fr) 36px;align-items:center;gap:6px;margin-bottom:7px}
        .chart-calendar-heading strong{text-align:center;color:#f1f7ff;font-size:14px;font-weight:750;text-transform:capitalize}
        .chart-calendar-nav{width:34px;height:34px;border:1px solid #2e5378;border-radius:9px;background:#0c2740;color:#aee3ff;font-size:22px;line-height:1;cursor:pointer}
        .chart-calendar-nav:hover:not(:disabled){border-color:#21b4ff;background:#103655}
        .chart-calendar-nav:disabled{opacity:.3;cursor:not-allowed}
        .chart-calendar-weekdays,.chart-calendar-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
        .chart-calendar-weekdays{margin-bottom:3px}
        .chart-calendar-weekdays span{padding:4px 0;color:#89a4c1;font-size:10px;font-weight:700;text-align:center;text-transform:uppercase}
        .chart-calendar-day{min-width:0;min-height:34px;padding:0;border:1px solid transparent;border-radius:9px;background:transparent;color:#e2eefb;font:inherit;font-size:12px;font-weight:650;cursor:pointer}
        .chart-calendar-day:hover:not(:disabled){border-color:#1b9ddd;background:#123451;color:#fff}
        .chart-calendar-day.outside-month{color:#7289a4;opacity:.56}
        .chart-calendar-day.today{border-color:#3178a8;color:#65d0ff}
        .chart-calendar-day.in-range{border-radius:0;background:#0b4770;color:#d8f2ff}
        .chart-calendar-day.selected{position:relative;border-color:#1bb9ff;background:linear-gradient(135deg,#087bbc,#07528a);color:#fff;box-shadow:0 0 12px #11aaff40}
        .chart-calendar-day.range-start{border-top-right-radius:0;border-bottom-right-radius:0}
        .chart-calendar-day.range-end{border-top-left-radius:0;border-bottom-left-radius:0}
        .chart-calendar-day.single-day{border-radius:9px}
        .chart-calendar-day.is-disabled{border-color:transparent;background:transparent;color:#65758a;opacity:.28;cursor:not-allowed;box-shadow:none}
        .chart-date-range-panel small{color:#ff9ba8;font-size:12px}
        .chart-date-apply{min-height:40px;padding:0 14px;border-radius:10px}
        .chart-date-apply:disabled{opacity:.4;filter:saturate(.55);cursor:not-allowed}
        .chart-date-apply:disabled:hover{background:#092645}
        .chart-card>.chart-head{position:relative;z-index:20}
        .energy-chart-controls{margin:14px 0 10px}
        .energy-chart-controls .chart-head{margin:0}
        .energy-chart-controls h3{margin:0;font-size:17px}
        .energy-history-card{margin-top:12px}
        .energy-chart-plot{cursor:default;touch-action:auto;user-select:auto;-webkit-user-select:auto}
        .energy-bars [data-energy-bar]{cursor:pointer;transition:filter .14s ease}
        .energy-bars [data-energy-bar]:hover{filter:brightness(1.22)}
        .energy-bars [data-energy-bar]:focus{outline:none;stroke:#e7f6ff;stroke-width:2}
        .energy-bars [data-energy-bar][aria-pressed="true"]{stroke:#e7f6ff;stroke-width:2;filter:drop-shadow(0 0 5px #16b5ff)}
        .energy-selection:empty{display:none}
        .energy-selection{margin-top:10px;padding:10px 12px;border:1px solid #2b4562;border-radius:12px;background:#13243a}
        .energy-selection-detail{display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr) auto;align-items:center;gap:8px 12px}
        .energy-selection-detail>span{color:#9fb5d1;font-size:12px}
        .energy-selection-detail>time{color:#d9e8fa;font-size:13px;overflow-wrap:anywhere}
        .energy-selection-detail>b{color:#f3f7ff;font-size:17px;text-align:right;white-space:nowrap}
        .energy-offline-note{margin:2px 0 8px;color:#ffd078;font-size:12px;text-align:center}
        .energy-bars .energy-bar-unavailable{fill:#ffd078;stroke:none;font-size:14px;font-weight:700;pointer-events:none}
        .banner-main{flex:1 1 38%;min-width:0}
        .banner-main strong{display:block;max-width:none}
        .banner-system{flex:1 1 35%;min-width:0;display:grid;gap:3px;padding-left:16px;border-left:1px solid #ffffff2c}
        .banner-system-label{color:#b7d8d0;font-size:12px;letter-spacing:.15px}
        .banner-system strong{display:block;color:#e7fff3!important;font-size:clamp(14px,1.4cqw,18px)!important;line-height:1.25;text-shadow:none!important}
        .banner-system-note{color:#b6cec9;font-size:12px;line-height:1.3}
        .banner.inverter .banner-system strong,.banner.pzem-offline .banner-system strong{color:#fff1d0!important}
        .banner.alarm .banner-system strong,.banner.offline .banner-system strong{color:#ffe0e5!important}
        .chart-zoom-selection-button{flex:none;min-height:32px;padding:0 11px;border:1px solid #128dc3;border-radius:9px;background:linear-gradient(135deg,#087bbc,#07528a);color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 5px 16px #00101dcc}
        .chart-zoom-confirm-button{position:absolute;top:-34px;z-index:10;transform:translateX(-50%);white-space:nowrap;animation:chart-zoom-confirm-in .16s ease-out both;pointer-events:auto}
        .chart-zoom-confirm-button[hidden]{display:none!important}
        .chart-zoom-confirm-button::after{content:"";position:absolute;top:100%;left:50%;transform:translateX(-50%);border-width:5px 5px 0 5px;border-style:solid;border-color:#128dc3 transparent transparent transparent}
        @keyframes chart-zoom-confirm-in{from{opacity:0;transform:translate(-50%,-4px)}to{opacity:1;transform:translate(-50%,0)}}
        .chart-zoom-selection-button:disabled{opacity:.42;filter:saturate(.55);cursor:not-allowed}
        .chart-zoom-selection-band{fill:#20baff18;stroke:#20baff70;stroke-width:1;pointer-events:none}
        .chart-zoom-selection-edge{stroke:#46c8ff;stroke-width:1.5;stroke-dasharray:4 3;pointer-events:none}
        .chart-zoom-handle{cursor:ew-resize;touch-action:none;outline:none}.chart-gesture-active .chart-zoom-handle{will-change:transform}.chart-gesture-active .chart-zoom-handle-mark{filter:none!important}
        .chart-zoom-handle-hit{fill:transparent;pointer-events:all}
        .chart-zoom-handle-mark{fill:#14a8e8;stroke:#e5f7ff;stroke-width:1.5;pointer-events:none;filter:drop-shadow(0 2px 4px #00101d)}
        .chart-zoom-handle-end .chart-zoom-handle-mark{fill:#9257ff}
        .chart-zoom-handle:focus .chart-zoom-handle-mark{stroke:#fff;stroke-width:2.5}
        .chart-pan-axis{fill:transparent;stroke:none;pointer-events:all;cursor:grab;touch-action:none}.chart-roller{pointer-events:none}.chart-roller-rim{fill:none;stroke:#3f7fa8;stroke-opacity:.7;stroke-width:1.2}.chart-plot.is-panning .chart-roller-rim{stroke:#6ad7ff;stroke-opacity:1}.chart-plot.is-panning .chart-pan-axis{cursor:grabbing}.chart-readings.is-stale .chart-reading-grid{opacity:.55}
        .chart-plot{touch-action:none;position:relative;overflow:visible;user-select:none;-webkit-user-select:none;cursor:crosshair}
        .chart-plot.is-panning{cursor:grabbing}
        @container (max-width:760px){
          .chart-zoom-confirm-button{top:-32px;min-height:30px;padding:0 9px;font-size:11px}
          .chart-tools{width:100%;margin-left:0;justify-content:flex-end}
          .chart-date-range{flex:1 1 auto;min-width:0;position:relative}
          .chart-date-range>[data-chart-date-toggle]{width:100%;padding:8px 4px;font-size:12px}
          .chart-date-range-panel{position:fixed;inset:auto;left:8px;right:8px;width:calc(100vw - 16px);min-width:0}
          .chart-date-apply{width:100%}
          .banner{display:grid;grid-template-columns:38px minmax(0,1fr) 92px;align-items:center;gap:10px}
          .banner-check{grid-column:1;grid-row:1}
          .banner-main{grid-column:2;grid-row:1}
          .banner-system{grid-column:1/-1;grid-row:2;padding:10px 0 0;margin:0;border-left:0;border-top:1px solid #ffffff2c}
          .house-art{grid-column:3;grid-row:1;width:138px;max-width:none;margin:-34px -22px -30px -46px;justify-self:end}
          .banner strong{font-size:clamp(14px,4cqw,17px);line-height:1.3}
          .banner-system strong{font-size:14px!important}
        }
        .voltage .voltage-brand{margin-top:12px}
        .voltage .voltage-gauge{top:-20px}
        .voltage .state-indicator{top:-8px}
        .chart-plot.is-panning .chart-dot,.chart-plot.is-panning .chart-tag,.chart-plot.is-panning .chart-tag-text,.chart-plot.is-panning .chart-tag-sub{visibility:hidden}
        .chart-plot.is-panning .chart-line,.chart-plot.is-panning .chart-glow{vector-effect:non-scaling-stroke}
        /* ===== Початок статистики ===== */
        .stats-start{grid-column:1/-1}
        .stats-start-controls{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
        .stats-start-controls input{flex:1 1 220px;min-width:0;min-height:44px;box-sizing:border-box;padding:0 12px;border-radius:11px;border:1px solid #3f6288;background:#07121f;color:#f3f7ff;font:inherit;font-weight:650;color-scheme:dark}
        .stats-start-controls input:focus{outline:none;border-color:#1aa6ff;box-shadow:0 0 0 3px #1aa6ff30}
        .stats-start-controls .save-button{min-height:44px;padding:0 18px}
        .stats-start-controls .save-button.ghost{background:#0b1a2b;border-color:#3f6288;color:#c5d8ef}
        .stats-start-controls .save-button:disabled{opacity:.45;cursor:default}
        .stats-start-hint{margin:10px 0 0;color:#9fb7d6;font-size:13px;line-height:1.4}
        .stats-start-sync{margin:5px 0 0;color:#77bceb;font-size:12px;line-height:1.4;overflow-wrap:anywhere}
        .stats-start-create{margin-top:9px;min-height:42px}
        .stats-start-error{margin:6px 0 0;min-height:0;color:#ff8a9a;font-size:13px}
        .stats-start-error:empty{display:none}
        .stats-note{margin:10px 4px 0;padding:6px 12px;border-radius:99px;border:1px solid #2f9bff40;background:#0a2038;color:#9fd2ff;font-size:12.5px;text-align:center}
        .period-button.since{white-space:nowrap}
        .firmware-tools{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}
        .firmware-tools .action-button{flex:1 1 150px;min-height:44px}
        .firmware-status{margin:0 0 8px;min-height:18px;color:#9fb5d1;font-size:13px}
        .firmware-code{display:block;box-sizing:border-box;width:100%;min-height:320px;max-height:60vh;resize:vertical;padding:12px 14px;border:1px solid #ffffff24;border-radius:14px;background:#07111f;color:#cfe3ff;font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre;overflow:auto;-webkit-user-select:text;user-select:text}
        .outage-scope{font-size:12px;font-weight:500;color:#8fa9c7;letter-spacing:0;text-transform:none}
        .shell.eco *,.shell.eco *::before,.shell.eco *::after{animation:none!important;filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
        .shell.eco .gauge-fill-glow,.shell.eco .tower-halo,.shell.eco .tower-haze,.shell.eco .chart-glow{display:none}.shell.eco .house-smoke,.shell.eco .house-canopy{animation:none!important}
        .header>.header-house{flex:none;position:relative;z-index:3;align-self:flex-start;width:0;height:0;max-width:none;margin:0;overflow:visible}
        .header>.header-house .house-scene{position:absolute;right:-56px;top:50px;width:264px;transform:translateX(20px) scale(1.1818);transform-origin:center center}
        @container (max-width:959px){.header>.header-house{order:3;margin-left:auto}.header>.header-house .house-scene{right:-30px;top:22px;width:174px;transform:translateX(20px) scale(1.1818);transform-origin:center center}}

        @media(prefers-reduced-motion:reduce){.card{backdrop-filter:none;-webkit-backdrop-filter:none}.tower-beacon{animation:none}}

        .action-grid .action-button.danger{border-color:#ff526d80;background:linear-gradient(145deg,#2c1520,#0d1b2e)}
        .action-grid .action-button.danger span{color:#ff8a9a}
        .actions-toggle{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:12px 18px;border:1px solid #ffffff24;border-radius:18px;background:linear-gradient(145deg,#15263b,#0d1b2e);color:#eaf3ff;font:inherit;font-weight:600;cursor:pointer}
        .actions-chevron{width:10px;height:10px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);transition:transform .2s;margin-top:-4px}
        .actions-toggle[aria-expanded="true"] .actions-chevron{transform:rotate(-135deg);margin-top:4px}
        .energy-meter-view{display:grid;gap:14px}
        .meter-header{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:14px}
        .meter-header-icon{width:56px;height:56px;display:grid;place-items:center;border-radius:16px;background:linear-gradient(145deg,#173a66,#0b1d36);border:1px solid rgba(110,180,255,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 6px 16px rgba(0,0,0,.35);color:#1e9bff}.meter-header-icon svg{width:30px;height:30px}
        .meter-header-text{min-width:0}.meter-header-text h3{margin:0;font-size:clamp(17px,4.4vw,22px);font-weight:800;line-height:1.2;color:#f3f8ff}.meter-header-text small{display:block;margin-top:3px;color:#8fa6c4;font-size:clamp(13px,3.4vw,16px)}
        .meter-header .connection{display:grid;justify-items:end;gap:2px;text-align:right}.meter-online{display:inline-flex;align-items:center;gap:8px}.meter-header .connection strong{font-size:16px}.meter-header .connection small{margin:0;white-space:pre-line;color:#8fa6c4;font-size:12px;line-height:1.3}.meter-header .dot{margin:0;width:12px;height:12px}
        .meter-case{position:relative;width:min(100%,640px);margin:0 auto;container-type:inline-size}
        .meter-case::before{content:"";position:absolute;inset:1.7% 9%;border-radius:4.3%/5.6%;box-shadow:0 18px 36px rgba(0,0,0,.55),0 0 30px rgba(30,140,255,.45);pointer-events:none}
        .meter-svg{position:relative;display:block;width:100%;height:auto}.meter-svg text{font-family:Inter,Roboto,Arial,Helvetica,sans-serif}.meter-drums text{fill:#f1f1ee;font-size:76px;font-weight:500;font-family:'Roboto Condensed','Arial Narrow',Roboto,Arial,Helvetica,sans-serif}.meter-drums [data-drum="0"] text{fill:#fff}.drum-ticks{stroke:#f3d6d6;stroke-opacity:.75;stroke-width:2}
        .drum-strip{transition:transform 1.2s cubic-bezier(.3,.1,.2,1)}
        .meter-led-light{opacity:.18}.meter-led-light.blinking{animation:meterBlink var(--meter-led-period,2s) linear infinite}
        @keyframes meterBlink{0%,38%{opacity:1}39%,100%{opacity:.14}}
        .meter-gear{position:absolute;left:86.2%;top:94.4%;width:6%;aspect-ratio:1;transform:translate(-50%,-50%);display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:rgba(10,24,44,.86);color:#d9ecff;cursor:pointer;box-shadow:0 0 0 2px rgba(150,205,255,.6),0 4px 10px rgba(0,0,0,.45)}
        .meter-gear svg{width:60%;height:60%}.meter-gear:hover,.meter-gear:focus-visible{background:var(--blue);color:#fff;outline:none;box-shadow:0 0 0 3px #fff,0 0 16px var(--blue)}
        .meter-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;container-type:inline-size}
        .meter-tile{display:grid;justify-items:center;gap:6px;padding:16px 8px 14px;border-radius:18px;background:linear-gradient(160deg,rgba(26,52,88,.72),rgba(9,22,42,.85));border:1px solid rgba(120,175,240,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.07);text-align:center}
        .meter-tile-icon{width:30px;height:30px;color:#1e9bff}.meter-tile-icon svg{width:100%;height:100%}.tone-cyan .meter-tile-icon{color:#1fe0ff}.tone-violet .meter-tile-icon{color:#a77bff}
        .meter-tile b{font-size:clamp(16px,6.4cqw,34px);font-weight:800;line-height:1.1;color:#fff;white-space:nowrap}.meter-tile>span:last-child{color:#8fa6c4;font-size:clamp(12px,3.6cqw,16px)}
        .meter-note{margin:0;text-align:center;color:var(--muted);font-size:14px;line-height:1.45}.meter-stale .meter-tile b{color:#b7c6d8}.meter-stale .meter-note{color:var(--amber,#ffb020)}
        .meter-mode-choice{display:grid;gap:8px;margin:4px 0 10px;padding:0;border:0;min-width:0}.meter-mode-choice legend{padding:0;margin-bottom:6px;color:var(--muted)}
        .meter-mode-option{display:grid;grid-template-columns:auto minmax(0,1fr);min-width:0;text-align:left;gap:10px;align-items:start;padding:10px 12px;border-radius:12px;border:1px solid rgba(18,170,255,.25);background:rgba(4,12,26,.55);cursor:pointer}
        .meter-mode-option:has(input:checked){border-color:var(--blue);background:rgba(18,120,255,.14)}.meter-mode-option input{margin:3px 0 0;accent-color:var(--blue)}.meter-mode-option b{display:block}.meter-mode-option small{display:block;margin-top:3px;color:var(--muted);line-height:1.4}
        @media (max-width:420px){.meter-header{gap:10px}.meter-header-icon{width:46px;height:46px;border-radius:13px}.meter-header-icon svg{width:24px;height:24px}.meter-tiles{gap:8px}.meter-tile{padding:12px 4px}}
        .meter-dialog{width:min(100%,460px)}.meter-dialog [data-meter-dialog-body]{min-width:0}.meter-dialog-hint,.meter-dialog-preview,.meter-dialog-result{margin:0 0 10px;color:var(--muted);line-height:1.45}.meter-dialog-facts{display:grid;gap:6px;margin:0 0 12px}.meter-dialog-facts div{display:flex;justify-content:space-between;gap:12px;min-width:0}.meter-dialog-facts dt,.meter-dialog-facts dd{min-width:0;overflow-wrap:anywhere}.meter-dialog-facts dt{color:var(--muted)}.meter-dialog-facts dd{margin:0;font-weight:700;text-align:right}
        .meter-dialog-field{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-bottom:8px;min-width:0}.meter-dialog-field input{display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;font:inherit;font-size:20px;padding:10px 12px;border-radius:12px;border:1px solid rgba(18,170,255,.45);background:rgba(4,12,26,.8);color:#fff}.meter-dialog-field input:focus{outline:2px solid var(--blue)}
        .meter-dialog-preview{min-height:1.4em;color:var(--cyan);font-weight:700}.meter-dialog-error{margin:0 0 10px;color:var(--red)}.meter-dialog-error[hidden]{display:none}.meter-dialog-reset{display:block;margin:12px auto 0;background:none;border:0;color:var(--muted);text-decoration:underline;cursor:pointer;font:inherit}
        .chart-head .periods[data-energy-metrics]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;margin:0}
        @media (prefers-reduced-motion:reduce){.drum-strip{transition:none}.meter-led-light.blinking{animation:none;opacity:1}}
        .eco .drum-strip{transition:none}.eco .meter-led-light.blinking{animation:none;opacity:1}
        .actions-body{margin-top:12px}.actions-body[hidden]{display:none}
        @container (max-width:959px){
          .periods.chart-range-periods{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch;width:100%;min-width:0;margin:0;padding:4px;gap:4px}
          .periods.chart-range-periods>.period-button{width:100%;min-width:0;padding:8px 2px;font-size:clamp(10px,3.1cqw,12px);line-height:1.2;white-space:nowrap}
          .periods.chart-range-periods>.chart-date-range{grid-column:1/-1;width:100%;min-width:0}
          .periods.chart-range-periods>.chart-date-range>[data-chart-date-toggle]{width:100%;min-width:0;white-space:normal;line-height:1.2}
          .periods.chart-metric-periods{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;min-width:0;margin:0;gap:4px}
          .periods.chart-metric-periods>.period-button{width:100%;min-width:0;padding:8px 4px;white-space:normal;line-height:1.2}
          .shell:not(.home-active)>.header>.tabs-top .tab[data-tab="home"] .tab-icon{display:none}
        }
      `;
    }
  }

  customElements.define('grid-monitor-card', GridMonitorCard);
})();
