/**
 * FarmTracker v1.0 — Zero-dependency Firebase Firestore Analytics SDK
 * Dành cho dự án "Nông Trại Của Minh" (chạy miễn phí trên gói Firebase Spark)
 *
 * Chức năng:
 * - Thu thập IP công khai + vị trí địa lý gần đúng (multi-provider fallback)
 * - Thu thập thông tin thiết bị, trình duyệt (nhận diện Instagram/TikTok/Zalo In-App Browser), UTM, referrer
 * - Đo lường phễu 5 giai đoạn (Stage 0 -> Stage 4):
 *     0_page_open      : Mở trang
 *     1_first_move     : Bắt đầu tương tác / di chuyển
 *     2_exploring      : Ghé thăm công trình (home, shop, board, crops, mail)
 *     3_completed_all  : Hoàn thành ghé đủ 5/5 công trình
 *     4_outbound_click : Bấm liên kết ngoài (Instagram, TikTok, Email...)
 * - Ghi trực tiếp lên Firestore REST API (hỗ trợ `keepalive: true` khi đóng tab mobile)
 * - Cập nhật bộ đếm tổng hợp `daily_funnel/{YYYY-MM-DD}` để xem ngay trên Firebase Console
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.FarmTracker = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var DEFAULT_LOCATIONS = ["home", "shop", "board", "crops", "mail"];
  var VALID_METHODS = ["joystick", "tap", "keyboard", "shortcut", "auto", "unknown"];

  var STAGES = [
    { level: 0, name: "0_page_open" },
    { level: 1, name: "1_first_move" },
    { level: 2, name: "2_exploring" },
    { level: 3, name: "3_completed_all" },
    { level: 4, name: "4_outbound_click" }
  ];

  var DEFAULT_IP_PROVIDERS = [
    {
      name: "ipwho.is",
      url: "https://ipwho.is/",
      parse: function (data) {
        if (!data || data.success === false || !data.ip) return null;
        return {
          ip: safeStr(data.ip, 64),
          geo: {
            country: safeStr(data.country, 80),
            countryCode: safeStr(data.country_code, 8),
            region: safeStr(data.region, 80),
            city: safeStr(data.city, 80),
            isp: safeStr(data.connection && data.connection.isp, 120),
            timezone: safeStr(data.timezone && data.timezone.id, 64)
          }
        };
      }
    },
    {
      name: "geojs.io",
      url: "https://get.geojs.io/v1/ip/geo.json",
      parse: function (data) {
        if (!data || !data.ip) return null;
        return {
          ip: safeStr(data.ip, 64),
          geo: {
            country: safeStr(data.country, 80),
            countryCode: safeStr(data.country_code, 8),
            region: safeStr(data.region, 80),
            city: safeStr(data.city, 80),
            isp: safeStr(data.organization_name || data.organization, 120),
            timezone: safeStr(data.timezone, 64)
          }
        };
      }
    },
    {
      name: "ipify",
      url: "https://api64.ipify.org?format=json",
      parse: function (data) {
        if (!data || !data.ip) return null;
        return {
          ip: safeStr(data.ip, 64),
          geo: {}
        };
      }
    }
  ];

  // ===========================================================================
  // Pure Utility Helpers
  // ===========================================================================

  function safeStr(val, maxLen) {
    if (val === null || val === undefined) return "";
    var s = String(val).trim();
    return maxLen && s.length > maxLen ? s.slice(0, maxLen) : s;
  }

  function randomId(len) {
    var chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    var out = "";
    var cryptoObj = typeof crypto !== "undefined" ? crypto : null;
    if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
      var arr = new Uint8Array(len);
      cryptoObj.getRandomValues(arr);
      for (var i = 0; i < len; i++) {
        out += chars[arr[i] % chars.length];
      }
      return out;
    }
    for (var j = 0; j < len; j++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatDateParts(date, tzOffsetMinutes) {
    var offsetMs = (typeof tzOffsetMinutes === "number" ? tzOffsetMinutes : 420) * 60000;
    var shifted = new Date(date.getTime() + offsetMs);
    var y = shifted.getUTCFullYear();
    var m = pad2(shifted.getUTCMonth() + 1);
    var d = pad2(shifted.getUTCDate());
    var hh = pad2(shifted.getUTCHours());
    var mm = pad2(shifted.getUTCMinutes());
    var ss = pad2(shifted.getUTCSeconds());
    return {
      dateKey: y + "-" + m + "-" + d,
      compactStamp: y + m + d + "_" + hh + mm + ss
    };
  }

  function generateSessionId(now, tzOffsetMinutes) {
    var parts = formatDateParts(now, tzOffsetMinutes);
    return parts.compactStamp + "_" + randomId(8);
  }

  // ===========================================================================
  // Firestore REST Value Encoding
  // ===========================================================================

  function encodeValue(val) {
    if (val === null || val === undefined) {
      return { nullValue: null };
    }
    if (typeof val === "boolean") {
      return { booleanValue: val };
    }
    if (typeof val === "number") {
      if (!isFinite(val)) return { integerValue: "0" };
      if (Math.floor(val) === val) {
        return { integerValue: String(val) };
      }
      return { doubleValue: val };
    }
    if (typeof val === "string") {
      return { stringValue: val };
    }
    if (Array.isArray(val)) {
      if (val.length === 0) return { arrayValue: {} };
      return {
        arrayValue: {
          values: val.map(encodeValue)
        }
      };
    }
    if (typeof val === "object") {
      var fields = encodeFields(val);
      if (Object.keys(fields).length === 0) return { mapValue: {} };
      return {
        mapValue: { fields: fields }
      };
    }
    return { stringValue: String(val) };
  }

  function encodeFields(obj) {
    var fields = {};
    if (!obj || typeof obj !== "object") return fields;
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (obj[k] !== undefined) {
        fields[k] = encodeValue(obj[k]);
      }
    }
    return fields;
  }

  // ===========================================================================
  // Device, Browser & Traffic Context Detection
  // ===========================================================================

  function detectDeviceInfo(env) {
    var win = env && env.win ? env.win : (typeof window !== "undefined" ? window : null);
    var nav = env && env.nav ? env.nav : (typeof navigator !== "undefined" ? navigator : null);
    var ua = safeStr(nav && nav.userAgent, 300);

    var browser = "Other";
    if (/Instagram/i.test(ua)) browser = "Instagram In-App";
    else if (/BytedanceWebview|TikTok|musical_ly/i.test(ua)) browser = "TikTok In-App";
    else if (/Barcelona/i.test(ua)) browser = "Threads In-App";
    else if (/Messenger/i.test(ua)) browser = "Messenger In-App";
    else if (/FBAN|FBAV/i.test(ua)) browser = "Facebook In-App";
    else if (/Zalo/i.test(ua)) browser = "Zalo In-App";
    else if (/Line\//i.test(ua)) browser = "LINE In-App";
    else if (/Edg/i.test(ua)) browser = "Edge";
    else if (/SamsungBrowser/i.test(ua)) browser = "Samsung Internet";
    else if (/Firefox|FxiOS/i.test(ua)) browser = "Firefox";
    else if (/CriOS|Chrome/i.test(ua)) browser = "Chrome";
    else if (/Safari/i.test(ua)) browser = "Safari";

    var os = "Other";
    if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
    else if (/Android/i.test(ua)) os = "Android";
    else if (/Windows/i.test(ua)) os = "Windows";
    else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
    else if (/Linux/i.test(ua)) os = "Linux";

    var type = "desktop";
    if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
      type = "tablet";
    } else if (/Mobile|iPhone|iPod|Android|Instagram|TikTok|Zalo/i.test(ua)) {
      type = "mobile";
    }

    var screenW = win && win.screen ? win.screen.width : 0;
    var screenH = win && win.screen ? win.screen.height : 0;
    var viewW = win ? (win.innerWidth || 0) : 0;
    var viewH = win ? (win.innerHeight || 0) : 0;
    var dpr = win && win.devicePixelRatio ? Number(win.devicePixelRatio.toFixed(2)) : 1;
    var touch = Boolean(
      (win && "ontouchstart" in win) ||
      (nav && typeof nav.maxTouchPoints === "number" && nav.maxTouchPoints > 0)
    );
    var reducedMotion = Boolean(
      win && typeof win.matchMedia === "function" &&
      win.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    var timezone = "";
    try {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (_) {
      timezone = "";
    }

    return {
      type: type,
      os: os,
      browser: browser,
      userAgent: ua,
      screen: screenW && screenH ? screenW + "x" + screenH : "",
      viewport: viewW && viewH ? viewW + "x" + viewH : "",
      pixelRatio: dpr,
      touch: touch,
      language: safeStr(nav && nav.language, 24),
      timezone: safeStr(timezone, 64),
      reducedMotion: reducedMotion
    };
  }

  function detectTrafficInfo(env, deviceInfo) {
    var win = env && env.win ? env.win : (typeof window !== "undefined" ? window : null);
    var doc = env && env.doc ? env.doc : (typeof document !== "undefined" ? document : null);
    var referrer = safeStr(doc && doc.referrer, 300);
    var referrerHost = "";
    if (referrer) {
      try {
        referrerHost = new URL(referrer).hostname.toLowerCase();
      } catch (_) {
        referrerHost = "";
      }
    }

    var landingUrl = safeStr(win && win.location ? win.location.href : "", 300);
    var utmSource = "";
    var utmMedium = "";
    var utmCampaign = "";
    try {
      var search = win && win.location ? win.location.search : "";
      if (search && typeof URLSearchParams !== "undefined") {
        var params = new URLSearchParams(search);
        utmSource = safeStr(params.get("utm_source"), 64).toLowerCase();
        utmMedium = safeStr(params.get("utm_medium"), 64).toLowerCase();
        utmCampaign = safeStr(params.get("utm_campaign"), 64).toLowerCase();
      }
    } catch (_) {
      // ignore invalid query strings
    }

    var browser = (deviceInfo && deviceInfo.browser) || "";
    var sourceBucket = "direct";
    if (
      utmSource.indexOf("ig") === 0 ||
      utmSource.indexOf("instagram") !== -1 ||
      referrerHost.indexOf("instagram.com") !== -1 ||
      browser === "Instagram In-App"
    ) {
      sourceBucket = "instagram";
    } else if (
      utmSource.indexOf("tiktok") !== -1 ||
      referrerHost.indexOf("tiktok.com") !== -1 ||
      browser === "TikTok In-App"
    ) {
      sourceBucket = "tiktok";
    } else if (referrerHost || utmSource) {
      sourceBucket = "other";
    }

    return {
      referrer: referrer,
      referrerHost: safeStr(referrerHost, 120),
      utmSource: utmSource,
      utmMedium: utmMedium,
      utmCampaign: utmCampaign,
      landingUrl: landingUrl,
      sourceBucket: sourceBucket
    };
  }

  // ===========================================================================
  // Visitor Persistence (safe in private/incognito browsers)
  // ===========================================================================

  function loadOrCreateVisitor(storage) {
    var VID_KEY = "farm_tracker_vid";
    var COUNT_KEY = "farm_tracker_visits";
    var visitorId = "";
    var visitNumber = 1;
    var isReturning = false;

    try {
      if (storage) {
        visitorId = safeStr(storage.getItem(VID_KEY), 64);
        var prevVisits = parseInt(storage.getItem(COUNT_KEY) || "0", 10);
        if (visitorId && visitorId.length >= 8) {
          isReturning = true;
          visitNumber = (isFinite(prevVisits) && prevVisits >= 1 ? prevVisits : 1) + 1;
        } else {
          visitorId = "v_" + randomId(16);
          isReturning = false;
          visitNumber = 1;
        }
        storage.setItem(VID_KEY, visitorId);
        storage.setItem(COUNT_KEY, String(visitNumber));
        return { visitorId: visitorId, isReturning: isReturning, visitNumber: visitNumber };
      }
    } catch (_) {
      // Storage blocked (e.g., strict private mode)
    }

    return {
      visitorId: "v_" + randomId(16),
      isReturning: false,
      visitNumber: 1
    };
  }

  // ===========================================================================
  // Tracker Instance Factory
  // ===========================================================================

  function createTracker(userConfig, envOverrides) {
    var env = envOverrides || {};
    var fetchFn = env.fetch || (typeof fetch === "function" ? fetch.bind(globalThis) : null);
    var storage = "storage" in env
      ? env.storage
      : (typeof localStorage !== "undefined" ? localStorage : null);
    var nowFn = env.now || function () { return new Date(); };

    var cfg = {
      projectId: safeStr(userConfig && userConfig.projectId, 128),
      apiKey: safeStr(userConfig && userConfig.apiKey, 128),
      debug: Boolean(userConfig && userConfig.debug),
      enableEventLog: userConfig && userConfig.enableEventLog !== undefined ? Boolean(userConfig.enableEventLog) : true,
      enableDailyFunnel: userConfig && userConfig.enableDailyFunnel !== undefined ? Boolean(userConfig.enableDailyFunnel) : true,
      autoCapture: userConfig && userConfig.autoCapture !== undefined ? Boolean(userConfig.autoCapture) : true,
      respectDnt: Boolean(userConfig && userConfig.respectDnt),
      timezoneOffsetMinutes: typeof (userConfig && userConfig.timezoneOffsetMinutes) === "number"
        ? userConfig.timezoneOffsetMinutes
        : 420,
      ipInitialWaitMs: typeof (userConfig && userConfig.ipInitialWaitMs) === "number"
        ? userConfig.ipInitialWaitMs
        : 1200,
      ipProviderTimeoutMs: typeof (userConfig && userConfig.ipProviderTimeoutMs) === "number"
        ? userConfig.ipProviderTimeoutMs
        : 3500,
      locations: Array.isArray(userConfig && userConfig.locations) && userConfig.locations.length > 0
        ? userConfig.locations.slice(0, 10)
        : DEFAULT_LOCATIONS.slice(),
      ipProviders: Array.isArray(userConfig && userConfig.ipProviders)
        ? userConfig.ipProviders
        : DEFAULT_IP_PROVIDERS
    };

    var isConfigured = Boolean(
      cfg.projectId &&
      cfg.apiKey &&
      cfg.projectId.indexOf("YOUR_") !== 0 &&
      cfg.apiKey.indexOf("YOUR_") !== 0
    );

    var debugListeners = [];
    function log(level, msg, data) {
      var entry = { time: new Date().toISOString(), level: level, msg: msg, data: data || null };
      for (var i = 0; i < debugListeners.length; i++) {
        try { debugListeners[i](entry); } catch (_) {}
      }
      if (cfg.debug && typeof console !== "undefined") {
        var fn = console[level] || console.log;
        if (data !== undefined) fn.call(console, "[FarmTracker]", msg, data);
        else fn.call(console, "[FarmTracker]", msg);
      }
    }

    var startDate = nowFn();
    var startMs = startDate.getTime();
    var dateParts = formatDateParts(startDate, cfg.timezoneOffsetMinutes);
    var sessionId = generateSessionId(startDate, cfg.timezoneOffsetMinutes);
    var visitor = loadOrCreateVisitor(storage);
    var device = detectDeviceInfo(env);
    var traffic = detectTrafficInfo(env, device);

    var state = {
      sessionId: sessionId,
      visitorId: visitor.visitorId,
      isReturning: visitor.isReturning,
      visitNumber: visitor.visitNumber,
      dateKey: dateParts.dateKey,
      startedAtIso: startDate.toISOString(),
      maxStageLevel: 0,
      maxStage: STAGES[0].name,
      stagesReached: [STAGES[0].name],
      stageTimestamps: { "0_page_open": 0 },
      visitedLocations: [],
      visitedCount: 0,
      completedAll: false,
      locationStats: {},
      controlMethodsUsed: [],
      outboundClicks: [],
      outboundClickCount: 0,
      ip: "pending",
      ipProvider: "pending",
      geo: {},
      device: device,
      traffic: traffic,
      durationSec: 0,
      endedReason: ""
    };

    var activeOpenLocation = null; // { id, openedAtMs }
    var eventCounter = 0;
    var initialized = false;
    var sessionCreated = false;
    var funnelCredited = {};
    var writeQueue = Promise.resolve();
    var autoCleanupFns = [];

    function elapsedMs() {
      return Math.max(0, Math.round(nowFn().getTime() - startMs));
    }

    function currentDurationSec() {
      var sec = Math.floor(elapsedMs() / 1000);
      if (sec > 86400) sec = 86400;
      if (sec < state.durationSec) sec = state.durationSec;
      state.durationSec = sec;
      return sec;
    }

    function docPath(relPath) {
      return "projects/" + cfg.projectId + "/databases/(default)/documents/" + relPath;
    }

    function commitUrl() {
      return (
        "https://firestore.googleapis.com/v1/projects/" +
        encodeURIComponent(cfg.projectId) +
        "/databases/(default)/documents:commit?key=" +
        encodeURIComponent(cfg.apiKey)
      );
    }

    function sendCommit(writes, options) {
      if (!isConfigured || !fetchFn || !writes || writes.length === 0) {
        log("info", "Dry-run commit (chưa cấu hình Firebase projectId/apiKey)", { writes: writes });
        return Promise.resolve({ ok: false, skipped: true });
      }
      var keepalive = Boolean(options && options.keepalive);
      return fetchFn(commitUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ writes: writes }),
        keepalive: keepalive
      })
        .then(function (res) {
          if (!res.ok) {
            return res.text().then(function (txt) {
              log("warn", "Firestore commit error (" + res.status + ")", txt);
              return { ok: false, status: res.status, body: txt };
            });
          }
          log("info", "Firestore commit OK", { writeCount: writes.length });
          return { ok: true, status: res.status };
        })
        .catch(function (err) {
          log("warn", "Firestore network error", String(err));
          return { ok: false, error: String(err) };
        });
    }

    function enqueueWrite(taskFn) {
      writeQueue = writeQueue.then(taskFn).catch(function (err) {
        log("warn", "Write queue error", String(err));
      });
      return writeQueue;
    }

    function buildDailyFunnelWrite(counterNames) {
      if (!cfg.enableDailyFunnel || !counterNames || counterNames.length === 0) return null;
      var transforms = [];
      for (var i = 0; i < counterNames.length; i++) {
        var name = counterNames[i];
        if (!funnelCredited[name]) {
          funnelCredited[name] = true;
          transforms.push({
            fieldPath: name,
            increment: { integerValue: "1" }
          });
        }
      }
      if (transforms.length === 0) return null;
      transforms.push({
        fieldPath: "updatedAt",
        setToServerValue: "REQUEST_TIME"
      });
      return {
        update: {
          name: docPath("daily_funnel/" + state.dateKey),
          fields: encodeFields({ date: state.dateKey })
        },
        updateMask: { fieldPaths: ["date"] },
        updateTransforms: transforms
      };
    }

    function buildEventWrite(type, stageObj, locationId, meta) {
      if (!cfg.enableEventLog) return null;
      eventCounter += 1;
      var evId = "e" + String(eventCounter).padStart(4, "0") + "_" + randomId(6);
      var payload = {
        type: type,
        stage: stageObj.name,
        stageLevel: stageObj.level,
        elapsedMs: elapsedMs()
      };
      if (locationId) payload.locationId = safeStr(locationId, 32);
      if (meta && Object.keys(meta).length > 0) payload.meta = meta;

      return {
        update: {
          name: docPath("sessions/" + state.sessionId + "/events/" + evId),
          fields: encodeFields(payload)
        },
        currentDocument: { exists: false },
        updateTransforms: [
          { fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }
        ]
      };
    }

    function buildSessionUpdateWrite(partialFields) {
      var data = Object.assign({}, partialFields, {
        durationSec: currentDurationSec()
      });
      return {
        update: {
          name: docPath("sessions/" + state.sessionId),
          fields: encodeFields(data)
        },
        updateMask: { fieldPaths: Object.keys(data) },
        currentDocument: { exists: true },
        updateTransforms: [
          { fieldPath: "lastActiveAt", setToServerValue: "REQUEST_TIME" }
        ]
      };
    }

    function advanceStage(stageLevel) {
      var stageObj = STAGES[stageLevel];
      if (!stageObj) return { stageObj: STAGES[0], newlyReached: false };
      var newlyReached = state.stagesReached.indexOf(stageObj.name) === -1;
      if (newlyReached) {
        state.stagesReached.push(stageObj.name);
        state.stageTimestamps[stageObj.name] = elapsedMs();
      }
      if (stageObj.level > state.maxStageLevel) {
        state.maxStageLevel = stageObj.level;
        state.maxStage = stageObj.name;
      }
      return { stageObj: stageObj, newlyReached: newlyReached };
    }

    function recordControlMethod(method) {
      var m = safeStr(method, 24).toLowerCase();
      if (!m || VALID_METHODS.indexOf(m) === -1) m = "unknown";
      if (state.controlMethodsUsed.indexOf(m) === -1 && state.controlMethodsUsed.length < 10) {
        state.controlMethodsUsed.push(m);
      }
      return m;
    }

    // =========================================================================
    // IP & Geo Waterfall Resolution
    // =========================================================================

    function fetchJsonWithTimeout(url, timeoutMs) {
      if (!fetchFn) return Promise.reject(new Error("fetch unavailable"));
      var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = null;
      var fetchPromise = fetchFn(url, controller ? { signal: controller.signal } : undefined)
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        });

      var timeoutPromise = new Promise(function (_, reject) {
        timer = setTimeout(function () {
          if (controller) {
            try { controller.abort(); } catch (_) {}
          }
          reject(new Error("timeout"));
        }, timeoutMs);
      });

      return Promise.race([fetchPromise, timeoutPromise]).then(
        function (val) {
          clearTimeout(timer);
          return val;
        },
        function (err) {
          clearTimeout(timer);
          throw err;
        }
      );
    }

    function resolveIpAndGeo() {
      var idx = 0;
      function tryNext() {
        if (idx >= cfg.ipProviders.length) {
          return Promise.resolve({ ip: "unknown", ipProvider: "failed", geo: {} });
        }
        var provider = cfg.ipProviders[idx++];
        return fetchJsonWithTimeout(provider.url, cfg.ipProviderTimeoutMs)
          .then(function (raw) {
            var parsed = provider.parse(raw);
            if (parsed && parsed.ip) {
              return {
                ip: parsed.ip,
                ipProvider: provider.name,
                geo: parsed.geo || {}
              };
            }
            return tryNext();
          })
          .catch(function (err) {
            log("info", "IP provider failed: " + provider.name, String(err));
            return tryNext();
          });
      }
      return tryNext();
    }

    // =========================================================================
    // Auto-Capture Hooks (Optional convenience for index.html)
    // =========================================================================

    function setupAutoCapture() {
      var win = env.win || (typeof window !== "undefined" ? window : null);
      var doc = env.doc || (typeof document !== "undefined" ? document : null);
      if (!win || !doc) return;

      // 1. Auto-flush duration when user hides tab or closes Instagram webview
      function onVisibilityChange() {
        if (doc.visibilityState === "hidden") {
          api.flush("visibility_hidden");
        }
      }
      function onPageHide() {
        api.flush("pagehide");
      }
      doc.addEventListener("visibilitychange", onVisibilityChange);
      win.addEventListener("pagehide", onPageHide);
      autoCleanupFns.push(function () {
        doc.removeEventListener("visibilitychange", onVisibilityChange);
        win.removeEventListener("pagehide", onPageHide);
      });

      if (!cfg.autoCapture) return;

      // 2. Auto-detect first keyboard movement (WASD / Arrow keys)
      function onKeyDown(e) {
        if (!e || !e.key) return;
        if (/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|w|a|s|d|W|A|S|D)$/.test(e.key)) {
          api.trackMove("keyboard");
        }
      }
      win.addEventListener("keydown", onKeyDown, { passive: true });
      autoCleanupFns.push(function () {
        win.removeEventListener("keydown", onKeyDown);
      });

      // 3. Auto-detect first touch/pointer interaction on #game canvas or joystick
      function onPointerDown(e) {
        var target = e && e.target;
        if (!target || !target.closest) return;
        if (target.id === "game" || target.closest("#game")) {
          api.trackMove("tap");
        } else if (
          target.closest("[data-joystick]") ||
          target.closest("#joy") ||
          target.closest(".joy") ||
          target.closest(".joystick")
        ) {
          api.trackMove("joystick");
        }
      }
      doc.addEventListener("pointerdown", onPointerDown, { passive: true });
      autoCleanupFns.push(function () {
        doc.removeEventListener("pointerdown", onPointerDown);
      });

      // 4. Auto-detect outbound link clicks (Instagram, TikTok, Email, external URLs)
      function onLinkClick(e) {
        var target = e && e.target && e.target.closest ? e.target.closest("a[href]") : null;
        if (!target) return;
        var href = safeStr(target.getAttribute("href"), 300);
        if (!href || href.charAt(0) === "#") return;

        var isExternal =
          target.getAttribute("target") === "_blank" ||
          href.indexOf("mailto:") === 0 ||
          href.indexOf("tel:") === 0;

        if (!isExternal && win.location && win.location.origin) {
          try {
            var parsed = new URL(href, win.location.href);
            isExternal = parsed.origin !== win.location.origin;
          } catch (_) {
            isExternal = false;
          }
        }

        if (isExternal) {
          var label = safeStr(target.getAttribute("data-track-label") || target.textContent || href, 80);
          var locId = activeOpenLocation ? activeOpenLocation.id : "";
          api.trackOutboundClick({ label: label, href: href, locationId: locId });
        }
      }
      doc.addEventListener("click", onLinkClick, true);
      autoCleanupFns.push(function () {
        doc.removeEventListener("click", onLinkClick, true);
      });
    }

    // =========================================================================
    // Public API
    // =========================================================================

    function init() {
      if (initialized) return writeQueue;
      initialized = true;

      if (cfg.respectDnt) {
        var nav = env.nav || (typeof navigator !== "undefined" ? navigator : null);
        if (nav && (nav.doNotTrack === "1" || nav.doNotTrack === "yes")) {
          log("info", "Tracking disabled due to Do-Not-Track");
          return Promise.resolve();
        }
      }

      if (!isConfigured) {
        log("warn", "Chưa cấu hình projectId/apiKey trong firebase-config.js — đang chạy chế độ dry-run.");
      }

      setupAutoCapture();

      // Start IP lookup immediately; wait up to ipInitialWaitMs before initial write
      // so fast visits still get captured, while most visits include IP in the 1st write!
      var ipPromise = resolveIpAndGeo();
      var waitTimer = new Promise(function (resolve) {
        setTimeout(function () { resolve(null); }, Math.max(0, cfg.ipInitialWaitMs));
      });

      var initialTask = Promise.race([ipPromise, waitTimer]).then(function (ipResult) {
        if (ipResult) {
          state.ip = ipResult.ip;
          state.ipProvider = ipResult.ipProvider;
          state.geo = ipResult.geo;
        }

        var sessionDoc = {
          sessionId: state.sessionId,
          visitorId: state.visitorId,
          isReturning: state.isReturning,
          visitNumber: state.visitNumber,
          dateKey: state.dateKey,
          maxStageLevel: state.maxStageLevel,
          maxStage: state.maxStage,
          stagesReached: state.stagesReached.slice(),
          stageTimestamps: Object.assign({}, state.stageTimestamps),
          visitedLocations: [],
          visitedCount: 0,
          completedAll: false,
          locationStats: {},
          controlMethodsUsed: [],
          outboundClicks: [],
          outboundClickCount: 0,
          ip: state.ip,
          ipProvider: state.ipProvider,
          geo: state.geo,
          device: state.device,
          traffic: state.traffic,
          startedAtIso: state.startedAtIso,
          durationSec: 0
        };

        var writes = [
          {
            update: {
              name: docPath("sessions/" + state.sessionId),
              fields: encodeFields(sessionDoc)
            },
            currentDocument: { exists: false },
            updateTransforms: [
              { fieldPath: "startedAt", setToServerValue: "REQUEST_TIME" },
              { fieldPath: "lastActiveAt", setToServerValue: "REQUEST_TIME" }
            ]
          }
        ];

        var openEvent = buildEventWrite("page_open", STAGES[0], "", {
          browser: state.device.browser,
          deviceType: state.device.type,
          source: state.traffic.sourceBucket
        });
        if (openEvent) writes.push(openEvent);

        var dailyCounters = ["totalSessions", "stage_0_page_open", "device_" + state.device.type, "source_" + state.traffic.sourceBucket];
        if (state.isReturning) dailyCounters.push("returningSessions");
        var funnelWrite = buildDailyFunnelWrite(dailyCounters);
        if (funnelWrite) writes.push(funnelWrite);

        return sendCommit(writes).then(function (res) {
          sessionCreated = true;
          return res;
        });
      });

      writeQueue = writeQueue.then(function () { return initialTask; });

      // If IP resolves AFTER the initial createSession, patch ip/geo once ready
      ipPromise.then(function (ipResult) {
        if (!ipResult) return;
        enqueueWrite(function () {
          if (!sessionCreated || state.ip !== "pending") return Promise.resolve();
          state.ip = ipResult.ip;
          state.ipProvider = ipResult.ipProvider;
          state.geo = ipResult.geo;
          var w = buildSessionUpdateWrite({
            ip: state.ip,
            ipProvider: state.ipProvider,
            geo: state.geo
          });
          return sendCommit([w]);
        });
      });

      return writeQueue;
    }

    function trackMove(method) {
      if (!initialized) init();
      var normalizedMethod = recordControlMethod(method);
      var stageRes = advanceStage(1);
      if (!stageRes.newlyReached) {
        return Promise.resolve();
      }

      return enqueueWrite(function () {
        if (!sessionCreated) return Promise.resolve();
        var writes = [
          buildSessionUpdateWrite({
            maxStageLevel: state.maxStageLevel,
            maxStage: state.maxStage,
            stagesReached: state.stagesReached.slice(),
            stageTimestamps: Object.assign({}, state.stageTimestamps),
            controlMethodsUsed: state.controlMethodsUsed.slice()
          })
        ];
        var ev = buildEventWrite("first_move", STAGES[1], "", { method: normalizedMethod });
        if (ev) writes.push(ev);

        var funnel = buildDailyFunnelWrite(["stage_1_first_move"]);
        if (funnel) writes.push(funnel);

        return sendCommit(writes);
      });
    }

    function trackLocationOpen(locationId, method) {
      if (!initialized) init();
      var loc = safeStr(locationId, 32).toLowerCase();
      if (!loc) return Promise.resolve();

      var normalizedMethod = method ? recordControlMethod(method) : "";
      var nowElapsed = elapsedMs();
      activeOpenLocation = { id: loc, openedAtMs: nowElapsed };

      var isFirstVisitToLoc = state.visitedLocations.indexOf(loc) === -1;
      if (isFirstVisitToLoc && cfg.locations.indexOf(loc) !== -1) {
        state.visitedLocations.push(loc);
        state.visitedCount = state.visitedLocations.length;
      }

      if (!state.locationStats[loc]) {
        state.locationStats[loc] = { visits: 0, firstVisitMs: nowElapsed, totalDurationMs: 0 };
      }
      state.locationStats[loc].visits += 1;

      var exploreRes = advanceStage(2);
      var justCompletedAll = false;
      if (!state.completedAll && state.visitedCount >= cfg.locations.length) {
        state.completedAll = true;
        justCompletedAll = true;
        advanceStage(3);
      }

      return enqueueWrite(function () {
        if (!sessionCreated) return Promise.resolve();
        var writes = [
          buildSessionUpdateWrite({
            maxStageLevel: state.maxStageLevel,
            maxStage: state.maxStage,
            stagesReached: state.stagesReached.slice(),
            stageTimestamps: Object.assign({}, state.stageTimestamps),
            visitedLocations: state.visitedLocations.slice(),
            visitedCount: state.visitedCount,
            completedAll: state.completedAll,
            locationStats: JSON.parse(JSON.stringify(state.locationStats)),
            controlMethodsUsed: state.controlMethodsUsed.slice()
          })
        ];

        var openEv = buildEventWrite("location_open", STAGES[2], loc, {
          visitNumber: state.locationStats[loc].visits,
          visitedCount: state.visitedCount,
          method: normalizedMethod || "game"
        });
        if (openEv) writes.push(openEv);

        if (justCompletedAll) {
          var completeEv = buildEventWrite("completed_all", STAGES[3], loc, {
            visitedCount: state.visitedCount
          });
          if (completeEv) writes.push(completeEv);
        }

        var dailyCounters = [];
        if (exploreRes.newlyReached) dailyCounters.push("stage_2_exploring");
        if (isFirstVisitToLoc && cfg.locations.indexOf(loc) !== -1) {
          dailyCounters.push("loc_" + loc);
        }
        if (justCompletedAll) dailyCounters.push("stage_3_completed_all");

        var funnel = buildDailyFunnelWrite(dailyCounters);
        if (funnel) writes.push(funnel);

        return sendCommit(writes);
      });
    }

    function trackLocationClose(locationId) {
      if (!initialized || !activeOpenLocation) return Promise.resolve();
      var loc = safeStr(locationId || activeOpenLocation.id, 32).toLowerCase();
      var durationMs = Math.max(0, elapsedMs() - activeOpenLocation.openedAtMs);
      activeOpenLocation = null;

      if (state.locationStats[loc]) {
        state.locationStats[loc].totalDurationMs += durationMs;
      }

      return enqueueWrite(function () {
        if (!sessionCreated) return Promise.resolve();
        var writes = [
          buildSessionUpdateWrite({
            locationStats: JSON.parse(JSON.stringify(state.locationStats))
          })
        ];
        var closeEv = buildEventWrite("location_close", STAGES[2], loc, {
          durationMs: durationMs
        });
        if (closeEv) writes.push(closeEv);
        return sendCommit(writes);
      });
    }

    function trackOutboundClick(info) {
      if (!initialized) init();
      var label = safeStr(info && info.label, 80) || "link";
      var href = safeStr(info && info.href, 300);
      var locId = safeStr((info && info.locationId) || (activeOpenLocation && activeOpenLocation.id), 32);

      var stageRes = advanceStage(4);
      if (state.outboundClicks.length < 50) {
        state.outboundClicks.push({
          label: label,
          href: href,
          locationId: locId,
          atMs: elapsedMs()
        });
        state.outboundClickCount = state.outboundClicks.length;
      }

      return enqueueWrite(function () {
        if (!sessionCreated) return Promise.resolve();
        var writes = [
          buildSessionUpdateWrite({
            maxStageLevel: state.maxStageLevel,
            maxStage: state.maxStage,
            stagesReached: state.stagesReached.slice(),
            stageTimestamps: Object.assign({}, state.stageTimestamps),
            outboundClicks: state.outboundClicks.slice(),
            outboundClickCount: state.outboundClickCount
          })
        ];
        var clickEv = buildEventWrite("outbound_click", STAGES[4], locId, {
          label: label,
          href: href
        });
        if (clickEv) writes.push(clickEv);

        var dailyCounters = stageRes.newlyReached ? ["stage_4_outbound_click"] : [];
        var funnel = buildDailyFunnelWrite(dailyCounters);
        if (funnel) writes.push(funnel);

        return sendCommit(writes, { keepalive: true });
      });
    }

    function flush(reason) {
      if (!initialized || !sessionCreated) return Promise.resolve();
      var endedReason = safeStr(reason || "flush", 32);
      state.endedReason = endedReason;
      var writes = [
        buildSessionUpdateWrite({
          endedReason: endedReason
        })
      ];
      return sendCommit(writes, { keepalive: true });
    }

    function destroy() {
      for (var i = 0; i < autoCleanupFns.length; i++) {
        try { autoCleanupFns[i](); } catch (_) {}
      }
      autoCleanupFns = [];
    }

    var api = {
      init: init,
      trackMove: trackMove,
      trackLocationOpen: trackLocationOpen,
      trackLocationClose: trackLocationClose,
      trackOutboundClick: trackOutboundClick,
      flush: flush,
      destroy: destroy,
      getState: function () {
        return JSON.parse(JSON.stringify(state));
      },
      onDebug: function (fn) {
        if (typeof fn === "function") debugListeners.push(fn);
      },
      _whenIdle: function () {
        return writeQueue;
      }
    };

    return api;
  }

  // Singleton convenience wrapper for drop-in usage in index.html
  var defaultInstance = null;
  var pendingDebugListeners = [];

  var singleton = {
    create: createTracker,
    init: function (config) {
      var resolvedCfg = config || (typeof window !== "undefined" ? window.FIREBASE_TRACKER_CONFIG : null);
      if (!defaultInstance) {
        defaultInstance = createTracker(resolvedCfg || {});
        for (var i = 0; i < pendingDebugListeners.length; i++) {
          defaultInstance.onDebug(pendingDebugListeners[i]);
        }
        pendingDebugListeners = [];
      }
      return defaultInstance.init();
    },
    trackMove: function (method) {
      return defaultInstance ? defaultInstance.trackMove(method) : Promise.resolve();
    },
    trackLocationOpen: function (locationId, method) {
      return defaultInstance ? defaultInstance.trackLocationOpen(locationId, method) : Promise.resolve();
    },
    trackLocationClose: function (locationId) {
      return defaultInstance ? defaultInstance.trackLocationClose(locationId) : Promise.resolve();
    },
    trackOutboundClick: function (info) {
      return defaultInstance ? defaultInstance.trackOutboundClick(info) : Promise.resolve();
    },
    flush: function (reason) {
      return defaultInstance ? defaultInstance.flush(reason) : Promise.resolve();
    },
    getState: function () {
      return defaultInstance ? defaultInstance.getState() : null;
    },
    onDebug: function (fn) {
      if (typeof fn !== "function") return;
      if (defaultInstance) defaultInstance.onDebug(fn);
      else pendingDebugListeners.push(fn);
    },
    // Export helpers for unit testing
    _internal: {
      encodeValue: encodeValue,
      encodeFields: encodeFields,
      detectDeviceInfo: detectDeviceInfo,
      detectTrafficInfo: detectTrafficInfo,
      formatDateParts: formatDateParts,
      STAGES: STAGES
    }
  };

  return singleton;
});
