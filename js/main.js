/**
 * CIRCUIT BREAK: GPTC PUNALUR - Main Engine, Loop, Controls & Lobby Flow
 * KLM Esports | Version 2.0.0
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
scene.add(sunLight);

let season = 1, CHAPTERS = S1, currentChapterIdx = 0;
let gameRunning = false, inLobby = false, heroName = "default";
let elapsedSec = 0, penaltyCount = 0, stealthAlert = 0, speedBoostTimer = 0, cctvDisabledTimer = 0, isRaining = false;
let recordedGhostPath = [], ghostSampleAccum = 0;
let gfxSettings = { quality: "smooth", fps: 60, shadows: "off" };
let touchModeState = "AUTO", wasRunningBeforeSettings = false;
let dialogueTimeout = null, subtitlesDismissed = false, tipTimer = null;

try { const s = localStorage.getItem("KLM_GPTC_GFX"); if (s) gfxSettings = { ...gfxSettings, ...JSON.parse(s) }; } catch (e) {}

const playerState = {
  x: 0, y: 0, z: 14, vx: 0, vy: 0, vz: 0,
  yaw: Math.PI, camYaw: Math.PI, camPitch: 0.28,
  isGrounded: true, isCrouching: false, firstPerson: false
};
const gadgets = { squad: 2, phone: 1, buzzer: 2 };

function formatTime(sec) {
  const mins = Math.floor(sec / 60);
  const rem = (sec % 60).toFixed(1);
  return `${String(mins).padStart(2, "0")}:${rem.padStart(4, "0")}`;
}

function applyMood() {
  const [top, low, sun, power] = MOODS[season - 1];
  if (!sky) {
    sky = new THREE.Mesh(
      new THREE.SphereGeometry(350, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false,
        uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
        vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "uniform vec3 top,low;varying vec3 p;void main(){float y=max(normalize(p).y,0.);gl_FragColor=vec4(mix(low,top,pow(y,.65)),1.);}"
      })
    );
    scene.add(sky);
  }
  sky.material.uniforms.top.value.set(top);
  sky.material.uniforms.low.value.set(low);
  scene.fog.color.set(low);
  sunLight.color.set(sun);
  sunLight.intensity = power;
  renderer.shadowMap.needsUpdate = true;
}

function applyGraphicsSettings() {
  const q = gfxSettings.quality;
  const dpr = window.devicePixelRatio || 1;
  const scale = q === "supersmooth" ? 0.58 : q === "smooth" ? 0.72 : q === "balanced" ? Math.min(dpr, 0.95) : q === "hd" ? Math.min(dpr, 1.25) : Math.min(dpr, 1.6);
  renderer.setPixelRatio(scale);
  renderer.setSize(window.innerWidth, window.innerHeight);
  const shOn = gfxSettings.shadows === "on";
  renderer.shadowMap.enabled = shOn;
  sunLight.castShadow = shOn;
  renderer.shadowMap.needsUpdate = true;
  $("gfx-desc-tag").textContent = q.toUpperCase();
  $("fps-desc-tag").textContent = gfxSettings.fps >= 120 ? "Extreme" : gfxSettings.fps + " FPS";
  document.querySelectorAll("#gfx-quality-row .seg-btn").forEach((b) => b.classList.toggle("selected", b.dataset.val === q));
  document.querySelectorAll("#fps-limit-row .seg-btn").forEach((b) => b.classList.toggle("selected", Number(b.dataset.val) === Number(gfxSettings.fps)));
  document.querySelectorAll("#shadows-row .seg-btn").forEach((b) => b.classList.toggle("selected", b.dataset.val === gfxSettings.shadows));
  applyMood();
  try { localStorage.setItem("KLM_GPTC_GFX", JSON.stringify(gfxSettings)); } catch (e) {}
}

function showDialogue(speaker, msg, duration = 5600) {
  clearTimeout(dialogueTimeout);
  $("dialogue-speaker").textContent = speaker;
  $("dialogue-text").textContent = msg;
  speakMalayalam(msg);
  if (subtitlesDismissed) return;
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
}

function chooseSeason(n) {
  loadTimes();
  if (n > times.length + 1) return;
  season = n;
  CHAPTERS = buildSeason(n);
  $("season-row").querySelectorAll("button").forEach((b, i) => {
    b.classList.toggle("active", i + 1 === n);
    b.disabled = i > times.length;
    b.style.opacity = b.disabled ? 0.35 : 1;
  });
}

function chooseCharacter(name) {
  heroName = name;
  Object.keys(LOOKS).forEach((k) => {
    const target = k === "default" ? playerChar : (squadNPCs.find((s) => s.name === k) || cast[k]);
    paintCharacter(target, LOOKS[k]);
  });
  if (name !== "default") {
    const picked = squadNPCs.find((s) => s.name === name) || cast[name];
    paintCharacter(playerChar, LOOKS[name]);
    paintCharacter(picked, LOOKS.default);
  }
  $("lobby-chars").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.n === name));
}

function openLobby() {
  $("preloader-screen").classList.add("hidden");
  if (!evaluateAuthLock()) return;
  $("lobby-player-name").textContent = getDisplayName();
  const charBox = $("lobby-chars");
  if (charBox.children.length === 0) {
    Object.keys(LOOKS).forEach((name) => {
      const b = document.createElement("button");
      b.dataset.n = name;
      b.textContent = name === "default" ? getDisplayName() : name;
      b.onclick = () => chooseCharacter(name);
      charBox.appendChild(b);
    });
  }
  loadTimes();
  chooseSeason(Math.min(5, times.length + 1));
  chooseCharacter(heroName);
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
  speedBoostTimer = 0; cctvDisabledTimer = 0; recordedGhostPath = [];
  gadgets.squad = 2; gadgets.phone = 1; gadgets.buzzer = 2;
  $("count-squad").textContent = "2"; $("count-phone").textContent = "1"; $("count-buzzer").textContent = "2";
  playerState.x = 0; playerState.y = 0; playerState.z = 14; playerState.vx = 0; playerState.vy = 0; playerState.vz = 0;
  playerState.camYaw = Math.PI; playerState.isCrouching = false; playerState.isGrounded = true;
  CAST.forEach(([name, from]) => { if (cast[name]) cast[name].root.visible = season >= from; });
  setChapter(0);
  gameRunning = true;
  updateTouchVisibility();
  showDialogue(getDisplayName(), "ഓറഞ്ച് പോർട്ടിക്കോയ്ക്ക് അടുത്ത് അബിനും ബിബിൻ രാജും കാത്തുനിൽക്കുന്നുണ്ട്, വേഗം ചെല്ലാം!");
}

function updateTouchVisibility() {
  const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
  const show = touchModeState === "ON" || (touchModeState === "AUTO" && isTouch);
  $("touch-controls").classList.toggle("hidden", !(show && gameRunning));
  document.querySelectorAll("#touch-mode-row .seg-btn").forEach((b) => b.classList.toggle("selected", b.dataset.touch === touchModeState));
}

function triggerInteraction() {
  const ch = CHAPTERS[currentChapterIdx];
  const dist = Math.hypot(playerState.x - ch.target.x, playerState.z - ch.target.z);
  if (dist < 4.5 && Math.abs(playerState.y - ch.target.y) < 2.5) {
    sfx.playCollect();
    showDialogue(ch.speaker, ch.dialogue);
    if (currentChapterIdx === 2) {
      speedBoostTimer = 18.0;
      $("chip-chaya").classList.add("active");
    }
    if (currentChapterIdx === 13) {
      openQuizModal();
      return;
    }
    if (currentChapterIdx < CHAPTERS.length - 1) setChapter(currentChapterIdx + 1);
    else finishSpeedrun();
  }
}

function openQuizModal() {
  gameRunning = false;
  const container = $("quiz-options-container");
  container.innerHTML = "";
  const isS1 = season === 1;
  const qText = isS1 ? "ESP32-ന്റെ ശരിയായ കണക്ഷൻ ഏതാണ്?" : QUIZ[season][0];
  $("mentor-modal-desc").textContent = qText;
  speakMalayalam(qText);
  const opts = isS1
    ? [{ t: "3.3V റെഗുലേറ്റർ + TX/RX ക്രോസ്", ok: true }, { t: "12V നേരിട്ട് GPIO-യിൽ", ok: false }, { t: "ഗ്രൗണ്ട് ഇല്ലാതെ", ok: false }]
    : QUIZ[season][1].map((t, i) => ({ t, ok: i === 0 })).sort(() => Math.random() - 0.5);
  opts.forEach((o) => {
    const b = document.createElement("button");
    b.className = "quiz-option"; b.textContent = o.t;
    b.onclick = () => {
      $("mentor-modal").classList.add("hidden");
      gameRunning = true;
      elapsedSec = o.ok ? Math.max(0, elapsedSec - 10) : elapsedSec + 5;
      o.ok ? sfx.playWin() : sfx.playAlert();
      setChapter(currentChapterIdx + 1);
    };
    container.appendChild(b);
  });
  $("mentor-modal").classList.remove("hidden");
}

function finishSpeedrun() {
  gameRunning = false;
  sfx.playWin();
  updateTouchVisibility();
  const finalTimeSec = Number(elapsedSec.toFixed(2));
  const rawScore = Math.max(2500, Math.round(12500 - finalTimeSec * 6.5 - penaltyCount * 350));
  const rank = rawScore >= 7800 ? "S+" : rawScore >= 6500 ? "S" : rawScore >= 5000 ? "A" : "B";
  loadTimes();
  times[season - 1] = times[season - 1] ? Math.min(times[season - 1], finalTimeSec) : finalTimeSec;
  try { localStorage.setItem(getSeasonStorageKey(), JSON.stringify(times)); } catch (e) {}
  $("end-player-name").textContent = getDisplayName();
  $("end-score").textContent = rawScore;
  $("end-time").textContent = formatTime(finalTimeSec);
  $("end-penalties").textContent = penaltyCount;
  $("end-rank").textContent = rank;
  $("end-total").textContent = `ആകെ സമയം: ${formatTime(totalTime(times))} (${"★".repeat(times.length)})`;
  $("btn-next-season").classList.toggle("hidden", season >= 5);
  $("gameover-screen").classList.remove("hidden");
  submitGameScore({ gameId: playerIdentity.gameId, userId: playerIdentity.userId, name: playerIdentity.name, ign: playerIdentity.ign, score: rawScore, timeSec: finalTimeSec, rank, season, seasonTimes: times, ghostPath: season === 1 ? recordedGhostPath.slice(0, 180) : [] }, $("sync-status"));
}

function showBoard() {
  loadTimes();
  const rows = remoteBoard.filter((r) => Array.isArray(r.seasonTimes) && r.userId !== playerIdentity.userId).map((r) => ({ n: r.ign || r.name, t: r.seasonTimes }));
  rows.push({ n: getDisplayName(), t: times });
  rows.sort((a, b) => b.t.length - a.t.length || totalTime(a.t) - totalTime(b.t));
  const list = $("board-list"); list.innerHTML = "";
  rows.forEach((r, i) => {
    const d = document.createElement("div");
    d.style.cssText = "font-size:15px;margin:6px 0;color:var(--gold-bright);font-weight:700;";
    d.textContent = `${i + 1}. ${r.n} ${"★".repeat(r.t.length)} — ${r.t.length ? formatTime(totalTime(r.t)) : "--"}`;
    list.appendChild(d);
  });
  $("board-screen").classList.remove("hidden");
}

// Controls
const keys = {};
let joyVector = { x: 0, y: 0 }, joyTouchId = null, camTouchId = null, lastCamX = 0, lastCamY = 0, isDragging = false, lastMX = 0, lastMY = 0;
window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "KeyC") playerState.isCrouching = !playerState.isCrouching;
  if (e.code === "Space" && playerState.isGrounded && gameRunning) { playerState.vy = 6.8; playerState.isGrounded = false; }
  if (e.code === "KeyE" && gameRunning) triggerInteraction();
});
window.addEventListener("keyup", (e) => { keys[e.code] = false; });
canvas.addEventListener("mousedown", (e) => { isDragging = true; lastMX = e.clientX; lastMY = e.clientY; });
window.addEventListener("mouseup", () => { isDragging = false; });
window.addEventListener("mousemove", (e) => {
  if (!isDragging || !gameRunning) return;
  playerState.camYaw -= (e.clientX - lastMX) * 0.0055;
  playerState.camPitch = Math.max(0.05, Math.min(0.85, playerState.camPitch + (e.clientY - lastMY) * 0.0045));
  lastMX = e.clientX; lastMY = e.clientY;
});

// UI Wiring
async function switchTab(tab) {
  ["settings", "graphics", "storage"].forEach((t) => {
    $("tab-btn-" + t).classList.toggle("active", t === tab);
    $("tab-pane-" + t).classList.toggle("hidden", t !== tab);
  });
  if (tab === "storage") {
    const info = await CacheManager.getStorageInfo();
    $("storage-ver").textContent = info.version;
    $("storage-used").textContent = info.usageText;
    $("storage-quota").textContent = info.quotaText;
  }
}
function openMenu(tab = "settings") { wasRunningBeforeSettings = gameRunning; gameRunning = false; switchTab(tab); $("graphics-modal").classList.remove("hidden"); }
function closeMenu() { $("graphics-modal").classList.add("hidden"); applyGraphicsSettings(); if (wasRunningBeforeSettings) gameRunning = true; }

$("tab-btn-settings").onclick = () => switchTab("settings");
$("tab-btn-graphics").onclick = () => switchTab("graphics");
$("tab-btn-storage").onclick = () => switchTab("storage");
$("btn-open-settings").onclick = () => openMenu("settings");
$("btn-open-graphics").onclick = () => openMenu("graphics");
$("btn-lobby-settings").onclick = () => openMenu("settings");
$("btn-lobby-graphics").onclick = () => openMenu("graphics");
$("btn-close-graphics").onclick = closeMenu;
$("btn-lobby-start").onclick = startMission;
$("btn-play-again").onclick = startMission;
$("btn-next-season").onclick = () => { chooseSeason(season + 1); startMission(); };
$("season-row").querySelectorAll("button").forEach((b, i) => b.onclick = () => chooseSeason(i + 1));
document.querySelectorAll(".board-open").forEach((b) => b.onclick = showBoard);
$("board-close").onclick = () => $("board-screen").classList.add("hidden");
$("btn-delete-resources").onclick = async () => { await CacheManager.deleteAllResources(); switchTab("storage"); };
$("btn-reinstall-resources").onclick = () => CacheManager.reinstallResources();
$("btn-voice-toggle").onclick = () => { voiceEnabled = true; $("btn-voice-toggle").classList.add("selected"); $("btn-voice-off").classList.remove("selected"); };
$("btn-voice-off").onclick = () => { voiceEnabled = false; $("btn-voice-off").classList.add("selected"); $("btn-voice-toggle").classList.remove("selected"); };
document.querySelectorAll("#gfx-quality-row .seg-btn").forEach((b) => b.onclick = () => { gfxSettings.quality = b.dataset.val; applyGraphicsSettings(); });
document.querySelectorAll("#fps-limit-row .seg-btn").forEach((b) => b.onclick = () => { gfxSettings.fps = Number(b.dataset.val); applyGraphicsSettings(); });
document.querySelectorAll("#shadows-row .seg-btn").forEach((b) => b.onclick = () => { gfxSettings.shadows = b.dataset.val; applyGraphicsSettings(); });
document.querySelectorAll("#touch-mode-row .seg-btn").forEach((b) => b.onclick = () => { touchModeState = b.dataset.touch; updateTouchVisibility(); });
document.querySelectorAll("#cam-mode-row .seg-btn").forEach((b) => b.onclick = () => {
  playerState.firstPerson = b.dataset.cam === "1ST";
  document.querySelectorAll("#cam-mode-row .seg-btn").forEach((x) => x.classList.toggle("selected", x === b));
  if (playerChar) playerChar.root.visible = !playerState.firstPerson;
});

// Touch Events
$("joystick-zone").addEventListener("touchstart", (e) => { e.preventDefault(); joyTouchId = e.changedTouches[0].identifier; }, { passive: false });
$("joystick-zone").addEventListener("touchmove", (e) => {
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
  for (const t of e.changedTouches) if (t.identifier === camTouchId && gameRunning) {
    playerState.camYaw -= (t.clientX - lastCamX) * 0.007;
    playerState.camPitch = Math.max(0.05, Math.min(0.85, playerState.camPitch + (t.clientY - lastCamY) * 0.005));
    lastCamX = t.clientX; lastCamY = t.clientY;
  }
}, { passive: true });
$("tbtn-crouch").addEventListener("touchstart", (e) => { e.preventDefault(); playerState.isCrouching = !playerState.isCrouching; e.currentTarget.classList.toggle("pressed", playerState.isCrouching); });
$("tbtn-jump").addEventListener("touchstart", (e) => { e.preventDefault(); if (playerState.isGrounded && gameRunning) { playerState.vy = 6.8; playerState.isGrounded = false; } });
$("tbtn-interact").addEventListener("touchstart", (e) => { e.preventDefault(); if (gameRunning) triggerInteraction(); });
$("tbtn-door").addEventListener("touchstart", (e) => { e.preventDefault(); if (gameRunning) triggerInteraction(); });

// Main Loop
const camVec = new THREE.Vector3();
let lastTime = performance.now(), fpsFrames = 0, fpsLast = performance.now(), frameCount = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now; frameCount++; fpsFrames++;
  if (now - fpsLast >= 750) {
    const fps = Math.round((fpsFrames * 1000) / (now - fpsLast));
    $("hud-fps-counter").textContent = fps + " FPS";
    if (gameRunning && fps < 42 && renderer.getPixelRatio() > 0.52) renderer.setPixelRatio(Math.max(0.52, renderer.getPixelRatio() - 0.08));
    fpsFrames = 0; fpsLast = now;
  }
  ceilingFans.forEach((f) => f.rotation.y += 6.5 * dt);
  if (inLobby && playerChar) {
    playerChar.root.position.set(0, 0, 4);
    playerChar.root.rotation.y = Math.sin(now / 1400) * 0.5;
    camera.position.set(0.6, 1.75, 8.4);
    camera.lookAt(0, 0.7, 4);
  } else if (gameRunning) {
    elapsedSec += dt;
    if (frameCount % 4 === 0) $("hud-timer").textContent = formatTime(elapsedSec);
    let mf = 0, mr = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) mf += 1;
    if (keys["KeyS"] || keys["ArrowDown"]) mf -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) mr += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) mr -= 1;
    if (Math.hypot(joyVector.x, joyVector.y) > 0.08) { mf = -joyVector.y; mr = joyVector.x; }
    const speed = playerState.isCrouching ? 3.5 : (speedBoostTimer > 0 ? 8.6 : 6.5);
    const sinY = Math.sin(playerState.camYaw), cosY = Math.cos(playerState.camYaw);
    playerState.vx = (-sinY * mf + cosY * mr) * speed;
    playerState.vz = (-cosY * mf - sinY * mr) * speed;
    const next = resolveHorizontalCollisions(playerState.x + playerState.vx * dt, playerState.z + playerState.vz * dt, playerState.y);
    playerState.x = next.x; playerState.z = next.z;
    const floorY = getFloorHeightAt(playerState.x, playerState.z, playerState.y);
    playerState.vy -= 18.5 * dt; playerState.y += playerState.vy * dt;
    if (playerState.y <= floorY) { playerState.y = floorY; playerState.vy = 0; playerState.isGrounded = true; }
    playerChar.root.position.set(playerState.x, playerState.y, playerState.z);
    if (Math.hypot(mf, mr) > 0.08) playerState.yaw = Math.atan2(playerState.vx, playerState.vz);
    playerChar.root.rotation.y = playerState.yaw;
    if (Math.hypot(playerState.x - CHAPTERS[currentChapterIdx].target.x, playerState.z - CHAPTERS[currentChapterIdx].target.z) < 2.2) triggerInteraction();
    if (playerState.firstPerson) {
      camera.position.set(playerState.x, playerState.y + (playerState.isCrouching ? 1.15 : 1.62), playerState.z);
      camera.lookAt(playerState.x - Math.sin(playerState.camYaw) * 10, camera.position.y - Math.tan(playerState.camPitch) * 6, playerState.z - Math.cos(playerState.camYaw) * 10);
    } else {
      const dist = playerState.isCrouching ? 4.8 : 5.4;
      const safe = resolveCameraCollision(playerState.x, playerState.y + 1.35, playerState.z, playerState.x + Math.sin(playerState.camYaw) * dist, playerState.y + 2.35 + playerState.camPitch * 3.8, playerState.z + Math.cos(playerState.camYaw) * dist, playerState.y);
      camVec.set(safe.x, safe.y, safe.z);
      camera.position.lerp(camVec, 0.22);
      camera.lookAt(playerState.x, playerState.y + 1.35, playerState.z);
    }
    if (missionBeacon) missionBeacon.rotation.y += 1.8 * dt;
  }
  renderer.render(scene, camera);
}

// Launch -> Loading (Cache Check/Download) -> Lobby
async function bootAfterLaunch() {
  $("launch-screen").classList.add("hidden");
  document.body.classList.add("launched");
  $("preloader-screen").classList.remove("hidden");
  let tipIdx = 0;
  tipTimer = setInterval(() => { tipIdx = (tipIdx + 1) % LOADING_TIPS.length; $("loader-tip").textContent = LOADING_TIPS[tipIdx]; }, 3200);
  await CacheManager.registerServiceWorker();
  const status = await CacheManager.checkResourcesStatus();
  if (!status.hasAll) {
    $("loader-status").textContent = "Downloading Resources...";
    await CacheManager.downloadResources((pct, label, size) => {
      $("loader-fill").style.width = pct + "%";
      $("loader-pct").textContent = pct + "%";
      $("loader-status").textContent = label;
      $("loader-size").textContent = size;
    });
  }
  $("loader-status").textContent = "Building Varenga-Style Campus...";
  $("loader-fill").style.width = "60%"; $("loader-pct").textContent = "60%";
  buildCampusWorld(scene);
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
  renderer.compile(scene, camera);
  clearInterval(tipTimer);
  $("loader-fill").style.width = "100%"; $("loader-pct").textContent = "100%";
  fetchLeaderboardInit();
  setupAuthListener(() => openLobby());
  setTimeout(() => { openLobby(); requestAnimationFrame(animate); }, 350);
}

$("btn-launch-game").addEventListener("click", () => {
  sfx.init();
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
