/**
 * CIRCUIT BREAK: GPTC PUNALUR - Main Engine, Loop, BGMI-Style Settings, Gyro, HUD Editor & Separate Prefs Storage
 * KLM Esports | Version 2.3.45
 */

const $ = (id) => document.getElementById(id);

const canvas = $("game-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;
renderer.shadowMap.autoUpdate = false;
renderer.outputEncoding = THREE.sRGBEncoding;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7fb3d5);
scene.fog = new THREE.FogExp2(0x8ec1de, 0.0068);
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.55, 420);

const hemiLight = new THREE.HemisphereLight(0xfff6e5, 0x694228, 0.85);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xfff0d4, 1.15);
sunLight.position.set(48, 72, 42);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 8;
sunLight.shadow.camera.far = 160;
const _sd = 58;
sunLight.shadow.camera.left = -_sd;
sunLight.shadow.camera.right = _sd;
sunLight.shadow.camera.top = _sd;
sunLight.shadow.camera.bottom = -_sd;
scene.add(sunLight);

// --- Separate User Preferences Storage (IndexedDB: KLM_GPTC_USER_PREFS) ---
const PREFS_DB_NAME = "KLM_GPTC_USER_PREFS";
const PREFS_STORE = "prefs";
const DEFAULT_HUD_LAYOUT = {
  joystick: { x: 22, y: null, bottom: 22, right: null, scale: 1, opacity: 0.85 },
  crouch:   { x: null, y: null, bottom: 24, right: 94, scale: 1, opacity: 0.85 },
  jump:     { x: null, y: null, bottom: 96, right: 22, scale: 1, opacity: 0.85 },
  door:     { x: null, y: null, bottom: 96, right: 94, scale: 1, opacity: 0.85 },
  interact: { x: null, y: null, bottom: 24, right: 22, scale: 1, opacity: 0.85 }
};

let userPrefs = {
  gfx: { quality: "smooth", fps: 60, shadows: "off" },
  voice: true,
  touchMode: (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") || ("ontouchstart" in window)) ? "ON" : "AUTO",
  gyro: { enabled: false, invertX: false, invertY: false },
  sens: { tppCam: 100, fppCam: 100, tppGyroX: 150, tppGyroY: 120, fppGyroX: 150, fppGyroY: 120, sprintSens: 65 },
  hudLayout: JSON.parse(JSON.stringify(DEFAULT_HUD_LAYOUT))
};

function openPrefsDB() {
  return new Promise((resolve) => {
    if (!("indexedDB" in window)) return resolve(null);
    const req = indexedDB.open(PREFS_DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(PREFS_STORE)) {
        req.result.createObjectStore(PREFS_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

async function saveUserPrefs() {
  try {
    const db = await openPrefsDB();
    if (!db) return;
    const tx = db.transaction(PREFS_STORE, "readwrite");
    tx.objectStore(PREFS_STORE).put(userPrefs, "profile_v1");
  } catch (e) {}
}

async function loadUserPrefs() {
  try {
    const db = await openPrefsDB();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(PREFS_STORE, "readonly");
      const req = tx.objectStore(PREFS_STORE).get("profile_v1");
      req.onsuccess = () => {
        if (req.result) {
          userPrefs = {
            ...userPrefs,
            ...req.result,
            gfx: { ...userPrefs.gfx, ...(req.result.gfx || {}) },
            gyro: { ...userPrefs.gyro, ...(req.result.gyro || {}) },
            sens: { ...userPrefs.sens, ...(req.result.sens || {}) },
            hudLayout: { ...DEFAULT_HUD_LAYOUT, ...(req.result.hudLayout || {}) }
          };
          gfxSettings = userPrefs.gfx;
          touchModeState = userPrefs.touchMode;
          voiceEnabled = userPrefs.voice;
        }
        resolve();
      };
      req.onerror = () => resolve();
    });
  } catch (e) {}
}

let season = 1, CHAPTERS = S1, currentChapterIdx = 0;
let gameRunning = false, inLobby = false;
let elapsedSec = 0, penaltyCount = 0, stealthAlert = 0, speedBoostTimer = 0, cctvDisabledTimer = 0, isRaining = false;
let recordedGhostPath = [], ghostSampleAccum = 0;
let waterTankHintShown = false;
let gfxSettings = userPrefs.gfx;
let touchModeState = userPrefs.touchMode;
let wasRunningBeforeSettings = false;
let dialogueTimeout = null, subtitlesDismissed = false, tipTimer = null;

const playerState = {
  x: 0, y: 0, z: 14, vx: 0, vy: 0, vz: 0,
  yaw: Math.PI, camYaw: Math.PI, camPitch: 0.28,
  isGrounded: true, isCrouching: false, firstPerson: false
};
const gadgets = { squad: 2, phone: 1, buzzer: 2 };

// --- Gyroscope Handler (Dual Engine: DeviceMotion rotationRate + DeviceOrientation fallback) ---
let gyroListenerAttached = false;
let motionListenerAttached = false;
let useMotionGyro = false;
let lastGyroBeta = null, lastGyroGamma = null;
let lastMotionTs = 0;

// --- Native Android Hardware Gyroscope Bridge (100Hz-400Hz from Kotlin SensorManager) ---
let usingNativeGyro = false;
window.onNativeGyro = function(rateX, rateY, angle) {
  if (!userPrefs.gyro.enabled || !gameRunning) return;
  usingNativeGyro = true;
  const dt = 0.01; // ~100Hz nominal step (normalized by Android bridge if needed)
  let rYaw = 0, rPitch = 0;
  if (angle === 90 || angle === -270) {
    rYaw = rateY;
    rPitch = rateX;
  } else if (angle === -90 || angle === 270) {
    rYaw = -rateY;
    rPitch = -rateX;
  } else {
    rYaw = rateX;
    rPitch = rateY;
  }
  const sensX = (playerState.firstPerson ? (userPrefs.sens.fppGyroX ?? 150) : (userPrefs.sens.tppGyroX ?? 150)) / 100;
  const sensY = (playerState.firstPerson ? (userPrefs.sens.fppGyroY ?? 120) : (userPrefs.sens.tppGyroY ?? 120)) / 100;
  playerState.camYaw -= rYaw * dt * 1.15 * sensX * (userPrefs.gyro.invertX ? -1 : 1);
  playerState.camPitch = Math.max(0.05, Math.min(0.85, playerState.camPitch + rPitch * dt * 1.0 * sensY * (userPrefs.gyro.invertY ? -1 : 1)));
};

function handleDeviceMotion(e) {
  if (usingNativeGyro) return;
  if (!userPrefs.gyro.enabled || !gameRunning) { lastMotionTs = 0; return; }
  const r = e.rotationRate;
  if (!r || (r.alpha === null && r.beta === null && r.gamma === null)) return;
  useMotionGyro = true;
  const now = performance.now();
  const dt = lastMotionTs ? Math.min((now - lastMotionTs) / 1000, 0.05) : 0.016;
  lastMotionTs = now;
  // In landscape mode, tilting phone left/right maps to beta/alpha depending on orientation
  const angle = (screen.orientation && typeof screen.orientation.angle === "number")
    ? screen.orientation.angle
    : (typeof window.orientation === "number" ? window.orientation : 90);
  let rateYaw = 0, ratePitch = 0;
  if (angle === 90 || angle === -270) {
    rateYaw = (r.gamma || 0) * 0.018;
    ratePitch = (r.beta || 0) * 0.016;
  } else if (angle === -90 || angle === 270) {
    rateYaw = -(r.gamma || 0) * 0.018;
    ratePitch = -(r.beta || 0) * 0.016;
  } else {
    rateYaw = (r.gamma || 0) * 0.018;
    ratePitch = (r.beta || 0) * 0.016;
  }
  // Minimal deadzone to eliminate jitter without causing input delay
  if (Math.abs(rateYaw) < 0.00015 && Math.abs(ratePitch) < 0.00015) return;
  const DEG2RAD = Math.PI / 180;
  const sensX = (playerState.firstPerson ? (userPrefs.sens.fppGyroX ?? 150) : (userPrefs.sens.tppGyroX ?? 150)) / 100;
  const sensY = (playerState.firstPerson ? (userPrefs.sens.fppGyroY ?? 120) : (userPrefs.sens.tppGyroY ?? 120)) / 100;
  const dYaw = (rateYaw / 0.018) * DEG2RAD * dt * 1.15 * sensX * (userPrefs.gyro.invertX ? -1 : 1);
  const dPitch = (ratePitch / 0.016) * DEG2RAD * dt * 1.0 * sensY * (userPrefs.gyro.invertY ? -1 : 1);
  playerState.camYaw -= dYaw;
  playerState.camPitch = Math.max(0.05, Math.min(0.85, playerState.camPitch + dPitch));
}

function handleGyroEvent(e) {
  if (usingNativeGyro) return;
  if (useMotionGyro || !userPrefs.gyro.enabled || !gameRunning) {
    lastGyroBeta = null; lastGyroGamma = null; return;
  }
  const beta = e.beta;
  const gamma = e.gamma;
  if (beta === null || gamma === null) return;
  if (lastGyroBeta !== null && lastGyroGamma !== null) {
    let rawDB = beta - lastGyroBeta;
    let rawDG = gamma - lastGyroGamma;
    // Handle wrap-around jumps
    if (Math.abs(rawDB) > 45) rawDB = 0;
    if (Math.abs(rawDG) > 45) rawDG = 0;
    const angle = (screen.orientation && typeof screen.orientation.angle === "number")
      ? screen.orientation.angle
      : (typeof window.orientation === "number" ? window.orientation : 90);
    let dYaw = 0, dPitch = 0;
    if (angle === 90 || angle === -270) {
      dYaw = rawDG * 0.016;
      dPitch = rawDB * 0.014;
    } else if (angle === -90 || angle === 270) {
      dYaw = -rawDG * 0.016;
      dPitch = -rawDB * 0.014;
    } else {
      dYaw = rawDG * 0.016;
      dPitch = rawDB * 0.014;
    }
    const sensX = (playerState.firstPerson ? (userPrefs.sens.fppGyroX ?? 150) : (userPrefs.sens.tppGyroX ?? 150)) / 100;
    const sensY = (playerState.firstPerson ? (userPrefs.sens.fppGyroY ?? 120) : (userPrefs.sens.tppGyroY ?? 120)) / 100;
    dYaw *= sensX * (userPrefs.gyro.invertX ? -1 : 1);
    dPitch *= sensY * (userPrefs.gyro.invertY ? -1 : 1);
    playerState.camYaw -= dYaw;
    playerState.camPitch = Math.max(0.05, Math.min(0.85, playerState.camPitch + dPitch));
  }
  lastGyroBeta = beta;
  lastGyroGamma = gamma;
}

async function setGyroEnabled(enable) {
  if (enable) {
    // Request iOS 13+ permissions synchronously inside user gesture if required
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== "granted") {
          userPrefs.gyro.enabled = false;
          syncSettingsUI();
          return;
        }
      } catch (e) {}
    }
    if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
      try { await DeviceMotionEvent.requestPermission(); } catch (e) {}
    }
    if (!motionListenerAttached && "ondevicemotion" in window) {
      window.addEventListener("devicemotion", handleDeviceMotion, true);
      motionListenerAttached = true;
    }
    if (!gyroListenerAttached) {
      window.addEventListener("deviceorientation", handleGyroEvent, true);
      gyroListenerAttached = true;
    }
    userPrefs.gyro.enabled = true;
  } else {
    userPrefs.gyro.enabled = false;
    lastGyroBeta = null; lastGyroGamma = null; lastMotionTs = 0;
  }
  saveUserPrefs();
  syncSettingsUI();
}

function formatTime(sec) {
  const mins = Math.floor(sec / 60);
  const rem = (sec % 60).toFixed(1);
  return `${String(mins).padStart(2, "0")}:${rem.padStart(4, "0")}`;
}

function applyMood() {
  const [top, low, sun, power] = MOODS[season - 1];
  if (!sky) {
    sky = new THREE.Mesh(new THREE.SphereGeometry(350, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() },
        sunColor: { value: new THREE.Color() }, uTime: { value: 0 }, uRain: { value: 0 },
        sunDir: { value: new THREE.Vector3(.42, .62, .66).normalize() } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform vec3 top,low,sunColor,sunDir; uniform float uTime,uRain; varying vec3 vDir;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
        float fbm(vec2 p){float v=0.,a=.52;for(int i=0;i<5;i++){v+=noise(p)*a;p=p*2.03+vec2(13.1,7.7);a*=.5;}return v;}
        void main(){vec3 d=normalize(vDir);float horizon=pow(1.-abs(d.y),5.);
          vec3 skyCol=mix(low,top,pow(max(d.y,0.),.62));
          skyCol=mix(skyCol,low*1.22,horizon*.48);
          vec2 uv=d.xz/(max(d.y+.16,.12))*2.15;uv+=vec2(uTime*.008,-uTime*.003);
          float cloud=fbm(uv)+.32*fbm(uv*2.4+vec2(uTime*.012,0.));
          float coverage=mix(.73,.48,uRain);float cloudMask=smoothstep(coverage,coverage+.23,cloud)*smoothstep(-.12,.18,d.y);
          vec3 cloudCol=mix(low*1.05,vec3(.94,.97,1.),.62);cloudCol=mix(cloudCol,vec3(.58,.66,.72),uRain*.58);
          skyCol=mix(skyCol,cloudCol,cloudMask*.88);
          float sunDot=max(dot(d,normalize(sunDir)),0.);float disc=smoothstep(.99935,.99982,sunDot);
          float halo=pow(sunDot,18.)*.18+pow(sunDot,5.)*.07;
          skyCol+=sunColor*(disc*2.0+halo)*(1.-uRain*.72);
          skyCol+=sunColor*horizon*.12*(1.-uRain*.35);
          gl_FragColor=vec4(skyCol,1.);}`
    }));
    scene.add(sky);
  }
  const u = sky.material.uniforms;
  u.top.value.set(top); u.low.value.set(low); u.sunColor.value.set(sun);
  u.uRain.value = isRaining ? 1 : (season === 1 || season === 3 ? .22 : 0);
  scene.fog.color.set(low);
  scene.fog.density = isRaining ? (gfxSettings.quality === 'smooth' ? .011 : .0088) : (season === 5 ? .0072 : .0058);
  sunLight.color.set(sun); sunLight.intensity = power * (isRaining ? .68 : 1);
  hemiLight.color.set(top); hemiLight.groundColor.set(0x35483e); hemiLight.intensity = isRaining ? .62 : .9;
  if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
}

function applyGraphicsSettings() {
  const dpr = window.devicePixelRatio || 1;
  const q = gfxSettings.quality;
  let pixelScale = 1.0, fogDensity = 0.0068, shadowMapSize = 1024;
  if (q === "supersmooth") { pixelScale = 0.58; fogDensity = 0.011; shadowMapSize = 512; }
  else if (q === "smooth") { pixelScale = 0.72; fogDensity = 0.009; shadowMapSize = 512; }
  else if (q === "balanced") { pixelScale = Math.min(dpr, 0.95); fogDensity = 0.0068; shadowMapSize = 1024; }
  else if (q === "hd") { pixelScale = Math.min(dpr, 1.15); fogDensity = 0.0055; shadowMapSize = 1536; }
  else if (q === "hdr") { pixelScale = Math.min(dpr, 1.3); fogDensity = 0.0045; shadowMapSize = 2048; }

  const high = (q === "hd" || q === "hdr");
  const allowRoomLights = (q === "balanced" || q === "hd" || q === "hdr");
  if (typeof roomLights !== "undefined") {
    roomLights.forEach((set) => set.lights.forEach((l) => { l.visible = allowRoomLights && set.on; }));
  }
  renderer.setPixelRatio(pixelScale);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = (q === "balanced" || high) ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
  renderer.toneMappingExposure = q === "hdr" ? 1.18 : 1.05;
  if (scene.fog) scene.fog.density = fogDensity;

  const shOn = gfxSettings.shadows === "on" && q !== "smooth" && q !== "supersmooth";
  renderer.shadowMap.enabled = shOn;
  renderer.shadowMap.type = high ? THREE.PCFSoftShadowMap : THREE.BasicShadowMap;
  sunLight.castShadow = shOn;
  if (shOn && sunLight.shadow.mapSize.width !== shadowMapSize) {
    sunLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
  }
  renderer.shadowMap.needsUpdate = true;

  if (typeof detail !== "undefined") detail.forEach((m) => { m.visible = high; });
  canvas.style.filter = q === "hdr" ? "saturate(1.12) contrast(1.05)" : "none";

  userPrefs.gfx = gfxSettings;
  saveUserPrefs();
  applyMood();
  syncSettingsUI();
}

function syncSettingsUI() {
  if ($("gfx-desc-tag")) $("gfx-desc-tag").textContent = gfxSettings.quality.toUpperCase();
  if ($("fps-desc-tag")) $("fps-desc-tag").textContent = gfxSettings.fps >= 120 ? "Extreme" : gfxSettings.fps + " FPS";
  document.querySelectorAll("#gfx-quality-row .seg-btn").forEach((b) => b.classList.toggle("selected", b.dataset.val === gfxSettings.quality));
  document.querySelectorAll("#fps-limit-row .seg-btn").forEach((b) => b.classList.toggle("selected", Number(b.dataset.val) === Number(gfxSettings.fps)));
  document.querySelectorAll("#shadows-row .seg-btn").forEach((b) => b.classList.toggle("selected", b.dataset.val === gfxSettings.shadows));
  document.querySelectorAll("#touch-mode-row .seg-btn").forEach((b) => b.classList.toggle("selected", b.dataset.touch === touchModeState));
  document.querySelectorAll("#gyro-mode-row .seg-btn").forEach((b) => b.classList.toggle("selected", (b.dataset.gyro === "on") === userPrefs.gyro.enabled));
  if ($("gyro-status-tag")) {
    $("gyro-status-tag").textContent = userPrefs.gyro.enabled ? "Always On" : "Off";
    $("gyro-status-tag").style.color = userPrefs.gyro.enabled ? "#2ec4b6" : "#a6998a";
  }
  if ($("btn-voice-toggle")) $("btn-voice-toggle").classList.toggle("selected", voiceEnabled);
  if ($("btn-voice-off")) $("btn-voice-off").classList.toggle("selected", !voiceEnabled);
  if ($("btn-invert-gyro-x")) {
    $("btn-invert-gyro-x").textContent = `Invert X: ${userPrefs.gyro.invertX ? "On" : "Off"}`;
    $("btn-invert-gyro-x").classList.toggle("selected", userPrefs.gyro.invertX);
  }
  if ($("btn-invert-gyro-y")) {
    $("btn-invert-gyro-y").textContent = `Invert Y: ${userPrefs.gyro.invertY ? "On" : "Off"}`;
    $("btn-invert-gyro-y").classList.toggle("selected", userPrefs.gyro.invertY);
  }
  const map = [
    ["sprintSens", "range-sprint-sens", "val-sprint-sens"],
    ["tppCam", "range-tpp-cam", "val-tpp-cam"],
    ["fppCam", "range-fpp-cam", "val-fpp-cam"],
    ["tppGyroX", "range-tpp-gyro-x", "val-tpp-gyro-x"],
    ["tppGyroY", "range-tpp-gyro-y", "val-tpp-gyro-y"],
    ["fppGyroX", "range-fpp-gyro-x", "val-fpp-gyro-x"],
    ["fppGyroY", "range-fpp-gyro-y", "val-fpp-gyro-y"]
  ];
  map.forEach(([key, rangeId, valId]) => {
    if ($(rangeId)) $(rangeId).value = userPrefs.sens[key];
    if ($(valId)) $(valId).textContent = userPrefs.sens[key] + "%";
  });
}

// --- Customizable HUD Layout Logic ---
let selectedHudEl = null;
function applyHudLayout() {
  document.querySelectorAll(".hud-draggable").forEach((el) => {
    const id = el.dataset.hudId;
    const cfg = userPrefs.hudLayout[id];
    if (!cfg) return;
    el.style.left = cfg.x !== null ? cfg.x + "px" : "";
    el.style.top = cfg.y !== null ? cfg.y + "px" : "";
    el.style.right = cfg.right !== null ? cfg.right + "px" : "";
    el.style.bottom = cfg.bottom !== null ? cfg.bottom + "px" : "";
    el.style.transform = `scale(${cfg.scale || 1})`;
    el.style.opacity = String(cfg.opacity ?? 0.85);
  });
}

function openHudEditor() {
  $("graphics-modal").classList.add("hidden");
  document.body.classList.add("hud-editing");
  $("hud-editor-bar").classList.remove("hidden");
  const tc = $("touch-controls");
  tc.classList.remove("hidden");
  tc.style.display = "block";
  applyHudLayout();
}

function closeHudEditor(save = true) {
  document.body.classList.remove("hud-editing");
  $("hud-editor-bar").classList.add("hidden");
  if (selectedHudEl) selectedHudEl.classList.remove("selected");
  selectedHudEl = null;
  if (save) saveUserPrefs();
  updateTouchVisibility();
  $("graphics-modal").classList.remove("hidden");
}

function setupHudDragging() {
  document.querySelectorAll(".hud-draggable").forEach((el) => {
    let dragging = false, startX = 0, startY = 0, origL = 0, origT = 0;
    const onStart = (cx, cy) => {
      if (!document.body.classList.contains("hud-editing")) return;
      dragging = true;
      if (selectedHudEl) selectedHudEl.classList.remove("selected");
      selectedHudEl = el;
      el.classList.add("selected");
      const id = el.dataset.hudId;
      $("hud-ed-selected").textContent = id.toUpperCase();
      const cfg = userPrefs.hudLayout[id];
      $("hud-ed-scale").value = Math.round((cfg.scale || 1) * 100);
      $("hud-ed-opacity").value = Math.round((cfg.opacity ?? 0.85) * 100);
      const r = el.getBoundingClientRect();
      origL = r.left; origT = r.top;
      startX = cx; startY = cy;
    };
    const onMove = (cx, cy) => {
      if (!dragging || !document.body.classList.contains("hud-editing")) return;
      const nx = Math.max(0, Math.min(window.innerWidth - 40, origL + (cx - startX)));
      const ny = Math.max(0, Math.min(window.innerHeight - 40, origT + (cy - startY)));
      el.style.left = nx + "px"; el.style.top = ny + "px";
      el.style.right = ""; el.style.bottom = "";
      userPrefs.hudLayout[el.dataset.hudId].x = nx;
      userPrefs.hudLayout[el.dataset.hudId].y = ny;
      userPrefs.hudLayout[el.dataset.hudId].right = null;
      userPrefs.hudLayout[el.dataset.hudId].bottom = null;
    };
    el.addEventListener("touchstart", (e) => {
      if (!document.body.classList.contains("hud-editing")) return;
      e.preventDefault(); e.stopPropagation();
      onStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    el.addEventListener("touchmove", (e) => {
      if (!dragging) return;
      e.preventDefault(); e.stopPropagation();
      onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    el.addEventListener("touchend", () => { dragging = false; });
    el.addEventListener("mousedown", (e) => {
      if (!document.body.classList.contains("hud-editing")) return;
      e.preventDefault(); onStart(e.clientX, e.clientY);
    });
    window.addEventListener("mousemove", (e) => { if (dragging) onMove(e.clientX, e.clientY); });
    window.addEventListener("mouseup", () => { dragging = false; });
  });

  $("hud-ed-scale").addEventListener("input", (e) => {
    if (!selectedHudEl) return;
    const s = Number(e.target.value) / 100;
    userPrefs.hudLayout[selectedHudEl.dataset.hudId].scale = s;
    selectedHudEl.style.transform = `scale(${s})`;
  });
  $("hud-ed-opacity").addEventListener("input", (e) => {
    if (!selectedHudEl) return;
    const op = Number(e.target.value) / 100;
    userPrefs.hudLayout[selectedHudEl.dataset.hudId].opacity = op;
    selectedHudEl.style.opacity = String(op);
  });
  $("hud-ed-reset").addEventListener("click", () => {
    userPrefs.hudLayout = JSON.parse(JSON.stringify(DEFAULT_HUD_LAYOUT));
    applyHudLayout();
  });
  $("hud-ed-save").addEventListener("click", () => closeHudEditor(true));
}

function showDialogue(speaker, msg, duration = 5600) {
  clearTimeout(dialogueTimeout);
  $("dialogue-speaker").textContent = speaker;
  $("dialogue-text").textContent = msg;
  speakMalayalam(msg);
  if (subtitlesDismissed) { $("subtitle-reopen").classList.add("visible"); return; }
  $("subtitle-reopen").classList.remove("visible");
  $("dialogue-box").classList.remove("hidden");
  dialogueTimeout = setTimeout(() => $("dialogue-box").classList.add("hidden"), duration);
}

function setChapter(idx) {
  currentChapterIdx = idx;
  const ch = CHAPTERS[idx];
  $("hud-chapter").innerHTML = ch.title;
  $("hud-objective").textContent = ch.objective;
  missionBeacon.position.set(ch.target.x, ch.target.y + 1.8, ch.target.z);
  isRaining = season === 1 ? (idx >= 8 && idx <= 10) : (season === 3 || (season === 5 && idx >= 8));
  $("hud-weather").textContent = isRaining ? "കാലാവസ്ഥ: മഴ (തെന്നുന്ന പ്രതലം)" : "കാലാവസ്ഥ: തെളിഞ്ഞത്";
  if (rainParticles) rainParticles.visible = isRaining;
  if (typeof updateRainVisuals === "function") updateRainVisuals(isRaining, performance.now() * 0.001);
  applyMood();
  if (typeof syncSeasonCastPositions === "function") syncSeasonCastPositions(season, ch);
}

// AUTO WEATHER SYNC BUG FIX: Immediately update mood, rain, sky & fog when switching seasons
function chooseSeason(n) {
  loadTimes();
  if (n > times.length + 1) return;
  season = n;
  CHAPTERS = buildSeason(n);
  isRaining = (season === 3);
  if (rainParticles) rainParticles.visible = isRaining;
  if (typeof updateRainVisuals === "function") updateRainVisuals(isRaining, performance.now() * 0.001);
  applyMood();
  $("season-row").querySelectorAll("button").forEach((b, i) => {
    b.classList.toggle("active", i + 1 === n);
    b.disabled = i > times.length;
    b.style.opacity = b.disabled ? 0.35 : 1;
  });
}

function openLobby() {
  $("preloader-screen").classList.add("hidden");
  if (!evaluateAuthLock()) return;
  $("lobby-player-name").textContent = getDisplayName();
  applyMood();
  inLobby = true;
  $("lobby-screen").classList.remove("hidden");
}

function startMission() {
  sfx.init();
  inLobby = false;
  $("lobby-screen").classList.add("hidden");
  $("gameover-screen").classList.add("hidden");
  $("hud-layer").classList.remove("hidden");
  currentChapterIdx = 0; elapsedSec = 0; penaltyCount = 0; stealthAlert = 0;
  speedBoostTimer = 0; cctvDisabledTimer = 0; recordedGhostPath = []; ghostSampleAccum = 0;
  waterTankHintShown = false;
  gadgets.squad = 2; gadgets.phone = 1; gadgets.buzzer = 2;
  $("count-squad").textContent = "2"; $("count-phone").textContent = "1"; $("count-buzzer").textContent = "2";
  $("chip-chaya").classList.remove("active");
  $("chip-cctv").textContent = "CCTV സജീവം"; $("chip-cctv").classList.remove("active");
  if (ghostChar) {
    const showGhost = (season === 1 && Array.isArray(topGhostFrames) && topGhostFrames.length > 0);
    ghostChar.root.visible = showGhost;
    $("chip-ghost").classList.toggle("active", showGhost);
  }
  playerState.x = 0; playerState.y = 0; playerState.z = 14; playerState.vx = 0; playerState.vy = 0; playerState.vz = 0;
  playerState.camYaw = Math.PI; playerState.isCrouching = false; playerState.isGrounded = true;
  animatedDoors.forEach((d) => {
    const startOpen = d.label === "Canteen entrance";
    d.open = startOpen; d.target = startOpen ? d.openAngle : 0; d.hinge.rotation.y = startOpen ? d.openAngle : 0;
  });
  facultyNPCs.forEach((f) => { f.speed = f.baseSpeed * (1 + (season - 1) * 0.08); f.distractedTimer = 0; });
  window._seasonChapterTrail = { season, entries: new Map(), walkers: [] };
  if (typeof syncSeasonCastPositions === "function") syncSeasonCastPositions(season, CHAPTERS[0]);
  setChapter(0);
  gameRunning = true;
  if ($("hud-timer")) $("hud-timer").textContent = formatTime(0);
  if (touchModeState === "AUTO") touchModeState = "ON";
  updateTouchVisibility();
  applyHudLayout();
  showDialogue(getDisplayName(), "ഓറഞ്ച് പോർട്ടിക്കോയ്ക്ക് അടുത്ത് അബിനും ബിബിൻ രാജും കാത്തുനിൽക്കുന്നുണ്ട്, വേഗം ചെല്ലാം!");
}

function updateTouchVisibility() {
  const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
  const show = touchModeState === "ON" || (touchModeState === "AUTO" && isTouch);
  const tc = $("touch-controls");
  if (tc) {
    tc.classList.toggle("hidden", !(show && gameRunning));
    tc.style.display = (show && gameRunning) ? "block" : "none";
  }
}

function nearestInteractable() {
  let best = null, dist = 2.85;
  for (let i = 0; i < interactables.length; i++) {
    const item = interactables[i];
    const d = Math.hypot(playerState.x - item.x, playerState.z - item.z);
    if (d < dist && Math.abs(playerState.y - (item.y || 0)) < 2.2) { best = item; dist = d; }
  }
  return best;
}

function triggerInteraction() {
  const item = nearestInteractable();
  if (item) { item.action(); showDialogue("INTERACT", item.label, 1600); return; }
  const ch = CHAPTERS[currentChapterIdx];
  const dist = Math.hypot(playerState.x - ch.target.x, playerState.z - ch.target.z);
  if (dist < 4.5 && Math.abs(playerState.y - ch.target.y) < 2.5) {
    sfx.playCollect();
    showDialogue(ch.speaker, ch.dialogue);
    if (currentChapterIdx === 2) { speedBoostTimer = 18.0; $("chip-chaya").classList.add("active"); }
    if (currentChapterIdx === 13) { openQuizModal(); return; }
    if (currentChapterIdx < CHAPTERS.length - 1) setChapter(currentChapterIdx + 1);
    else finishSpeedrun();
  }
}

function openQuizModal() {
  gameRunning = false; updateTouchVisibility();
  const container = $("quiz-options-container"); container.innerHTML = "";
  const isS1 = season === 1;
  const qText = isS1 ? "ESP32-ന്റെ ശരിയായ കണക്ഷൻ ഏതാണ്?" : QUIZ[season][0];
  $("mentor-modal-desc").textContent = qText; speakMalayalam(qText);
  const opts = isS1
    ? [{ t: "3.3V റെഗുലേറ്റർ + TX/RX ക്രോസ്", ok: true }, { t: "12V നേരിട്ട് GPIO-യിൽ", ok: false }, { t: "ഗ്രൗണ്ട് ഇല്ലാതെ", ok: false }]
    : QUIZ[season][1].map((t, i) => ({ t, ok: i === 0 })).sort(() => Math.random() - 0.5);
  opts.forEach((o) => {
    const b = document.createElement("button"); b.className = "quiz-option"; b.textContent = o.t;
    b.onclick = () => {
      $("mentor-modal").classList.add("hidden"); gameRunning = true; updateTouchVisibility();
      elapsedSec = o.ok ? Math.max(0, elapsedSec - 10) : elapsedSec + 5;
      o.ok ? sfx.playWin() : sfx.playAlert(); setChapter(currentChapterIdx + 1);
    };
    container.appendChild(b);
  });
  const mm = $("mentor-modal"); mm.style.zIndex = "2000"; mm.classList.remove("hidden");
}

function finishSpeedrun() {
  gameRunning = false; sfx.playWin(); updateTouchVisibility();
  const finalTimeSec = Number(elapsedSec.toFixed(2));
  const rawScore = Math.max(2500, Math.round(12500 - finalTimeSec * 6.5 - penaltyCount * 350));
  const rank = rawScore >= 7800 ? "S+" : rawScore >= 6500 ? "S" : rawScore >= 5000 ? "A" : "B";
  loadTimes();
  times[season - 1] = times[season - 1] ? Math.min(times[season - 1], finalTimeSec) : finalTimeSec;
  try { localStorage.setItem(getSeasonStorageKey(), JSON.stringify(times)); } catch (e) {}
  $("end-player-name").textContent = getDisplayName(); $("end-score").textContent = rawScore;
  $("end-time").textContent = formatTime(finalTimeSec); $("end-penalties").textContent = penaltyCount;
  $("end-rank").textContent = rank; $("end-total").textContent = `ആകെ സമയം: ${formatTime(totalTime(times))} (${"★".repeat(times.length)})`;
  $("btn-next-season").classList.toggle("hidden", season >= 5); $("gameover-screen").classList.remove("hidden");
  submitGameScore({ gameId: playerIdentity.gameId, userId: playerIdentity.userId, name: playerIdentity.name, ign: playerIdentity.ign, score: rawScore, timeSec: finalTimeSec, rank, season, seasonTimes: times, ghostPath: season === 1 ? recordedGhostPath.slice(0, 180) : [] }, $("sync-status"));
}

function showBoard() {
  loadTimes();
  const rows = remoteBoard.filter((r) => Array.isArray(r.seasonTimes) && r.userId !== playerIdentity.userId).map((r) => ({ n: r.ign || r.name, t: r.seasonTimes }));
  rows.push({ n: getDisplayName(), t: times });
  rows.sort((a, b) => b.t.length - a.t.length || totalTime(a.t) - totalTime(b.t));
  const list = $("board-list"); list.innerHTML = "";
  rows.forEach((r, i) => {
    const d = document.createElement("div"); d.style.cssText = "font-size:15px;margin:6px 0;color:var(--gold-bright);font-weight:700;";
    d.textContent = `${i + 1}. ${r.n} ${"★".repeat(r.t.length)} — ${r.t.length ? formatTime(totalTime(r.t)) : "--"}`;
    list.appendChild(d);
  });
  const bs = $("board-screen"); bs.style.zIndex = "2000"; bs.classList.remove("hidden");
}

const radarCanvas = $("radar-canvas");
const radarCtx = radarCanvas.getContext("2d");
function drawRadar() {
  radarCtx.clearRect(0, 0, 58, 58);
  const cx = 29, cy = 29, scale = 0.56;
  radarCtx.fillStyle = "#ffd27a"; radarCtx.beginPath(); radarCtx.arc(cx, cy, 3.2, 0, Math.PI * 2); radarCtx.fill();
  const ch = CHAPTERS[currentChapterIdx];
  const rawOx = (ch.target.x - playerState.x) * scale, rawOz = (ch.target.z - playerState.z) * scale;
  const distObj = Math.hypot(rawOx, rawOz), clamp = distObj > 24 ? 24 / distObj : 1;
  radarCtx.fillStyle = "#2ec4b6"; radarCtx.beginPath(); radarCtx.arc(cx + rawOx * clamp, cy + rawOz * clamp, 3.2, 0, Math.PI * 2); radarCtx.fill();
  radarCtx.fillStyle = "#e63946";
  for (let i = 0; i < facultyNPCs.length; i++) {
    const f = facultyNPCs[i];
    const fx = (f.root.position.x - playerState.x) * scale, fz = (f.root.position.z - playerState.z) * scale;
    if (Math.hypot(fx, fz) < 26) { radarCtx.beginPath(); radarCtx.arc(cx + fx, cy + fz, 2.3, 0, Math.PI * 2); radarCtx.fill(); }
  }
}

function useSquadAssist() {
  if (gadgets.squad <= 0) return;
  gadgets.squad--; $("count-squad").textContent = gadgets.squad; sfx.playBoost();
  facultyNPCs.forEach((f) => { f.distractedTimer = 8.0; });
  showDialogue("കൂട്ടുകാരുടെ സഹായം", "കൂട്ടുകാർ അധ്യാപകരുടെ ശ്രദ്ധ 8 സെക്കൻഡ് തിരിച്ചുവിട്ടു!");
}
function useSmartphoneJam() {
  if (gadgets.phone <= 0) return;
  gadgets.phone--; $("count-phone").textContent = gadgets.phone; cctvDisabledTimer = 15.0; sfx.playBoost();
  $("chip-cctv").textContent = "CCTV ജാം (15s)"; $("chip-cctv").classList.add("active");
  showDialogue(getDisplayName(), "CCTV 15 സെക്കൻഡ് ബ്ലോക്ക് ചെയ്തു!");
}
function useBuzzerDecoy() {
  if (gadgets.buzzer <= 0) return;
  gadgets.buzzer--; $("count-buzzer").textContent = gadgets.buzzer; sfx.playCollect();
  facultyNPCs.forEach((f) => { if (Math.hypot(f.root.position.x - playerState.x, f.root.position.z - playerState.z) < 16) f.distractedTimer = 6.5; });
  showDialogue("പീസോ ബസർ", "അടുത്തുള്ള സ്റ്റാഫുകൾ മറ്റൊരു ഭാഗത്തേക്ക് തിരിഞ്ഞു!");
}
$("btn-squad").onclick = useSquadAssist;
$("btn-phone").onclick = useSmartphoneJam;
$("btn-buzzer").onclick = useBuzzerDecoy;
$("btn-read-obj").onclick = () => { const ch = CHAPTERS[currentChapterIdx]; if (ch && ch.objective) speakMalayalam(ch.objective, true); };
$("btn-replay-voice").onclick = () => { const txt = $("dialogue-text").textContent; if (txt) speakMalayalam(txt, true); };
$("btn-close-subtitle").onclick = () => { subtitlesDismissed = true; clearTimeout(dialogueTimeout); $("dialogue-box").classList.add("hidden"); $("subtitle-reopen").classList.add("visible"); };
$("subtitle-reopen").onclick = () => { subtitlesDismissed = false; $("subtitle-reopen").classList.remove("visible"); $("dialogue-box").classList.remove("hidden"); };

const keys = {};
let joyVector = { x: 0, y: 0 }, joyTouchId = null, camTouchId = null, lastCamX = 0, lastCamY = 0, isDragging = false, lastMX = 0, lastMY = 0;
window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "KeyC") playerState.isCrouching = !playerState.isCrouching;
  if (e.code === "Space" && playerState.isGrounded && gameRunning) { playerState.vy = 6.8; playerState.isGrounded = false; }
  if (e.code === "KeyE" && gameRunning) triggerInteraction();
  if (e.code === "Digit1" && gameRunning) useSquadAssist();
  if (e.code === "Digit2" && gameRunning) useSmartphoneJam();
  if (e.code === "Digit3" && gameRunning) useBuzzerDecoy();
});
window.addEventListener("keyup", (e) => { keys[e.code] = false; });
canvas.addEventListener("mousedown", (e) => { isDragging = true; lastMX = e.clientX; lastMY = e.clientY; });
window.addEventListener("mouseup", () => { isDragging = false; });
window.addEventListener("mousemove", (e) => {
  if (!isDragging || !gameRunning) return;
  const sens = (playerState.firstPerson ? userPrefs.sens.fppCam : userPrefs.sens.tppCam) / 100;
  playerState.camYaw -= (e.clientX - lastMX) * 0.0055 * sens;
  playerState.camPitch = Math.max(0.05, Math.min(0.85, playerState.camPitch + (e.clientY - lastMY) * 0.0045 * sens));
  lastMX = e.clientX; lastMY = e.clientY;
});

async function switchTab(tab) {
  ["settings", "graphics", "controls", "sensitivity", "storage"].forEach((t) => {
    const btn = $("tab-btn-" + t), pane = $("tab-pane-" + t);
    if (btn) btn.classList.toggle("active", t === tab);
    if (pane) pane.classList.toggle("hidden", t !== tab);
  });
  if (tab === "storage") {
    const info = await CacheManager.getStorageInfo();
    $("storage-ver").textContent = info.version;
    $("storage-used").textContent = info.usageText;
    $("storage-quota").textContent = info.quotaText;
  }
}

function openMenu(tab = "settings") {
  wasRunningBeforeSettings = gameRunning;
  gameRunning = false;
  updateTouchVisibility();
  syncSettingsUI();
  switchTab(tab);
  $("graphics-modal").classList.remove("hidden");
}

function closeMenu() {
  $("graphics-modal").classList.add("hidden");
  applyGraphicsSettings();
  if (wasRunningBeforeSettings) gameRunning = true;
  updateTouchVisibility();
}

function bindFastTap(el, handler) {
  if (!el) return;
  el.style.touchAction = "manipulation";
  let lastTouch = 0;
  el.addEventListener("touchend", (e) => { e.preventDefault(); e.stopPropagation(); lastTouch = Date.now(); handler.call(el, e); }, { passive: false });
  el.addEventListener("click", (e) => { if (Date.now() - lastTouch < 400) return; handler.call(el, e); });
}

["settings", "graphics", "controls", "sensitivity", "storage"].forEach((t) => bindFastTap($("tab-btn-" + t), () => switchTab(t)));
bindFastTap($("btn-open-settings"), () => openMenu("settings"));
bindFastTap($("btn-lobby-settings"), () => openMenu("settings"));
bindFastTap($("btn-close-graphics"), closeMenu);
bindFastTap($("btn-lobby-start"), startMission);
bindFastTap($("btn-play-again"), startMission);
bindFastTap($("btn-next-season"), () => { chooseSeason(season + 1); startMission(); });
bindFastTap($("btn-open-hud-editor"), openHudEditor);
$("season-row").querySelectorAll("button").forEach((b, i) => bindFastTap(b, () => chooseSeason(i + 1)));
document.querySelectorAll(".board-open").forEach((b) => bindFastTap(b, showBoard));
bindFastTap($("board-close"), () => $("board-screen").classList.add("hidden"));
bindFastTap($("btn-delete-resources"), async () => { await CacheManager.deleteAllResources(); switchTab("storage"); });
bindFastTap($("btn-reinstall-resources"), () => CacheManager.reinstallResources());
bindFastTap($("btn-voice-toggle"), () => { voiceEnabled = true; userPrefs.voice = true; saveUserPrefs(); syncSettingsUI(); });
bindFastTap($("btn-voice-off"), () => { voiceEnabled = false; userPrefs.voice = false; saveUserPrefs(); syncSettingsUI(); });
document.querySelectorAll("#gfx-quality-row .seg-btn").forEach((b) => bindFastTap(b, () => { gfxSettings.quality = b.dataset.val; applyGraphicsSettings(); }));
document.querySelectorAll("#fps-limit-row .seg-btn").forEach((b) => bindFastTap(b, () => { gfxSettings.fps = Number(b.dataset.val); applyGraphicsSettings(); }));
document.querySelectorAll("#shadows-row .seg-btn").forEach((b) => bindFastTap(b, () => { gfxSettings.shadows = b.dataset.val; applyGraphicsSettings(); }));
document.querySelectorAll("#touch-mode-row .seg-btn").forEach((b) => bindFastTap(b, () => { touchModeState = b.dataset.touch; userPrefs.touchMode = touchModeState; saveUserPrefs(); syncSettingsUI(); updateTouchVisibility(); }));
document.querySelectorAll("#gyro-mode-row .seg-btn").forEach((b) => bindFastTap(b, () => setGyroEnabled(b.dataset.gyro === "on")));
bindFastTap($("btn-invert-gyro-x"), () => { userPrefs.gyro.invertX = !userPrefs.gyro.invertX; saveUserPrefs(); syncSettingsUI(); });
bindFastTap($("btn-invert-gyro-y"), () => { userPrefs.gyro.invertY = !userPrefs.gyro.invertY; saveUserPrefs(); syncSettingsUI(); });
document.querySelectorAll("#cam-mode-row .seg-btn").forEach((b) => bindFastTap(b, () => {
  playerState.firstPerson = b.dataset.cam === "1ST";
  document.querySelectorAll("#cam-mode-row .seg-btn").forEach((x) => x.classList.toggle("selected", x === b));
  if (playerChar) playerChar.root.visible = !playerState.firstPerson;
}));

// Bind Sensitivity Sliders & +/- Stepper Buttons
const sensBindings = [
  ["sprintSens", "range-sprint-sens", "val-sprint-sens", 20, 100],
  ["tppCam", "range-tpp-cam", "val-tpp-cam", 20, 250],
  ["fppCam", "range-fpp-cam", "val-fpp-cam", 20, 250],
  ["tppGyroX", "range-tpp-gyro-x", "val-tpp-gyro-x", 10, 400],
  ["tppGyroY", "range-tpp-gyro-y", "val-tpp-gyro-y", 10, 400],
  ["fppGyroX", "range-fpp-gyro-x", "val-fpp-gyro-x", 10, 400],
  ["fppGyroY", "range-fpp-gyro-y", "val-fpp-gyro-y", 10, 400]
];
sensBindings.forEach(([key, rangeId, valId]) => {
  const el = $(rangeId);
  if (!el) return;
  el.addEventListener("input", () => {
    userPrefs.sens[key] = Number(el.value);
    if ($(valId)) $(valId).textContent = el.value + "%";
    saveUserPrefs();
  });
});
document.querySelectorAll(".step-btn").forEach((b) => {
  b.addEventListener("click", () => {
    const key = b.dataset.target;
    const delta = Number(b.dataset.delta);
    const meta = sensBindings.find((m) => m[0] === key);
    if (!meta) return;
    const v = Math.max(meta[3], Math.min(meta[4], userPrefs.sens[key] + delta));
    userPrefs.sens[key] = v;
    syncSettingsUI();
    saveUserPrefs();
  });
});

// Touch Joystick & Camera Drag
$("joystick-zone").addEventListener("touchstart", (e) => {
  if (document.body.classList.contains("hud-editing")) return;
  e.preventDefault(); joyTouchId = e.changedTouches[0].identifier;
}, { passive: false });
$("joystick-zone").addEventListener("touchmove", (e) => {
  if (document.body.classList.contains("hud-editing")) return;
  e.preventDefault();
  for (const t of e.changedTouches) if (t.identifier === joyTouchId) {
    const r = $("joystick-zone").getBoundingClientRect();
    let dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy); if (d > 42) { dx = dx / d * 42; dy = dy / d * 42; }
    $("joystick-knob").style.transform = `translate(${dx}px, ${dy}px)`;
    joyVector = { x: dx / 42, y: dy / 42 };
  }
}, { passive: false });
const resetJoy = () => { joyTouchId = null; joyVector = { x: 0, y: 0 }; $("joystick-knob").style.transform = "translate(0,0)"; };
$("joystick-zone").addEventListener("touchend", resetJoy);
$("joystick-zone").addEventListener("touchcancel", resetJoy);
$("camera-touch-zone").addEventListener("touchstart", (e) => { const t = e.changedTouches[0]; camTouchId = t.identifier; lastCamX = t.clientX; lastCamY = t.clientY; }, { passive: true });
$("camera-touch-zone").addEventListener("touchmove", (e) => {
  const sens = (playerState.firstPerson ? userPrefs.sens.fppCam : userPrefs.sens.tppCam) / 100;
  for (const t of e.changedTouches) if (t.identifier === camTouchId && gameRunning) {
    playerState.camYaw -= (t.clientX - lastCamX) * 0.007 * sens;
    playerState.camPitch = Math.max(0.05, Math.min(0.85, playerState.camPitch + (t.clientY - lastCamY) * 0.005 * sens));
    lastCamX = t.clientX; lastCamY = t.clientY;
  }
}, { passive: true });
const resetCamTouch = () => { camTouchId = null; };
$("camera-touch-zone").addEventListener("touchend", resetCamTouch);
$("camera-touch-zone").addEventListener("touchcancel", resetCamTouch);
$("tbtn-crouch").addEventListener("touchstart", (e) => { if (document.body.classList.contains("hud-editing")) return; e.preventDefault(); playerState.isCrouching = !playerState.isCrouching; e.currentTarget.classList.toggle("pressed", playerState.isCrouching); });
$("tbtn-jump").addEventListener("touchstart", (e) => { if (document.body.classList.contains("hud-editing")) return; e.preventDefault(); if (playerState.isGrounded && gameRunning) { playerState.vy = 6.8; playerState.isGrounded = false; } });
$("tbtn-interact").addEventListener("touchstart", (e) => { if (document.body.classList.contains("hud-editing")) return; e.preventDefault(); if (gameRunning) triggerInteraction(); });
$("tbtn-door").addEventListener("touchstart", (e) => { if (document.body.classList.contains("hud-editing")) return; e.preventDefault(); if (gameRunning) triggerInteraction(); });

const camVec = new THREE.Vector3();
let lastTime = performance.now(), fpsFrames = 0, fpsLast = performance.now(), frameCount = 0;
let lastRenderTime = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const targetFps = Math.max(30, Number(gfxSettings.fps || 60));
  const minFrameMs = targetFps >= 120 ? 0 : (1000 / targetFps) - 1;
  if (minFrameMs > 0 && now - lastRenderTime < minFrameMs) return;
  lastRenderTime = now;
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now; frameCount++; fpsFrames++;
  if (now - fpsLast >= 750) {
    const fps = Math.round((fpsFrames * 1000) / (now - fpsLast));
    const fpsEl = $("hud-fps-counter");
    if (fpsEl) {
      fpsEl.textContent = fps + " FPS";
      const isLow = fps < 35;
      fpsEl.classList.toggle("fps-low", isLow);
      fpsEl.classList.toggle("fps-good", !isLow);
    }
    if (gameRunning && fps < 42 && renderer.getPixelRatio() > 0.52) renderer.setPixelRatio(Math.max(0.52, renderer.getPixelRatio() - 0.08));
    fpsFrames = 0; fpsLast = now;
  }

  ceilingFans.forEach((f) => f.rotation.y += 6.5 * dt);
  if (typeof updateSeasonNPCWalkers === "function") updateSeasonNPCWalkers(dt);
  if (typeof updateCharacterMixers === "function") updateCharacterMixers(dt);

  for (let i = 0; i < animatedDoors.length; i++) {
    const d = animatedDoors[i];
    d.hinge.rotation.y += (d.target - d.hinge.rotation.y) * Math.min(1, dt * 5.5);
    if (Math.abs(d.hinge.rotation.y) > 0.65) {
      d.collider.minX = d.x - d.width / 2 - 0.04; d.collider.maxX = d.x - d.width / 2 + 0.08;
      d.collider.minZ = d.z - 0.10; d.collider.maxZ = d.z + 0.10;
    } else Object.assign(d.collider, d.closedCollider);
  }
  for (let i = 0; i < windowObjects.length; i++) {
    windowObjects[i].leaves.forEach(({ g, side }) => { g.rotation.y += ((windowObjects[i].open ? side * 0.78 : 0) - g.rotation.y) * Math.min(1, dt * 4); });
  }

  if (inLobby && playerChar) {
    playerChar.root.position.set(0, 0, 4);
    playerChar.root.rotation.y = Math.sin(now / 1400) * 0.5;
    if (playerChar.setAnimState) playerChar.setAnimState("idle");
    camera.position.set(0.6, 1.75, 8.4);
    camera.lookAt(0, 0.7, 4);
  } else if (gameRunning) {
    elapsedSec += dt;
    if ($("hud-timer") && frameCount % 2 === 0) $("hud-timer").textContent = formatTime(elapsedSec);
    if (speedBoostTimer > 0) { speedBoostTimer -= dt; if (speedBoostTimer <= 0) $("chip-chaya").classList.remove("active"); }
    if (cctvDisabledTimer > 0) { cctvDisabledTimer -= dt; if (cctvDisabledTimer <= 0) { $("chip-cctv").textContent = "CCTV സജീവം"; $("chip-cctv").classList.remove("active"); } }

    if (!waterTankHintShown && Math.hypot(playerState.x - (-36), playerState.z - (-28)) < 6.8) {
      waterTankHintShown = true;
      showDialogue("വാട്ടർ ടാങ്ക്", "റൗണ്ടഡ് സ്റ്റെപ്പുകളിലൂടെ വാട്ടർ ടാങ്കിന്റെ മുകളിൽ നടന്നു കയറി, അവിടുന്ന് ബിൽഡിങ്ങിന്റെ മേൽക്കൂരയിലേക്ക് ചാടി കടക്കാം!", 5200);
    }

    ghostSampleAccum += dt;
    if (season === 1 && ghostSampleAccum >= 0.35) {
      ghostSampleAccum = 0;
      if (recordedGhostPath.length < 180) recordedGhostPath.push([Number(playerState.x.toFixed(2)), Number(playerState.y.toFixed(2)), Number(playerState.z.toFixed(2)), Number(playerState.yaw.toFixed(2))]);
    }
    if (ghostChar && season === 1 && Array.isArray(topGhostFrames) && topGhostFrames.length > 0) {
      const fIdx = Math.min(topGhostFrames.length - 1, Math.floor(elapsedSec / 0.35));
      const frame = topGhostFrames[fIdx];
      if (frame && frame.length >= 3) { ghostChar.root.visible = true; ghostChar.root.position.set(frame[0], frame[1], frame[2]); if (frame.length >= 4) ghostChar.root.rotation.y = frame[3]; }
    }

    let mf = 0, mr = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) mf += 1;
    if (keys["KeyS"] || keys["ArrowDown"]) mf -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) mr += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) mr -= 1;
    if (Math.hypot(joyVector.x, joyVector.y) > 0.08) { mf = -joyVector.y; mr = joyVector.x; }

    const inputMag = Math.min(1, Math.hypot(mf, mr));
    const sprintThreshold = 1.05 - (userPrefs.sens.sprintSens / 100) * 0.72;
    const isSprinting = inputMag >= sprintThreshold && !playerState.isCrouching;
    const baseSpeed = isSprinting ? 7.6 : 5.8;
    const speed = playerState.isCrouching ? 3.5 : (speedBoostTimer > 0 ? 8.8 : baseSpeed);
    const sinY = Math.sin(playerState.camYaw), cosY = Math.cos(playerState.camYaw);
    playerState.vx = (-sinY * mf + cosY * mr) * speed;
    playerState.vz = (-cosY * mf - sinY * mr) * speed;
    if (playerState.isGrounded && inputMag <= 0.08) { playerState.vx = 0; playerState.vz = 0; }

    const next = resolveHorizontalCollisions(playerState.x + playerState.vx * dt, playerState.z + playerState.vz * dt, playerState.y);
    playerState.x = next.x; playerState.z = next.z;
    const floorY = getFloorHeightAt(playerState.x, playerState.z, playerState.y);
    playerState.vy -= 18.5 * dt; playerState.y += playerState.vy * dt;
    if (playerState.y <= floorY) { playerState.y = floorY; playerState.vy = 0; playerState.isGrounded = true; }

    const crouchGroundDrop = (playerState.isGrounded && playerState.isCrouching) ? -0.18 : 0;
    playerChar.root.position.set(playerState.x, playerState.y + crouchGroundDrop, playerState.z);
    if (inputMag > 0.08) playerState.yaw = Math.atan2(playerState.vx, playerState.vz);
    playerChar.root.rotation.y = playerState.yaw;

    if (playerChar.setAnimState) {
      if (!playerState.isGrounded) playerChar.setAnimState("jump");
      else if (inputMag <= 0.08) playerChar.setAnimState(playerState.isCrouching ? "crouchIdle" : "idle");
      else if (playerState.isCrouching) playerChar.setAnimState("crouchWalk");
      else if (isSprinting || speedBoostTimer > 0) playerChar.setAnimState("run");
      else playerChar.setAnimState("walk");
    }
    if (playerChar.meshGroup && playerState.isGrounded) playerChar.meshGroup.position.y = playerState.isCrouching ? -0.22 : 0;

    let maxAlert = 0;
    for (let i = 0; i < facultyNPCs.length; i++) {
      const f = facultyNPCs[i];
      if (f.distractedTimer > 0) { f.distractedTimer -= dt; f.root.rotation.y += 2.5 * dt; if (f.setAnimState) f.setAnimState("idle"); continue; }
      const tx = f.targetEnd ? f.x2 : f.x1, tz = f.targetEnd ? f.z2 : f.z1;
      const dx = tx - f.root.position.x, dz = tz - f.root.position.z, dist = Math.hypot(dx, dz);
      const canteenDoorObj = animatedDoors.find((ad) => ad.label === "Canteen entrance");
      const doorClosed = canteenDoorObj && (!canteenDoorObj.open && Math.abs(canteenDoorObj.hinge.rotation.y) < 0.55);
      const stepX = dist > 0.001 ? (dx / dist) * f.speed * dt : 0, stepZ = dist > 0.001 ? (dz / dist) * f.speed * dt : 0;
      const nextX = f.root.position.x + stepX, nextZ = f.root.position.z + stepZ;
      const crossesCanteenDoor = doorClosed && Math.abs(nextX - 25.5) < 1.15 && ((f.root.position.z < 6.0 && nextZ >= 5.35) || (f.root.position.z > 6.0 && nextZ <= 6.65));
      if (dist < 0.4) f.targetEnd = !f.targetEnd;
      else if (crossesCanteenDoor) { if (f.setAnimState) f.setAnimState("idle"); }
      else { f.root.position.x = nextX; f.root.position.z = nextZ; f.root.rotation.y = Math.atan2(dx, dz); if (f.setAnimState) f.setAnimState("walk"); }
      if (cctvDisabledTimer <= 0 && Math.abs(f.y - playerState.y) < 1.8) {
        const px = playerState.x - f.root.position.x, pz = playerState.z - f.root.position.z;
        const pDist = Math.hypot(px, pz), range = playerState.isCrouching ? f.range * 0.52 : f.range;
        if (pDist < range && pDist > 0.01) {
          const dot = (px / pDist) * Math.sin(f.root.rotation.y) + (pz / pDist) * Math.cos(f.root.rotation.y);
          if (dot > 0.72) maxAlert = Math.max(maxAlert, (1 - pDist / range) * 140);
        }
      }
    }
    if (maxAlert > 0) {
      stealthAlert = Math.min(100, stealthAlert + maxAlert * dt * 1.4);
      if (stealthAlert >= 100) {
        stealthAlert = 0; penaltyCount++; elapsedSec += 8.0; sfx.playAlert();
        showDialogue("പിടിക്കപ്പെട്ടു!", "+8 സെക്കൻഡ് പെനാൽറ്റി! കുനിഞ്ഞു നടക്കൂ.");
        const safePush = resolveHorizontalCollisions(playerState.x, playerState.z + 3.5, playerState.y);
        playerState.x = safePush.x; playerState.z = safePush.z;
      }
    } else stealthAlert = Math.max(0, stealthAlert - 42 * dt);
    $("stealth-fill").style.width = `${Math.round(stealthAlert)}%`;
    $("stealth-fill").style.background = stealthAlert > 65 ? "#e63946" : (stealthAlert > 30 ? "#e0a030" : "#2ec4b6");
    $("stealth-pct").textContent = `${Math.round(stealthAlert)}%`;

    if (isRaining && rainParticles) {
      const posAttr = rainParticles.geometry.attributes.position, speeds = rainParticles.userData.speeds;
      for (let i = 0; i < speeds.length; i++) {
        const k = i * 2, fall = speeds[i] * dt;
        let y1 = posAttr.getY(k) - fall, y2 = posAttr.getY(k + 1) - fall;
        let x1 = posAttr.getX(k) - fall * .22, x2 = posAttr.getX(k + 1) - fall * .22;
        let z1 = posAttr.getZ(k) + fall * .08, z2 = posAttr.getZ(k + 1) + fall * .08;
        if (y1 < 0) { x1 = (Math.random() - .5) * 92; y1 = 24 + Math.random() * 5; z1 = (Math.random() - .5) * 92; x2 = x1 - .22; y2 = y1 - .95; z2 = z1 + .08; }
        posAttr.setXYZ(k, x1, y1, z1); posAttr.setXYZ(k + 1, x2, y2, z2);
      }
      posAttr.needsUpdate = true;
    }
    if (sky) sky.material.uniforms.uTime.value = now * .001;
    if (typeof updateRainVisuals === "function") updateRainVisuals(isRaining, now * .001);
    if (Math.hypot(playerState.x - CHAPTERS[currentChapterIdx].target.x, playerState.z - CHAPTERS[currentChapterIdx].target.z) < 2.2) triggerInteraction();
    if (missionBeacon) missionBeacon.rotation.y += 1.8 * dt;
    if (frameCount % 8 === 0) drawRadar();

    if (playerState.firstPerson) {
      camera.position.set(playerState.x, playerState.y + (playerState.isCrouching ? 1.15 : 1.62), playerState.z);
      camera.lookAt(playerState.x - Math.sin(playerState.camYaw) * 10, camera.position.y - Math.tan(playerState.camPitch) * 6, playerState.z - Math.cos(playerState.camYaw) * 10);
    } else {
      const dist = playerState.isCrouching ? 4.8 : 5.4;
      const safe = resolveCameraCollision(playerState.x, playerState.y + 1.35, playerState.z, playerState.x + Math.sin(playerState.camYaw) * dist, playerState.y + 2.35 + playerState.camPitch * 3.8, playerState.z + Math.cos(playerState.camYaw) * dist, playerState.y);
      camVec.set(safe.x, safe.y, safe.z);
      camera.position.lerp(camVec, userPrefs.gyro.enabled ? 0.85 : 0.28);
      camera.lookAt(playerState.x, playerState.y + 1.35, playerState.z);
    }
  }
  renderer.render(scene, camera);
}

async function bootAfterLaunch() {
  $("launch-screen").classList.add("hidden");
  document.body.classList.add("launched");
  $("preloader-screen").classList.remove("hidden");
  await loadUserPrefs();
  let tipIdx = 0;
  tipTimer = setInterval(() => { tipIdx = (tipIdx + 1) % LOADING_TIPS.length; $("loader-tip").textContent = LOADING_TIPS[tipIdx]; }, 3200);
  await CacheManager.registerServiceWorker();
  const status = await CacheManager.checkResourcesStatus();
  if (!status.hasAll) {
    $("loader-status").textContent = "Downloading Resources...";
    await CacheManager.downloadResources((pct, label, size) => {
      $("loader-fill").style.width = pct + "%"; $("loader-pct").textContent = pct + "%";
      $("loader-status").textContent = label; $("loader-size").textContent = size;
    });
  }
  $("loader-status").textContent = "Building Varenga-Style Campus...";
  $("loader-fill").style.width = "50%"; $("loader-pct").textContent = "50%";
  buildCampusWorld(scene);
  $("loader-status").textContent = "Loading 3D Characters (FBX)...";
  $("loader-fill").style.width = "70%"; $("loader-pct").textContent = "70%";
  await preloadFBXAssets();
  initCharactersAndNPCs(scene);
  initRainSystem(scene);
  $("loader-fill").style.width = "90%"; $("loader-pct").textContent = "90%";
  const dyn = new Set([playerChar.root, ghostChar.root, rafeekSirNPC.root, missionBeacon, rainParticles]);
  squadNPCs.forEach((s) => dyn.add(s.root));
  facultyNPCs.forEach((f) => dyn.add(f.root));
  Object.values(cast).forEach((c) => dyn.add(c.root));
  animatedDoors.forEach((d) => dyn.add(d.hinge));
  ceilingFans.forEach((f) => dyn.add(f));
  batchStaticWorldMeshes(scene, dyn);
  applyGraphicsSettings();
  setupHudDragging();
  applyHudLayout();
  if (userPrefs.gyro.enabled) setGyroEnabled(true);
  renderer.compile(scene, camera);
  clearInterval(tipTimer);
  $("loader-fill").style.width = "100%"; $("loader-pct").textContent = "100%";
  fetchLeaderboardInit((frames) => { if (frames && frames.length > 0 && $("chip-ghost")) $("chip-ghost").classList.add("active"); });
  setupAuthListener(() => openLobby());
  setTimeout(() => { openLobby(); requestAnimationFrame(animate); }, 350);
}

// --- Secure Standalone Launch Guard (Block direct URL access, require launch from iframe) ---
const isInsideIframe = (() => {
  try { return window.self !== window.top; } catch (e) { return true; }
})();

const launchParams = new URLSearchParams(window.location.search);
const isStandaloneLaunch = launchParams.get("standalone") === "1";

// Lightweight cipher + Base64 encoding for URL hash payload (never sent to server, immediately wiped from address bar)
const _KLM_CIPHER_KEY = "KLM_GPTC_SECURE_2026_V2";
function encodeSecurePayload(obj) {
  const raw = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(raw);
  const keyBytes = new TextEncoder().encode(_KLM_CIPHER_KEY);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
  }
  let bin = "";
  for (let i = 0; i < out.length; i++) bin += String.fromCharCode(out[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeSecurePayload(token) {
  try {
    let b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    const keyBytes = new TextEncoder().encode(_KLM_CIPHER_KEY);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i) ^ keyBytes[i % keyBytes.length];
    }
    const raw = new TextDecoder().decode(bytes);
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

let hasValidSecureSession = false;
(function hydrateSecureLaunch() {
  const hash = window.location.hash || "";
  if (hash.startsWith("#klm=")) {
    const token = hash.slice(5);
    const data = decodeSecurePayload(token);
    if (data && data.launchKey && String(data.launchKey).startsWith("KLM_") && data.userId) {
      playerIdentity.userId = data.userId;
      playerIdentity.name = data.name || "";
      playerIdentity.ign = data.ign || "";
      playerIdentity.isGuest = Boolean(data.isGuest);
      hasValidSecureSession = true;
      // Save in sessionStorage for this tab only, then immediately wipe the hash from the URL bar
      try {
        sessionStorage.setItem("KLM_ACTIVE_SESSION", token);
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch (e) {}
    }
  } else if (isStandaloneLaunch) {
    try {
      const saved = sessionStorage.getItem("KLM_ACTIVE_SESSION");
      if (saved) {
        const data = decodeSecurePayload(saved);
        if (data && data.launchKey && String(data.launchKey).startsWith("KLM_") && data.userId) {
          playerIdentity.userId = data.userId;
          playerIdentity.name = data.name || "";
          playerIdentity.ign = data.ign || "";
          playerIdentity.isGuest = Boolean(data.isGuest);
          hasValidSecureSession = true;
        }
      }
    } catch (e) {}
  }
})();

// Check if a player opened the game URL directly (outside iframe & without valid encrypted session)
function checkDirectAccessGuard() {
  if (isInsideIframe) return true;
  if (isStandaloneLaunch && hasValidSecureSession) return true;
  return false;
}

// Verify login state & direct access immediately on load
function enforceSecurityLock() {
  const lockEl = $("guest-lock-screen");
  const launchEl = $("launch-screen");
  if (!checkDirectAccessGuard()) {
    if (launchEl) launchEl.classList.add("hidden");
    if (lockEl) {
      lockEl.classList.remove("hidden");
      const title = lockEl.querySelector(".game-title");
      const msg = lockEl.querySelector("p");
      if (title) title.textContent = "LOGIN TO KLM ESPORTS";
      if (msg) msg.innerHTML = "ഈ ഗെയിം കളിക്കുന്നതിന് <b>KLM Esports</b>-ൽ ലോഗിൻ ചെയ്യേണ്ടതുണ്ട്.<br>ദയവായി <b>KLM Esports</b> വെബ്സൈറ്റിൽ ലോഗിൻ ചെയ്ത് <b>LAUNCH</b> ബട്ടൺ അമർത്തി പ്രവേശിക്കുക.";
    }
    return false;
  }
  return true;
}

$("btn-launch-game").addEventListener("click", () => {
  sfx.init();
  // If running inside an iframe, open standalone top-level tab with encrypted hash payload (no plain-text userId in URL)
  if (isInsideIframe) {
    if (!evaluateAuthLock()) {
      return; // Require login before launching
    }
    const payload = {
      launchKey: "KLM_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      userId: playerIdentity.userId,
      name: playerIdentity.name,
      ign: playerIdentity.ign,
      isGuest: Boolean(playerIdentity.isGuest)
    };
    const encoded = encodeSecurePayload(payload);
    const u = new URL(window.location.href);
    u.search = "?standalone=1";
    u.hash = "klm=" + encoded;
    window.open(u.toString(), "_blank");
    return;
  }
  // If already in standalone tab, verify security lock & login before booting
  if (!enforceSecurityLock() || !evaluateAuthLock()) return;
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (req) Promise.resolve(req.call(el)).then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {}); }).catch(() => {});
  bootAfterLaunch();
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener("DOMContentLoaded", () => {
  try {
    enforceSecurityLock();
    updateTouchVisibility();
  } catch (e) {}
});
