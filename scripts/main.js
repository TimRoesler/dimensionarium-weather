const MODULE_ID = "dimensionarium-weather";
const WEATHER_SOCKET = `module.${MODULE_ID}`;
const DEFAULT_COORDS = { lat: 52.52, lon: 13.405 };
const FX_PREFIX = `${MODULE_ID}-auto`;
let hasAnnouncedWeather = false;
const EFFECT_CAP_DEFS = [
  {
    key: "clouds",
    labelKey: "DIMENSIONARIUM_WEATHER.Caps.Clouds",
    summaryKey: "DIMENSIONARIUM_WEATHER.Settings.CloudMax.Hint",
    fields: [
      { key: "weatherCap", settingKey: "cloudMaxDensity", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Settings.CloudMax.Name", hintKey: "DIMENSIONARIUM_WEATHER.Settings.CloudMax.Hint", scaleWithIntensity: false },
      // PERF: "unter Tokens" erzwingt in FXMaster (Gambit-Fork) den teuren Masken-/
      // Kompositor-Pfad (mehrere Fullscreen-GPU-Passes pro Frame) — Standard AUS
      { key: "belowTokens", type: "boolean", default: false, labelKey: "DIMENSIONARIUM_WEATHER.Fields.BelowTokens" },
      { key: "tint", type: "color", default: "", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Tint" },
      { key: "scale", type: "number", default: 1.8, min: 0.1, max: 5, step: 0.1, unit: "x", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Scale", scaleWithIntensity: true },
      { key: "direction", type: "number", default: 0, min: -180, max: 180, step: 5, unit: "deg", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Direction", scaleWithIntensity: false },
      { key: "speed", type: "number", default: 1, min: 0.1, max: 5, step: 0.1, unit: "speed", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Speed", scaleWithIntensity: true },
      { key: "lifetime", type: "number", default: 4, min: 0.1, max: 5, step: 0.1, unit: "s", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Lifetime", scaleWithIntensity: true },
      { key: "density", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Density", scaleWithIntensity: true },
      { key: "opacity", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Opacity", scaleWithIntensity: true },
      { key: "shadow", type: "boolean", default: false, labelKey: "DIMENSIONARIUM_WEATHER.Fields.Shadow" },
      { key: "shadowOnly", type: "boolean", default: false, labelKey: "DIMENSIONARIUM_WEATHER.Fields.ShadowOnly" },
      { key: "shadowPosition", type: "number", default: 0.5, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.ShadowPosition", scaleWithIntensity: false },
      { key: "shadowDistance", type: "number", default: 0.5, min: 0, max: 2, step: 0.05, unit: "distance", labelKey: "DIMENSIONARIUM_WEATHER.Fields.ShadowDistance", scaleWithIntensity: false },
      { key: "shadowBlur", type: "number", default: 4, min: 0, max: 10, step: 0.5, unit: "blur", labelKey: "DIMENSIONARIUM_WEATHER.Fields.ShadowBlur", scaleWithIntensity: false },
      { key: "shadowOpacity", type: "number", default: 0.8, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.ShadowOpacity", scaleWithIntensity: true }
    ]
  },
  {
    key: "fog",
    labelKey: "DIMENSIONARIUM_WEATHER.Caps.Fog",
    summaryKey: "DIMENSIONARIUM_WEATHER.Settings.FogMax.Hint",
    fields: [
      { key: "weatherCap", settingKey: "fogMaxOpacity", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Settings.FogMax.Name", hintKey: "DIMENSIONARIUM_WEATHER.Settings.FogMax.Hint", scaleWithIntensity: false },
      // PERF: "unter Tokens" erzwingt in FXMaster (Gambit-Fork) den teuren Masken-/
      // Kompositor-Pfad (mehrere Fullscreen-GPU-Passes pro Frame) — Standard AUS
      { key: "belowTokens", type: "boolean", default: false, labelKey: "DIMENSIONARIUM_WEATHER.Fields.BelowTokens" },
      { key: "tint", type: "color", default: "", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Tint" },
      { key: "scale", type: "number", default: 1, min: 0.1, max: 5, step: 0.1, unit: "x", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Scale", scaleWithIntensity: true },
      { key: "speed", type: "number", default: 0.4, min: 0.1, max: 5, step: 0.1, unit: "speed", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Speed", scaleWithIntensity: true },
      { key: "lifetime", type: "number", default: 4, min: 0.1, max: 5, step: 0.1, unit: "s", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Lifetime", scaleWithIntensity: true },
      { key: "density", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Density", scaleWithIntensity: true },
      { key: "opacity", type: "number", default: 0.7, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Opacity", scaleWithIntensity: true }
    ]
  },
  {
    key: "rain",
    labelKey: "DIMENSIONARIUM_WEATHER.Caps.Rain",
    summaryKey: "DIMENSIONARIUM_WEATHER.Settings.RainMax.Hint",
    fields: [
      { key: "weatherCap", settingKey: "rainMax", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Settings.RainMax.Name", hintKey: "DIMENSIONARIUM_WEATHER.Settings.RainMax.Hint", scaleWithIntensity: false },
      // PERF: "unter Tokens" erzwingt in FXMaster (Gambit-Fork) den teuren Masken-/
      // Kompositor-Pfad (mehrere Fullscreen-GPU-Passes pro Frame) — Standard AUS
      { key: "belowTokens", type: "boolean", default: false, labelKey: "DIMENSIONARIUM_WEATHER.Fields.BelowTokens" },
      { key: "tint", type: "color", default: "", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Tint" },
      { key: "scale", type: "number", default: 1, min: 0.1, max: 3, step: 0.1, unit: "x", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Scale", scaleWithIntensity: true },
      { key: "direction", type: "number", default: 90, min: 0, max: 360, step: 5, unit: "deg", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Direction", scaleWithIntensity: false },
      { key: "speed", type: "number", default: 4, min: 0.1, max: 5, step: 0.1, unit: "speed", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Speed", scaleWithIntensity: true },
      { key: "lifetime", type: "number", default: 3, min: 2, max: 5, step: 0.25, unit: "s", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Lifetime", scaleWithIntensity: true },
      { key: "density", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Density", scaleWithIntensity: true },
      { key: "opacity", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Opacity", scaleWithIntensity: true },
      { key: "splash", type: "number", default: 0.5, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Splash", scaleWithIntensity: true }
    ]
  },
  {
    key: "snow",
    labelKey: "DIMENSIONARIUM_WEATHER.Caps.Snow",
    summaryKey: "DIMENSIONARIUM_WEATHER.Settings.SnowMax.Hint",
    fields: [
      { key: "weatherCap", settingKey: "snowMax", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Settings.SnowMax.Name", hintKey: "DIMENSIONARIUM_WEATHER.Settings.SnowMax.Hint", scaleWithIntensity: false },
      // PERF: "unter Tokens" erzwingt in FXMaster (Gambit-Fork) den teuren Masken-/
      // Kompositor-Pfad (mehrere Fullscreen-GPU-Passes pro Frame) — Standard AUS
      { key: "belowTokens", type: "boolean", default: false, labelKey: "DIMENSIONARIUM_WEATHER.Fields.BelowTokens" },
      { key: "tint", type: "color", default: "", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Tint" },
      { key: "scale", type: "number", default: 1, min: 0.1, max: 3, step: 0.1, unit: "x", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Scale", scaleWithIntensity: true },
      { key: "direction", type: "number", default: 0, min: -180, max: 180, step: 5, unit: "deg", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Direction", scaleWithIntensity: false },
      { key: "speed", type: "number", default: 2, min: 0.1, max: 5, step: 0.1, unit: "speed", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Speed", scaleWithIntensity: true },
      { key: "lifetime", type: "number", default: 4, min: 0.1, max: 5, step: 0.1, unit: "s", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Lifetime", scaleWithIntensity: true },
      { key: "density", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Density", scaleWithIntensity: true },
      { key: "opacity", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Opacity", scaleWithIntensity: true }
    ]
  },
  {
    key: "snowstorm",
    labelKey: "DIMENSIONARIUM_WEATHER.Caps.Snowstorm",
    summaryKey: "DIMENSIONARIUM_WEATHER.Settings.SnowMax.Hint",
    fields: [
      // PERF: "unter Tokens" erzwingt in FXMaster (Gambit-Fork) den teuren Masken-/
      // Kompositor-Pfad (mehrere Fullscreen-GPU-Passes pro Frame) — Standard AUS
      { key: "belowTokens", type: "boolean", default: false, labelKey: "DIMENSIONARIUM_WEATHER.Fields.BelowTokens" },
      { key: "tint", type: "color", default: "", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Tint" },
      { key: "direction", type: "number", default: 0, min: -180, max: 180, step: 5, unit: "deg", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Direction", scaleWithIntensity: false },
      { key: "speed", type: "number", default: 5, min: 0.1, max: 10, step: 0.1, unit: "speed", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Speed", scaleWithIntensity: true },
      { key: "lifetime", type: "number", default: 4, min: 0.1, max: 5, step: 0.1, unit: "s", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Lifetime", scaleWithIntensity: true },
      { key: "density", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Density", scaleWithIntensity: true },
      { key: "opacity", type: "number", default: 1, min: 0, max: 1, step: 0.05, unit: "percent", labelKey: "DIMENSIONARIUM_WEATHER.Fields.Opacity", scaleWithIntensity: true }
    ]
  },
  {
    key: "visibility",
    labelKey: "DIMENSIONARIUM_WEATHER.Caps.Visibility",
    summaryKey: "DIMENSIONARIUM_WEATHER.Settings.VisibilityFloor.Hint",
    fields: [
      { key: "visibilityFloor", type: "number", default: 70, min: 0, max: 100, step: 5, unit: "percentWhole", labelKey: "DIMENSIONARIUM_WEATHER.Settings.VisibilityFloor.Name", scaleWithIntensity: false }
    ]
  },
  {
    key: "storm",
    labelKey: "DIMENSIONARIUM_WEATHER.Caps.Storm",
    summaryKey: "DIMENSIONARIUM_WEATHER.Settings.StormMax.Hint",
    fields: [
      { key: "stormMaxFlashRate", settingKey: "stormMaxFlashRate", type: "number", default: 6, min: 0, max: 20, step: 1, unit: "perMin", labelKey: "DIMENSIONARIUM_WEATHER.Settings.StormMax.Name", hintKey: "DIMENSIONARIUM_WEATHER.Settings.StormMax.Hint", scaleWithIntensity: false }
    ]
  }
];

Hooks.once("init", () => {
  registerSettings();
  registerSceneConfigInjection();
  registerSceneFlagWatcher();
});

Hooks.once("ready", () => {
  refreshPrimaryGMSettingChoices();
  WeatherController.instance = new WeatherController();
  WeatherController.instance.ready();
  setupLoginWeatherAnnouncement();
});

class WeatherDebugSheet extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.api.ApplicationV2
) {
  static DEFAULT_OPTIONS = foundry.utils.mergeObject(super.DEFAULT_OPTIONS, {
    id: `${MODULE_ID}-debug`,
    window: { title: "Dimensionarium Weather Debug" },
    position: { width: 520, height: "auto" },
    tag: "section"
  });

  static PARTS = {
    content: {
      template: `modules/${MODULE_ID}/templates/debug.hbs`
    }
  };

  async _prepareContext(_options) {
    const controller = WeatherController.instance;
    const weather = controller?.lastPayload || null;
    const scene = game.scenes?.viewed || game.scenes?.current || null;
    const flags = scene?.flags?.[MODULE_ID] || {};
    const followWeather = flags.followWeather ?? game.settings.get(MODULE_ID, "defaultWeatherEnabled");
    const followDayNight = flags.followDayNight ?? game.settings.get(MODULE_ID, "defaultDayNightEnabled");
    const excluded = parseExcludedEffects(flags.excludedEffects);
    const intensityMult = flags.intensityMultiplier ?? 1;
    const profile = weather ? applySceneFilters({ ...weather }, excluded, intensityMult) : null;
    const fxEntries = profile ? { ...buildFxEntries(profile), ...buildFxFilters(profile) } : {};

    return {
      weather,
      sceneName: scene?.name || game.i18n.localize("DIMENSIONARIUM_WEATHER.Debug.NoScene"),
      followWeather,
      followDayNight,
      excluded,
      intensityMult,
      profile,
      fxEntries,
      fxList: Object.entries(fxEntries || {}),
      isController: controller ? controller.shouldBeController() : game.user?.isGM,
      lastUpdate: controller?.lastPayload ? new Date().toLocaleString() : game.i18n.localize("DIMENSIONARIUM_WEATHER.Debug.NoData")
    };
  }
}

class WeatherController {
  constructor() {
    this.interval = null;
    this.lastPayload = null;
    this.running = false;
    this.pendingAnnounceTargets = new Set();
    this.socketHandler = this.onSocket.bind(this);
    game.socket.on(WEATHER_SOCKET, this.socketHandler);
    Hooks.on("updateUser", () => this.evaluateController());
    Hooks.on("renderSettingsConfig", (_app, html) => populatePrimaryGMSelect(html));
  }

  ready() {
    this.evaluateController();
  }

  shouldBeController() {
    if (!game.user?.isGM) return false;
    const primaryId = game.settings.get(MODULE_ID, "primaryGM");
    const autoFailover = game.settings.get(MODULE_ID, "autoFailover");
    if (primaryId && primaryId !== game.user.id) {
      const primaryOnline = !!game.users.get(primaryId)?.active;
      if (autoFailover && !primaryOnline) return true;
      return false;
    }
    return true;
  }

  evaluateController() {
    const shouldRun = this.shouldBeController();
    if (shouldRun && !this.running) {
      this.start();
    } else if (!shouldRun && this.running) {
      this.stop();
    }
  }

  start() {
    this.running = true;
    this.pollAndSchedule();
  }

  stop() {
    this.running = false;
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  pollAndSchedule() {
    const minutes = Number(game.settings.get(MODULE_ID, "pollInterval")) || 15;
    this.pollWeather();
    if (this.interval) clearInterval(this.interval);
    this.interval = setInterval(() => this.pollWeather(), minutes * 60 * 1000);
  }

  async pollWeather() {
    if (!this.running) return;
    const coords = getCoordinates();
    try {
      const data = await fetchWeather(coords);
      const weather = mapWeather(data, coords);
      this.lastPayload = weather;
      this.flushPendingAnnouncements();
      await announceWeatherToCurrentUser(weather);
      await applyWeatherToScenes(weather);
      game.socket.emit(WEATHER_SOCKET, { type: "weather-update", payload: weather });
    } catch (err) {
      console.error(`${MODULE_ID} | Weather polling failed`, err);
      ui.notifications?.warn(`${MODULE_ID}: Wetter konnte nicht geladen werden (${err.message})`);
    }
  }

  flushPendingAnnouncements() {
    if (!this.shouldBeController()) return;
    if (!this.lastPayload) return;
    if (!this.pendingAnnounceTargets?.size) return;
    const targets = Array.from(this.pendingAnnounceTargets);
    this.pendingAnnounceTargets.clear();
    game.socket.emit(WEATHER_SOCKET, { type: "announce-weather", payload: { weather: this.lastPayload, targets } });
  }

  async onSocket(data) {
    if (!data) return;
    if (data.type === "weather-update") {
      this.lastPayload = data.payload;
      this.flushPendingAnnouncements();
      await announceWeatherToCurrentUser(this.lastPayload);
      await applyWeatherToScenes(data.payload, { fromSocket: true });
    } else if (data.type === "apply-now") {
      const opts = data.payload?.opts || {};
      await applyLatestWeather("socket-apply", { forceReset: true, ...opts });
    } else if (data.type === "announce-request") {
      const targetId = data.payload?.userId;
      if (!targetId) return;
      if (this.shouldBeController()) {
        this.pendingAnnounceTargets.add(targetId);
        this.flushPendingAnnouncements();
      }
    } else if (data.type === "announce-weather") {
      const targets = data.payload?.targets;
      if (Array.isArray(targets) && targets.length && !targets.includes(game.user?.id)) return;
      const payload = data.payload?.weather;
      if (payload) this.lastPayload = payload;
      await announceWeatherToCurrentUser(this.lastPayload);
    }
  }
}

function registerSettings() {
  game.settings.register(MODULE_ID, "primaryGM", {
    name: "DIMENSIONARIUM_WEATHER.Settings.PrimaryGM.Name",
    hint: "DIMENSIONARIUM_WEATHER.Settings.PrimaryGM.Hint",
    scope: "world",
    config: true,
    type: String,
    default: "",
    choices: buildGMChoices()
  });

  game.settings.register(MODULE_ID, "autoFailover", {
    name: "DIMENSIONARIUM_WEATHER.Settings.AutoFailover.Name",
    hint: "DIMENSIONARIUM_WEATHER.Settings.AutoFailover.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });

  game.settings.register(MODULE_ID, "pollInterval", {
    name: "DIMENSIONARIUM_WEATHER.Settings.PollInterval.Name",
    scope: "world",
    config: true,
    type: Number,
    default: 15,
    range: { min: 5, max: 120, step: 5 }
  });

  game.settings.register(MODULE_ID, "timeOffsetHours", {
    name: "DIMENSIONARIUM_WEATHER.Settings.TimeOffset.Name",
    scope: "world",
    config: true,
    type: Number,
    default: 0,
    range: { min: -12, max: 14, step: 0.5 }
  });

  game.settings.register(MODULE_ID, "performanceScale", {
    name: "DIMENSIONARIUM_WEATHER.Settings.PerformanceScale.Name",
    hint: "DIMENSIONARIUM_WEATHER.Settings.PerformanceScale.Hint",
    scope: "world",
    config: true,
    type: Number,
    default: 1,
    range: { min: 0.05, max: 1, step: 0.05 },
    onChange: () => requestApplyLatestWeather("performanceScale", { forceReset: true })
  });

  game.settings.register(MODULE_ID, "defaultWeatherEnabled", {
    name: "Enable weather by default",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: () => requestApplyLatestWeather("defaultWeatherEnabled", { forceReset: true })
  });

  game.settings.register(MODULE_ID, "defaultDayNightEnabled", {
    name: "Enable day/night by default",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: () => requestApplyLatestWeather("defaultDayNightEnabled", { forceReset: true })
  });

  game.settings.registerMenu(MODULE_ID, "debugWindow", {
    name: "DIMENSIONARIUM_WEATHER.Debug.MenuName",
    label: "DIMENSIONARIUM_WEATHER.Debug.MenuLabel",
    hint: "DIMENSIONARIUM_WEATHER.Debug.MenuHint",
    icon: "fas fa-cloud-sun",
    type: WeatherDebugSheet,
    restricted: false
  });

  refreshPrimaryGMSettingChoices();
}

function buildGMChoices() {
  const choices = { "": game.i18n?.localize?.("None") || "None" };
  const users = game?.users?.contents || (Array.isArray(game?.users) ? game.users : []);
  for (const user of users) {
    if (user?.isGM) choices[user.id] = `${user.name}`;
  }
  return choices;
}

function refreshPrimaryGMSettingChoices() {
  const setting = game.settings.settings.get(`${MODULE_ID}.primaryGM`);
  if (!setting) return;
  setting.choices = buildGMChoices();
}

function populatePrimaryGMSelect(html) {
  const root = html?.find ? html : $(html);
  const select = html?.find?.(`select[name="${MODULE_ID}.primaryGM"]`);
  if (!select?.length) {
    injectManualApplyButton(root);
    return;
  }

  refreshPrimaryGMSettingChoices();
  const setting = game.settings.settings.get(`${MODULE_ID}.primaryGM`);
  const choices = setting?.choices || {};
  const current = game.settings.get(MODULE_ID, "primaryGM") || "";

  select.empty();
  for (const [value, label] of Object.entries(choices)) {
    select.append(`<option value="${value}">${label}</option>`);
  }
  select.val(current);
  injectManualApplyButton(root);
}

function getWeatherTargetScenes() {
  const scenes = game.scenes?.contents || [];
  return scenes.filter((scene) => {
    const flags = scene.flags?.[MODULE_ID] || {};
    const followWeather = flags.followWeather ?? game.settings.get(MODULE_ID, "defaultWeatherEnabled");
    return !!followWeather;
  });
}

function injectManualApplyButton(root) {
  if (!root?.length) return;
  if (root.find(`#${MODULE_ID}-apply-weather-now`).length) return;

  const anchor = root.find(`select[name="${MODULE_ID}.primaryGM"]`).closest(".form-group");
  if (!anchor.length) return;

  const block = $(`
    <div class="form-group">
      <label>Dimensionarium Weather</label>
      <div class="form-fields">
        <button type="button" id="${MODULE_ID}-apply-weather-now" class="button">
          <i class="fas fa-cloud-showers-heavy"></i> Wetter jetzt auf Szenen anwenden
        </button>
      </div>
    </div>
  `);

  block.find(`#${MODULE_ID}-apply-weather-now`).on("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const weatherTargets = getWeatherTargetScenes();
    try {
      await requestApplyLatestWeather("settings-button-apply", { forceReset: true });
      ui.notifications?.info(`${MODULE_ID}: Wetter-Update für ${weatherTargets.length} Szenen angestoßen.`);
    } catch (err) {
      console.error(`${MODULE_ID} | Manual apply failed`, err);
      ui.notifications?.error(`${MODULE_ID}: Wetter-Update fehlgeschlagen. Siehe Konsole.`);
    }
  });

  anchor.after(block);
}

function registerSceneConfigInjection() {
  Hooks.on("renderSceneConfig", (app, html) => {
    const $html = html?.find ? html : $(html);
    const flags = app.document.flags?.[MODULE_ID] || {};
    const followWeather = flags.followWeather ?? game.settings.get(MODULE_ID, "defaultWeatherEnabled");
    const followDayNight = flags.followDayNight ?? game.settings.get(MODULE_ID, "defaultDayNightEnabled");
    const excluded = parseExcludedEffects(flags.excludedEffects);
    const intensityMult = flags.intensityMultiplier ?? 1;
    const excludeOptions = [
      { key: "fog", label: "Fog" },
      { key: "clouds", label: "Clouds" },
      { key: "rain", label: "Rain" },
      { key: "snow", label: "Snow" },
      { key: "storm", label: "Storm" },
      { key: "lightning", label: "Lightning" },
      { key: "wind", label: "Wind" },
      { key: "heatHaze", label: "Heat haze" },
      { key: "frost", label: "Frost" }
    ];

    const block = $(`
      <div class="dimensionarium-weather-card" style="margin-top:0.75rem; padding:0.75rem; border:1px solid var(--color-border-light-primary, #999); border-radius:6px; display:flex; flex-direction:column; gap:0.75rem;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; flex-wrap:wrap;">
          <div>
            <h3 style="margin:0;">Dimensionarium Weather</h3>
            <p style="margin:0; color: var(--color-text-light-6, #666); font-size:12px;">Szenen-Overrides für Wetter und Tag/Nacht.</p>
          </div>
          <div style="display:flex; gap:0.75rem; align-items:center; flex-wrap:wrap;">
            <label style="display:flex; align-items:center; gap:0.35rem; margin:0;">
              <input type="checkbox" name="flags.${MODULE_ID}.followWeather" ${followWeather ? "checked" : ""} />
              ${game.i18n.localize("DIMENSIONARIUM_WEATHER.Scene.FollowWeather")}
            </label>
            <label style="display:flex; align-items:center; gap:0.35rem; margin:0;">
              <input type="checkbox" name="flags.${MODULE_ID}.followDayNight" ${followDayNight ? "checked" : ""} />
              ${game.i18n.localize("DIMENSIONARIUM_WEATHER.Scene.FollowDayNight")}
            </label>
          </div>
        </div>

        <div class="form-fields" style="display:flex; gap:0.75rem; flex-wrap:wrap; margin:0;">
          <label style="flex:1; min-width:180px; margin:0;">
            ${game.i18n.localize("DIMENSIONARIUM_WEATHER.Scene.IntensityMult")}
            <input type="number" step="0.05" min="0" max="1.5" name="flags.${MODULE_ID}.intensityMultiplier" value="${intensityMult}" />
          </label>
        </div>

        <div class="dw-exclude" style="display:flex; flex-direction:column; gap:0.35rem;">
          <div style="display:flex; align-items:center; gap:0.35rem; flex-wrap:wrap;">
            <strong>${game.i18n.localize("DIMENSIONARIUM_WEATHER.Scene.ExcludedEffects")}</strong>
            <small style="color: var(--color-text-light-6, #666);">Deaktiviere einzelne Effekte für diese Szene.</small>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:0.35rem;">
            ${excludeOptions.map(opt => `
              <label style="display:flex; align-items:center; gap:0.35rem; margin:0;">
                <input type="checkbox" data-exclude-effect="${opt.key}" />
                ${opt.label}
              </label>
            `).join("")}
          </div>
          <input type="hidden" name="flags.${MODULE_ID}.excludedEffects" value="" />
        </div>
      </div>
    `);
    const $basicsTab = $html.find('div.tab[data-tab="basics"]');
    $basicsTab.append(block);
    if ($basicsTab.length) app.setPosition({ height: "auto" });

    const $card = $html.find(".dimensionarium-weather-card").last();
    const $excludes = $card.find("[data-exclude-effect]");
    const $hiddenExcluded = $card.find(`input[name="flags.${MODULE_ID}.excludedEffects"]`);

    const syncExcluded = () => {
      const active = $excludes
        .filter((_, el) => el.checked)
        .map((_, el) => $(el).data("exclude-effect"))
        .get();
      $hiddenExcluded.val(active.join(","));
    };

    $excludes.each((_, el) => {
      const effect = $(el).data("exclude-effect");
      el.checked = excluded.includes(effect);
    });
    syncExcluded();
    $excludes.on("change", syncExcluded);
  });
}

function registerSceneFlagWatcher() {
  Hooks.on("updateScene", (scene, data) => {
    const dwFlags = data?.flags?.[MODULE_ID];
    const flagsTouched = typeof dwFlags !== "undefined";
    if (!flagsTouched) return;
    requestApplyLatestWeather("scene-flags-change", { forceReset: true });
  });
}

function getCoordinates() {
  return DEFAULT_COORDS;
}

function defaultFxParamCaps() {
  const caps = {};
  for (const effect of EFFECT_CAP_DEFS) {
    caps[effect.key] = {};
    for (const field of effect.fields) {
      if (field.settingKey) continue;
      caps[effect.key][field.key] = field.default;
    }
  }
  return caps;
}



async function fetchWeather(coords) {
  const params = new URLSearchParams({
    latitude: coords.lat,
    longitude: coords.lon,
    current: ["temperature_2m", "precipitation", "weather_code", "cloud_cover", "wind_speed_10m"].join(","),
    hourly: ["temperature_2m", "precipitation", "weather_code", "cloud_cover", "visibility", "wind_speed_10m"].join(","),
    daily: ["sunrise", "sunset"].join(","),
    timezone: "auto"
  });
  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const resp = await fetch(url, { cache: "no-cache" });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return resp.json();
}

function mapWeather(data, coords) {
  const current = data.current || {};
  const daily = data.daily || {};
  const timeOffset = Number(game.settings.get(MODULE_ID, "timeOffsetHours")) || 0;
  const now = Date.now() + timeOffset * 3600 * 1000;
  const sunrise = daily.sunrise?.length ? Date.parse(daily.sunrise[0]) : now - 1;
  const sunset = daily.sunset?.length ? Date.parse(daily.sunset[0]) : now + 1;
  const isDay = now >= sunrise && now < sunset;

  const weatherCode = current.weather_code ?? 0;
  const precip = Number(current.precipitation ?? 0);
  const temp = Number(current.temperature_2m ?? 5);
  const hasCloudCover = Number.isFinite(Number(current.cloud_cover));
  const cloudCover = hasCloudCover ? clamp01(Number(current.cloud_cover) / 100) : null;
  const wind = Number(current.wind_speed_10m ?? 0);

  let rain = 0;
  let snow = 0;
  if (precip > 0) {
    if (temp <= 1.5) {
      snow = clamp01(precip / 10);
    } else {
      rain = clamp01(precip / 10);
    }
  }

  const base = baseWeatherFromCode(weatherCode);
  rain = Math.max(rain, base.rain || 0);
  snow = Math.max(snow, base.snow || 0);

  let fog = base.fog ?? 0;
  if (Array.isArray(data.hourly?.visibility)) {
    const vis = Number(data.hourly.visibility[0]);
    if (Number.isFinite(vis)) {
      const fogFromVis = vis <= 200 ? 0.4 : vis <= 500 ? 0.25 : vis <= 1500 ? 0.15 : 0;
      fog = Math.max(fog, fogFromVis);
    }
  }

  const clouds = cloudCover ?? clamp01(base.clouds ?? 0);
  const lightning = base.lightning || false;

  // Sanity check: prevent snow if too warm, prevent rain if too cold
  if (temp > 2.0) {
    snow = 0;
  } else if (temp < -2.0) {
    if (rain > 0) snow = Math.max(snow, rain);
    rain = 0;
  }

  return {
    coords,
    time: now,
    isDay,
    weatherCode,
    temp,
    wind,
    rain,
    snow,
    fog,
    clouds,
    lightning
  };
}

function baseWeatherFromCode(code) {
  switch (Number(code)) {
    case 0:
      return { clouds: 0.05 };
    case 1:
      return { clouds: 0.2 };
    case 2:
      return { clouds: 0.35 };
    case 3:
      return { clouds: 0.55 };
    case 45:
    case 48:
      return { fog: 0.3, clouds: 0.4 };
    case 51:
    case 53:
    case 55:
      return { rain: 0.25, clouds: 0.45 };
    case 56:
    case 57:
      return { rain: 0.35, clouds: 0.5 };
    case 61:
      return { rain: 0.35, clouds: 0.5 };
    case 63:
      return { rain: 0.55, clouds: 0.6 };
    case 65:
      return { rain: 0.85, clouds: 0.65 };
    case 66:
    case 67:
      return { rain: 0.7, clouds: 0.6 };
    case 71:
      return { snow: 0.35, clouds: 0.5 };
    case 73:
      return { snow: 0.55, clouds: 0.6 };
    case 75:
    case 77:
      return { snow: 0.8, clouds: 0.65 };
    case 80:
      return { rain: 0.4, clouds: 0.55 };
    case 81:
      return { rain: 0.65, clouds: 0.65 };
    case 82:
      return { rain: 0.9, clouds: 0.7 };
    case 85:
      return { snow: 0.5, clouds: 0.6 };
    case 86:
      return { snow: 0.8, clouds: 0.65 };
    case 95:
      return { rain: 0.7, clouds: 0.7, lightning: true };
    case 96:
    case 99:
      return { rain: 0.85, clouds: 0.75, lightning: true };
    default:
      return { clouds: 0.2 };
  }
}

async function applyWeatherToScenes(weather, opts = {}) {
  if (!weather) return;
  if (!game.user?.isGM) return;
  const scenes = game.scenes?.contents || [];
  for (const scene of scenes) {
    const flags = scene.flags?.[MODULE_ID] || {};
    const followWeather = flags.followWeather ?? game.settings.get(MODULE_ID, "defaultWeatherEnabled");
    const followDayNight = flags.followDayNight ?? game.settings.get(MODULE_ID, "defaultDayNightEnabled");
    if (!followWeather && !followDayNight) {
      await Promise.all([clearFxMaster(scene), resetDayNight(scene)]);
      continue;
    }

    const excluded = parseExcludedEffects(flags.excludedEffects);
    const intensityMult = clampRange(Number(flags.intensityMultiplier ?? 1), 0, 1.5, 1);
    const sceneProfile = applySceneFilters({ ...weather }, excluded, intensityMult);

    if (followWeather) {
      await updateFxMaster(scene, sceneProfile, opts.forceReset);
    } else {
      await clearFxMaster(scene);
    }
    if (followDayNight) {
      await applyDayNight(scene, weather.isDay);
    } else {
      await resetDayNight(scene);
    }
  }
}

// Blitzfrequenz bei Gewitter (fest, das Caps-System wurde entfernt — die Darstellung
// folgt allein den gemessenen Wetterdaten über das Stufen-System).
const STORM_FLASHES_PER_MINUTE = 6;

function applySceneFilters(profile, excluded, mult) {
  const result = { ...profile };
  if (excluded.includes("fog")) result.fog = 0;
  if (excluded.includes("clouds")) result.clouds = 0;
  if (excluded.includes("rain")) result.rain = 0;
  if (excluded.includes("snow")) result.snow = 0;
  if (excluded.includes("storm") || excluded.includes("lightning")) result.lightning = false;

  result.fog = clamp01((result.fog || 0) * mult);
  result.clouds = clamp01((result.clouds || 0) * mult);
  result.rain = clamp01((result.rain || 0) * mult);
  result.snow = clamp01((result.snow || 0) * mult);

  result.flash = STORM_FLASHES_PER_MINUTE;
  return result;
}

async function updateFxMaster(scene, profile, forceReset = false) {
  if (!scene) return;
  await writeFxFlag(scene, "effects", buildFxEntries(profile), forceReset);
  await writeFxFlag(scene, "filters", buildFxFilters(profile), forceReset);
}

async function writeFxFlag(scene, flagKey, entries, forceReset = false) {
  const existing = scene.getFlag("fxmaster", flagKey) || {};
  const ownKeys = Object.keys(existing).filter((key) => key.startsWith(FX_PREFIX));

  // Nur eigene Einträge anfassen — manuell über FXMaster angelegte Effekte bleiben erhalten
  if (forceReset && ownKeys.length) {
    const removals = Object.fromEntries(ownKeys.map((key) => [`-=${key}`, null]));
    await scene.setFlag("fxmaster", flagKey, removals);
    if (Object.keys(entries).length > 0) {
      await scene.setFlag("fxmaster", flagKey, entries);
    }
    return;
  }

  const updates = { ...entries };
  for (const key of ownKeys) {
    if (!entries[key]) updates[`-=${key}`] = null;
  }

  if (Object.keys(updates).length > 0) {
    await scene.setFlag("fxmaster", flagKey, updates);
  }
}

// FXMaster interpretiert "density" als absolute Partikeldichte pro Grid-Zelle mit
// effekt-spezifischen Wertebereichen (Fog default 0.08/max 0.15, Clouds default 0.03/max 0.2,
// Rain/Snow default 0.5/max 5). Unsere 0-1-Wetterintensität muss darauf abgebildet werden,
// sonst explodiert die Partikelzahl (maxParticles = density × densityScalar × Grid-Zellen).
const FX_DENSITY_TUNING = {
  rain: { min: 0.1, heavy: 5 },
  snow: { min: 0.1, heavy: 5 },
  snowstorm: { min: 0.05, heavy: 1 },
  clouds: { min: 0.001, heavy: 0.2 },
  fog: { min: 0.01, heavy: 0.15 }
};

// Fallback-Ranges, falls CONFIG.fxmaster zur Laufzeit nicht verfügbar ist
// (Werte aus FXMaster-Parameterdefinitionen).
const FX_PARAM_RANGE_FALLBACK = {
  rain: { density: { min: 0.1, max: 5 }, speed: { min: 0.1, max: 5 }, lifetime: { min: 2, max: 5 }, scale: { min: 0.1, max: 5 }, alpha: { min: 0, max: 1 } },
  snow: { density: { min: 0.1, max: 5 }, speed: { min: 0.1, max: 5 }, lifetime: { min: 0.1, max: 5 }, scale: { min: 0.1, max: 5 }, alpha: { min: 0, max: 1 } },
  snowstorm: { density: { min: 0.05, max: 1 }, speed: { min: 0.1, max: 10 }, lifetime: { min: 0.1, max: 5 }, scale: { min: 0.1, max: 5 }, alpha: { min: 0, max: 1 } },
  clouds: { density: { min: 0.001, max: 0.2 }, speed: { min: 0.1, max: 5 }, lifetime: { min: 0.1, max: 5 }, scale: { min: 0.1, max: 5 }, alpha: { min: 0, max: 1 }, shadowRotation: { min: 0, max: 360 }, shadowDistance: { min: 0, max: 300 }, shadowBlur: { min: 0, max: 20 }, shadowOpacity: { min: 0, max: 1 } },
  fog: { density: { min: 0.01, max: 0.15 }, speed: { min: 0.1, max: 5 }, lifetime: { min: 0.1, max: 5 }, scale: { min: 0.1, max: 5 }, alpha: { min: 0, max: 1 } }
};

function getFxParamRange(type, key) {
  const param = CONFIG?.fxmaster?.particleEffects?.[type]?.parameters?.[key];
  const fallback = FX_PARAM_RANGE_FALLBACK[type]?.[key] || {};
  const min = Number.isFinite(Number(param?.min)) ? Number(param.min) : fallback.min;
  const max = Number.isFinite(Number(param?.max)) ? Number(param.max) : fallback.max;
  return { min, max };
}

function clampFxOption(type, key, value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return undefined;
  const param = CONFIG?.fxmaster?.particleEffects?.[type]?.parameters?.[key];
  if (param?.__fxmInternalRange && typeof CONFIG?.fxmaster?.compressNormalizedRangeValue === "function") {
    return CONFIG.fxmaster.compressNormalizedRangeValue(param, num);
  }
  const { min, max } = getFxParamRange(type, key);
  if (Number.isFinite(min) && num < min) return min;
  if (Number.isFinite(max) && num > max) return max;
  return num;
}

// Globaler Performance-Multiplikator (Welt-Setting): skaliert jede Effekt-Dichte als
// letzten Schritt. Die Partikelzahl (und damit die Frame-Kosten von FXMaster) skaliert
// proportional mit.
function getPerformanceScale() {
  try {
    const v = Number(game.settings.get(MODULE_ID, "performanceScale"));
    return Number.isFinite(v) && v > 0 && v <= 1 ? v : 1;
  } catch (_err) {
    return 1;
  }
}

// Wetterintensität (0-1, nach Caps/Multiplikator) wird in 4 benannte Stufen quantisiert,
// damit jede Wetterlage eine klar unterscheidbare Ausprägung hat statt beliebiger
// Zwischenwerte. Die Stufen gelten je Effekttyp unabhängig und mischen sich frei
// (z. B. "Sehr stark" bewölkt + "Leicht" Regen). Unter 2 % bleibt der Effekt aus.
const INTENSITY_TIERS = [
  { key: "VeryLight", upTo: 0.25, value: 0.15 },
  { key: "Light", upTo: 0.5, value: 0.4 },
  { key: "Heavy", upTo: 0.75, value: 0.7 },
  { key: "VeryHeavy", upTo: Infinity, value: 1 }
];

function tierFor(intensity) {
  const v = clamp01(intensity);
  if (v <= 0.02) return null;
  return INTENSITY_TIERS.find(t => v <= t.upTo) ?? INTENSITY_TIERS[INTENSITY_TIERS.length - 1];
}

function tierLabel(intensity) {
  const tier = tierFor(intensity);
  return tier ? game.i18n.localize(`DIMENSIONARIUM_WEATHER.Tiers.${tier.key}`) : "";
}

function mapIntensityToFxDensity(type, intensity) {
  const perf = getPerformanceScale();
  const normalizedIntensity = clamp01(intensity);
  const param = CONFIG?.fxmaster?.particleEffects?.[type]?.parameters?.density;
  if (param?.__fxmInternalRange) {
    return clampRange(normalizedIntensity * perf, Number(param.min) || 0, Number(param.max) || 1, normalizedIntensity * perf);
  }
  const tuning = FX_DENSITY_TUNING[type];
  if (!tuning) return clampFxOption(type, "density", normalizedIntensity * perf);
  const target = (tuning.min + normalizedIntensity * (tuning.heavy - tuning.min)) * perf;
  return clampFxOption(type, "density", target);
}

function normalizeFxDirection(deg) {
  const num = Number(deg) || 0;
  return ((num % 360) + 360) % 360;
}

function buildFxEntries(profile) {
  const entries = {};
  // Visual parameters stay at known-good defaults. The settings dialog only
  // scales measured weather intensity instead of stacking technical modifiers.
  const caps = defaultFxParamCaps();
  const wind = Number(profile.wind || 0);

  const getNum = (effectKey, fieldKey, fallback) => {
    const cap = caps?.[effectKey]?.[fieldKey];
    const num = Number(cap);
    return Number.isFinite(num) ? num : fallback;
  };
  const getBool = (effectKey, fieldKey, fallback) => {
    const cap = caps?.[effectKey]?.[fieldKey];
    if (typeof cap === "boolean") return cap;
    return fallback;
  };
  // FXMaster erwartet tint als { apply, value }, nicht als nackten Hex-String
  const getTint = (effectKey) => {
    const val = String(caps?.[effectKey]?.tint ?? "").trim();
    return val ? { apply: true, value: val } : undefined;
  };

  // Rain — Stufe (Sehr leicht … Sehr stark) statt Rohwert
  {
    const tier = tierFor(profile.rain);
    if (tier) {
      const intensity = tier.value;
      const speedBase = getNum("rain", "speed", 4);
      entries[`${FX_PREFIX}-rain`] = {
        type: "rain",
        options: {
          density: mapIntensityToFxDensity("rain", intensity),
          speed: clampFxOption("rain", "speed", speedBase * (1 + wind / 30)),
          alpha: clampFxOption("rain", "alpha", getNum("rain", "opacity", 1)),
          splash: getNum("rain", "splash", 0.5) > 0,
          scale: clampFxOption("rain", "scale", getNum("rain", "scale", 1)),
          direction: normalizeFxDirection(getNum("rain", "direction", 90)),
          lifetime: clampFxOption("rain", "lifetime", getNum("rain", "lifetime", 3)),
          tint: getTint("rain"),
          belowTokens: getBool("rain", "belowTokens", false),
          // Vogelperspektive: Tropfen fallen von oben herab statt als schräge Streifen
          topDown: true
        }
      };
    }
  }

  // Snow / Snowstorm (bei starkem Schneefall und viel Wind) — Stufe statt Rohwert
  {
    const useStorm = (profile.snow || 0) >= 0.5 && wind >= 35;
    const effectKey = useStorm ? "snowstorm" : "snow";
    const tier = tierFor(profile.snow);
    if (tier) {
      const intensity = tier.value;
      const speedBase = getNum(effectKey, "speed", useStorm ? 5 : 2);
      entries[`${FX_PREFIX}-${effectKey}`] = {
        type: effectKey,
        options: {
          density: mapIntensityToFxDensity(effectKey, intensity),
          speed: clampFxOption(effectKey, "speed", speedBase * (1 + wind / 60)),
          alpha: clampFxOption(effectKey, "alpha", getNum(effectKey, "opacity", 1)),
          scale: clampFxOption(effectKey, "scale", getNum(effectKey, "scale", 1)),
          direction: normalizeFxDirection(getNum(effectKey, "direction", 0)),
          lifetime: clampFxOption(effectKey, "lifetime", getNum(effectKey, "lifetime", useStorm ? 4 : 6)),
          tint: getTint(effectKey),
          belowTokens: getBool(effectKey, "belowTokens", false)
        }
      };
    }
  }

  // Clouds — Stufe statt Rohwert
  {
    const tier = tierFor(profile.clouds);
    if (tier) {
      const intensity = tier.value;
      entries[`${FX_PREFIX}-clouds`] = {
        type: "clouds",
        options: {
          // Larger sprites preserve cloud coverage with substantially fewer particles.
          density: mapIntensityToFxDensity("clouds", intensity * 0.45),
          scale: clampFxOption("clouds", "scale", getNum("clouds", "scale", 1.8)),
          speed: clampFxOption("clouds", "speed", getNum("clouds", "speed", 1)),
          lifetime: clampFxOption("clouds", "lifetime", getNum("clouds", "lifetime", 4)),
          alpha: clampFxOption("clouds", "alpha", getNum("clouds", "opacity", 1)),
          direction: normalizeFxDirection(getNum("clouds", "direction", 0)),
          tint: getTint("clouds"),
          belowTokens: getBool("clouds", "belowTokens", false),
          // FXMaster-Parameternamen: dropShadow/shadowRotation; unsere Caps speichern
          // shadowPosition als 0-1-Anteil und shadowDistance in 0-2 (0.5 ≙ FXMaster-Default 70px)
          dropShadow: getBool("clouds", "shadow", false),
          shadowOnly: getBool("clouds", "shadowOnly", false),
          shadowRotation: clampFxOption("clouds", "shadowRotation", normalizeFxDirection(getNum("clouds", "shadowPosition", 0.5) * 360)),
          shadowDistance: clampFxOption("clouds", "shadowDistance", getNum("clouds", "shadowDistance", 0.5) * 140),
          shadowBlur: clampFxOption("clouds", "shadowBlur", getNum("clouds", "shadowBlur", 4)),
          shadowOpacity: clampFxOption("clouds", "shadowOpacity", getNum("clouds", "shadowOpacity", 0.8))
        }
      };
    }
  }

  // Fog — Stufe statt Rohwert
  {
    const tier = tierFor(profile.fog);
    if (tier) {
      const intensity = tier.value;
      entries[`${FX_PREFIX}-fog`] = {
        type: "fog",
        options: {
          density: mapIntensityToFxDensity("fog", intensity),
          scale: clampFxOption("fog", "scale", getNum("fog", "scale", 1)),
          speed: clampFxOption("fog", "speed", getNum("fog", "speed", 0.4)),
          lifetime: clampFxOption("fog", "lifetime", getNum("fog", "lifetime", 4)),
          alpha: clampFxOption("fog", "alpha", getNum("fog", "opacity", 0.7)),
          tint: getTint("fog"),
          belowTokens: getBool("fog", "belowTokens", false)
        }
      };
    }
  }

  return entries;
}

// Lightning ist in FXMaster ein Filter (Scene-Flag "filters"), kein Partikeleffekt.
// frequency ist die Blitz-Periode in Millisekunden (100-30000).
function buildFxFilters(profile) {
  const filters = {};
  const flashPerMinute = Number(profile?.flash) || 0;
  if (profile?.lightning && flashPerMinute > 0) {
    filters[`${FX_PREFIX}-lightning`] = {
      type: "lightning",
      options: {
        frequency: clampRange(60000 / flashPerMinute, 100, 30000, 5000),
        spark_duration: 500,
        brightness: 1.3
      }
    };
  }
  return filters;
}

async function clearFxMaster(scene) {
  if (!scene) return;
  for (const flagKey of ["effects", "filters"]) {
    const existing = scene.getFlag("fxmaster", flagKey) || {};
    const updates = {};

    for (const key of Object.keys(existing)) {
      if (key.startsWith(FX_PREFIX)) {
        updates[`-=${key}`] = null;
      }
    }

    if (Object.keys(updates).length > 0) {
      await scene.setFlag("fxmaster", flagKey, updates);
    }
  }
}

async function applyDayNight(scene, isDay) {
  const targetDarkness = isDay ? 0.1 : 0.8;
  const update = {};
  const currentDarkness = scene?.environment?.darknessLevel ?? 0;
  if (Math.abs(currentDarkness - targetDarkness) > 0.01) update["environment.darknessLevel"] = targetDarkness;
  if (Object.keys(update).length) await scene.update(update, { animate: false });
}

async function resetDayNight(scene) {
  if (!scene) return;
  const update = {};
  const currentDarkness = scene?.environment?.darknessLevel ?? 0;
  if (Math.abs(currentDarkness - 0) > 0.01) update["environment.darknessLevel"] = 0;
  if (Object.keys(update).length) await scene.update(update, { animate: false });
}

function parseExcludedEffects(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    return raw
      .split(/[,\\s]+/)
      .map(s => s.trim())
      .filter(Boolean);
  }
  return [];
}

function clamp01(val) {
  return Math.min(1, Math.max(0, Number(val) || 0));
}

function clampRange(val, min, max, fallback) {
  const num = Number(val);
  if (Number.isFinite(num)) return Math.min(Math.max(num, min), max);
  return fallback;
}

function setupLoginWeatherAnnouncement() {
  requestWeatherAnnouncement();
}

function requestWeatherAnnouncement() {
  if (hasAnnouncedWeather) return;
  const controller = WeatherController.instance;
  if (controller?.lastPayload) {
    announceWeatherToCurrentUser(controller.lastPayload);
    return;
  }
  const userId = game.user?.id;
  if (!userId) return;
  game.socket.emit(WEATHER_SOCKET, { type: "announce-request", payload: { userId } });
}

async function announceWeatherToCurrentUser(weather) {
  if (hasAnnouncedWeather) return;
  if (!weather) return;
  const content = buildWeatherChatContent(weather);
  if (!content) return;
  const whisper = game.user?.id ? [game.user.id] : [];
  const speaker = { alias: game.i18n.localize("DIMENSIONARIUM_WEATHER.Chat.Speaker") || "Weather" };
  try {
    await ChatMessage.create({ content, whisper, speaker });
    hasAnnouncedWeather = true;
  } catch (err) {
    console.error(`${MODULE_ID} | Failed to post weather chat`, err);
  }
}

function buildWeatherChatContent(weather) {
  if (!weather) return "";
  const conditionKey = `DIMENSIONARIUM_WEATHER.Chat.Condition.${pickConditionKey(weather)}`;
  const condition = game.i18n.localize(conditionKey);
  // Aktive Effekte zeigen zusätzlich ihre dargestellte Stufe (Sehr leicht … Sehr stark)
  const withTier = (line, intensity) => {
    const label = tierLabel(intensity);
    return label ? `${line} – ${label}` : line;
  };
  const lines = [
    `<strong>${game.i18n.localize("DIMENSIONARIUM_WEATHER.Chat.Title")}</strong>`,
    game.i18n.format("DIMENSIONARIUM_WEATHER.Chat.ConditionLabel", { condition }),
    game.i18n.format("DIMENSIONARIUM_WEATHER.Chat.Temp", { temp: formatNumber(weather.temp) }),
    game.i18n.format("DIMENSIONARIUM_WEATHER.Chat.Wind", { wind: formatNumber(weather.wind) }),
    withTier(game.i18n.format("DIMENSIONARIUM_WEATHER.Chat.Clouds", { value: formatPercent(weather.clouds) }), weather.clouds),
    withTier(game.i18n.format("DIMENSIONARIUM_WEATHER.Chat.Rain", { value: formatPercent(weather.rain) }), weather.rain),
    withTier(game.i18n.format("DIMENSIONARIUM_WEATHER.Chat.Snow", { value: formatPercent(weather.snow) }), weather.snow),
    withTier(game.i18n.format("DIMENSIONARIUM_WEATHER.Chat.Fog", { value: formatPercent(weather.fog) }), weather.fog),
    game.i18n.localize(weather.isDay ? "DIMENSIONARIUM_WEATHER.Chat.Day" : "DIMENSIONARIUM_WEATHER.Chat.Night")
  ];
  return lines.filter(Boolean).join("<br />");
}

function pickConditionKey(profile) {
  if (profile?.lightning) return "Thunderstorm";
  if ((profile?.snow || 0) >= 0.6) return "HeavySnow";
  if ((profile?.snow || 0) > 0.05) return "Snow";
  if ((profile?.rain || 0) >= 0.6) return "HeavyRain";
  if ((profile?.rain || 0) > 0.05) return "Rain";
  if ((profile?.fog || 0) >= 0.25) return "Fog";
  if ((profile?.clouds || 0) >= 0.7) return "Cloudy";
  if ((profile?.clouds || 0) >= 0.35) return "PartlyCloudy";
  return "Clear";
}

function formatPercent(value) {
  return Math.round(clamp01(Number(value) || 0) * 100);
}

function formatNumber(value, digits = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "-";
  return num.toFixed(digits);
}

async function requestApplyLatestWeather(reason = "manual-apply", opts = {}) {
  const controller = WeatherController.instance;
  const isController = controller ? controller.shouldBeController() : game.user?.isGM;
  if (isController) {
    await applyLatestWeather(reason, opts);
  } else {
    game.socket.emit(WEATHER_SOCKET, { type: "apply-now", payload: { reason, opts } });
  }
}

async function applyLatestWeather(reason = "manual-apply", opts = {}) {
  const controller = WeatherController.instance;
  const weather = controller?.lastPayload;
  if (controller && controller.running && !weather) {
    await controller.pollWeather();
    return;
  }
  const payload = weather || { isDay: true };
  await applyWeatherToScenes(payload, { ...opts, reason });
}
