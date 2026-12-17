/**
 * CIRCUIT BREAK: GPTC PUNALUR - Main Engine, Loop, Controls & Lobby Flow
 * KLM Esports | Version 2.2.0 (GLSL Sky Shader, Sun, Sunlight & Organic Character Joint Animation)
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
        void main(){vec3 d=normalize(vDir);float h=clamp(d.y*.5+.5,0.,1.);float horizon=pow(1.-abs(d.y),5.);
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
  renderer.shadowMap.needsUpdate = true;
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
    roomLights.forEach((set) => {
      set.lights.forEach((l) => { l.visible = allowRoomLights && set.on; });
    });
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
  sunLight.shadow.bias = -0.00012;
  sunLight.shadow.normalBias = high ? 0.012 : 0.02;
  sunLight.shadow.camera.left = -52; sunLight.shadow.camera.right = 52;
  sunLight.shadow.camera.top = 52; sunLight.shadow.camera.bottom = -52;
  sunLight.shadow.camera.near = 2; sunLight.shadow.camera.far = 125;
  sunLight.shadow.radius = high ? 4 : 2;
  if (shOn && sunLight.shadow.mapSize.width !== shadowMapSize) {
    sunLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
  }
  renderer.shadowMap.needsUpdate = true;

  if (typeof detail !== "undefined") detail.forEach((m) => { m.visible = high; });
  canvas.style.filter = q === "hdr" ? "saturate(1.12) contrast(1.05)" : "none";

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
  if (subtitlesDismissed) {
    $("subtitle-reopen").classList.add("visible");
    return;
  }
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
  if (sky) sky.material.uniforms.uRain.value = isRaining ? 1 : 0;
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
  speedBoostTimer = 0; cctvDisabledTimer = 0; recordedGhostPath = []; ghostSampleAccum = 0;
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
  animatedDoors.forEach((d) => { d.open = false; d.target = 0; d.hinge.rotation.y = 0; });
  facultyNPCs.forEach((f) => { f.speed = f.baseSpeed * (1 + (season - 1) * 0.08); f.distractedTimer = 0; });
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

function nearestInteractable() {
  let best = null, dist = 2.85;
  for (let i = 0; i < interactables.length; i++) {
    const item = interactables[i];
    const d = Math.hypot(playerState.x - item.x, playerState.z - item.z);
    if (d < dist && Math.abs(playerState.y - (item.y || 0)) < 2.2) {
      best = item; dist = d;
    }
  }
  return best;
}

function triggerInteraction() {
  const item = nearestInteractable();
  if (item) {
    item.action();
    showDialogue("INTERACT", item.label, 1600);
    return;
  }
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

// Radar
const radarCanvas = $("radar-canvas");
const radarCtx = radarCanvas.getContext("2d");
function drawRadar() {
  radarCtx.clearRect(0, 0, 58, 58);
  const cx = 29, cy = 29, scale = 0.56;
  radarCtx.fillStyle = "#ffd27a";
  radarCtx.beginPath(); radarCtx.arc(cx, cy, 3.2, 0, Math.PI * 2); radarCtx.fill();
  const ch = CHAPTERS[currentChapterIdx];
  const rawOx = (ch.target.x - playerState.x) * scale, rawOz = (ch.target.z - playerState.z) * scale;
  const distObj = Math.hypot(rawOx, rawOz), clamp = distObj > 24 ? 24 / distObj : 1;
  radarCtx.fillStyle = "#2ec4b6";
  radarCtx.beginPath(); radarCtx.arc(cx + rawOx * clamp, cy + rawOz * clamp, 3.2, 0, Math.PI * 2); radarCtx.fill();
  radarCtx.fillStyle = "#e63946";
  for (let i = 0; i < facultyNPCs.length; i++) {
    const f = facultyNPCs[i];
    const fx = (f.root.position.x - playerState.x) * scale, fz = (f.root.position.z - playerState.z) * scale;
    if (Math.hypot(fx, fz) < 26) { radarCtx.beginPath(); radarCtx.arc(cx + fx, cy + fz, 2.3, 0, Math.PI * 2); radarCtx.fill(); }
  }
}

// Gadgets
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

// Subtitle & Voice Controls
$("btn-read-obj").onclick = () => {
  const ch = CHAPTERS[currentChapterIdx];
  if (ch && ch.objective) speakMalayalam(ch.objective, true);
};
$("btn-replay-voice").onclick = () => {
  const txt = $("dialogue-text").textContent;
  if (txt) speakMalayalam(txt, true);
};
$("btn-close-subtitle").onclick = () => {
  subtitlesDismissed = true;
  clearTimeout(dialogueTimeout);
  $("dialogue-box").classList.add("hidden");
  $("subtitle-reopen").classList.add("visible");
};
$("subtitle-reopen").onclick = () => {
  subtitlesDismissed = false;
  $("subtitle-reopen").classList.remove("visible");
  $("dialogue-box").classList.remove("hidden");
};

// Controls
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
const resetCamTouch = () => { camTouchId = null; };
$("camera-touch-zone").addEventListener("touchend", resetCamTouch);
$("camera-touch-zone").addEventListener("touchcancel", resetCamTouch);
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

  // Doors & Windows Animation
  for (let i = 0; i < animatedDoors.length; i++) {
    const d = animatedDoors[i];
    d.hinge.rotation.y += (d.target - d.hinge.rotation.y) * Math.min(1, dt * 5.5);
    if (d.open && Math.abs(d.hinge.rotation.y) > 0.65) {
      d.collider.minX = d.x - d.width / 2 - 0.04; d.collider.maxX = d.x - d.width / 2 + 0.08;
      d.collider.minZ = d.z - 0.10; d.collider.maxZ = d.z + 0.10;
    }
  }
  for (let i = 0; i < windowObjects.length; i++) {
    windowObjects[i].leaves.forEach(({ g, side }) => {
      g.rotation.y += ((windowObjects[i].open ? side * 0.78 : 0) - g.rotation.y) * Math.min(1, dt * 4);
    });
  }

  // Rafeek Sirajudeen Idle Teaching Animation
  if (rafeekSirNPC && rafeekSirNPC.teaching) {
    const t = now * 0.001;
    rafeekSirNPC.rightArm.rotation.x = -0.45 + Math.sin(t * 1.8) * 0.28;
    rafeekSirNPC.head.rotation.x = Math.sin(t * 0.8) * 0.035;
  }

  // Friends Subtle Idle Motion
  squadNPCs.forEach((s, i) => {
    const t = now * 0.001 + i;
    s.upperBody.position.y = 0.90 + Math.sin(t * 1.6) * 0.015;
    s.head.rotation.y = Math.sin(t * 0.7) * 0.12;
  });

  if (inLobby && playerChar) {
    playerChar.root.position.set(0, 0, 4);
    playerChar.root.rotation.y = Math.sin(now / 1400) * 0.5;
    playerChar.upperBody.position.y = 0.90 + Math.sin(now * 0.0022) * 0.010;
    playerChar.head.rotation.y = Math.sin(now * 0.0013) * 0.08;
    playerChar.leftArm.rotation.x = Math.sin(now * 0.0018) * 0.04;
    playerChar.rightArm.rotation.x = -Math.sin(now * 0.0018) * 0.04;
    if (playerChar.leftArm.elbow) playerChar.leftArm.elbow.rotation.x = -0.14;
    if (playerChar.rightArm.elbow) playerChar.rightArm.elbow.rotation.x = -0.14;
    camera.position.set(0.6, 1.75, 8.4);
    camera.lookAt(0, 0.7, 4);
  } else if (gameRunning) {
    elapsedSec += dt;
    if (frameCount % 4 === 0) $("hud-timer").textContent = formatTime(elapsedSec);
    if (speedBoostTimer > 0) { speedBoostTimer -= dt; if (speedBoostTimer <= 0) $("chip-chaya").classList.remove("active"); }
    if (cctvDisabledTimer > 0) { cctvDisabledTimer -= dt; if (cctvDisabledTimer <= 0) { $("chip-cctv").textContent = "CCTV സജീവം"; $("chip-cctv").classList.remove("active"); } }

    // Ghost Path Recording (Season 1)
    ghostSampleAccum += dt;
    if (season === 1 && ghostSampleAccum >= 0.35) {
      ghostSampleAccum = 0;
      if (recordedGhostPath.length < 180) {
        recordedGhostPath.push([
          Number(playerState.x.toFixed(2)),
          Number(playerState.y.toFixed(2)),
          Number(playerState.z.toFixed(2)),
          Number(playerState.yaw.toFixed(2))
        ]);
      }
    }

    // Top 1 Ghost Replay Playback
    if (ghostChar && season === 1 && Array.isArray(topGhostFrames) && topGhostFrames.length > 0) {
      const fIdx = Math.min(topGhostFrames.length - 1, Math.floor(elapsedSec / 0.35));
      const frame = topGhostFrames[fIdx];
      if (frame && frame.length >= 3) {
        ghostChar.root.visible = true;
        ghostChar.root.position.set(frame[0], frame[1], frame[2]);
        if (frame.length >= 4) ghostChar.root.rotation.y = frame[3];
      }
    }

    let mf = 0, mr = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) mf += 1;
    if (keys["KeyS"] || keys["ArrowDown"]) mf -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) mr += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) mr -= 1;
    if (Math.hypot(joyVector.x, joyVector.y) > 0.08) { mf = -joyVector.y; mr = joyVector.x; }

    const inputMag = Math.min(1, Math.hypot(mf, mr));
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
    if (inputMag > 0.08) playerState.yaw = Math.atan2(playerState.vx, playerState.vz);
    playerChar.root.rotation.y = playerState.yaw;

    // Player Locomotion & Natural Joint Animation
    const speedRatio = Math.min(1.2, Math.hypot(playerState.vx, playerState.vz) / 6.5);
    const inAir = !playerState.isGrounded;
    const idleBreath = inputMag <= 0.08 ? Math.sin(now * 0.0024) * 0.010 : 0;
    const targetHipY = playerState.isCrouching ? 0.62 : (inAir ? 0.94 : 0.88 - Math.abs(Math.sin(now * 0.026)) * 0.035 * speedRatio + idleBreath);
    playerChar.upperBody.position.y += (targetHipY + 0.04 - playerChar.upperBody.position.y) * 0.25;
    playerChar.upperBody.rotation.x += ((playerState.isCrouching ? 1.15 : 0.18 * speedRatio) - playerChar.upperBody.rotation.x) * 0.25;
    const strideFreq = speedBoostTimer > 0 ? 0.018 : 0.0145;
    const swing = (!inAir && inputMag > 0.08) ? Math.sin(now * strideFreq) * (playerState.isCrouching ? 0.44 : 0.72) * speedRatio : 0;
    const thighBase = playerState.isCrouching ? -0.7 : 0;
    const kneeBase = playerState.isCrouching ? 1.25 : 0;
    playerChar.leftLeg.position.y = targetHipY; playerChar.rightLeg.position.y = targetHipY;
    playerChar.leftLeg.rotation.x = thighBase + swing; playerChar.rightLeg.rotation.x = thighBase - swing;
    if (playerChar.leftLeg.knee) playerChar.leftLeg.knee.rotation.x = kneeBase + Math.max(0, -swing * 0.75);
    if (playerChar.rightLeg.knee) playerChar.rightLeg.knee.rotation.x = kneeBase + Math.max(0, swing * 0.75);
    playerChar.leftArm.rotation.x = (playerState.isCrouching ? -0.7 : -0.2 * speedRatio) - swing * 0.82;
    playerChar.rightArm.rotation.x = (playerState.isCrouching ? -0.7 : -0.2 * speedRatio) + swing * 0.82;
    if (playerChar.leftArm.elbow) playerChar.leftArm.elbow.rotation.x = -0.16 - Math.max(0, -swing * 0.45) - (playerState.isCrouching ? 0.32 : 0);
    if (playerChar.rightArm.elbow) playerChar.rightArm.elbow.rotation.x = -0.16 - Math.max(0, swing * 0.45) - (playerState.isCrouching ? 0.32 : 0);

    // Faculty Patrol & Stealth Detection
    let maxAlert = 0;
    for (let i = 0; i < facultyNPCs.length; i++) {
      const f = facultyNPCs[i];
      if (f.distractedTimer > 0) { f.distractedTimer -= dt; f.root.rotation.y += 2.5 * dt; continue; }
      const tx = f.targetEnd ? f.x2 : f.x1, tz = f.targetEnd ? f.z2 : f.z1;
      const dx = tx - f.root.position.x, dz = tz - f.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.4) f.targetEnd = !f.targetEnd;
      else {
        f.root.position.x += (dx / dist) * f.speed * dt;
        f.root.position.z += (dz / dist) * f.speed * dt;
        f.root.rotation.y = Math.atan2(dx, dz);
        const fSwing = Math.sin(now * 0.01) * 0.45;
        f.leftLeg.rotation.x = fSwing; f.rightLeg.rotation.x = -fSwing;
        f.leftArm.rotation.x = -fSwing * 0.6; f.rightArm.rotation.x = fSwing * 0.6;
      }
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
    if (frameCount % 4 === 0) drawRadar();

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
  }
  renderer.render(scene, camera);
}

// Launch -> Loading -> Lobby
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
  fetchLeaderboardInit((frames) => {
    if (frames && frames.length > 0 && $("chip-ghost")) {
      $("chip-ghost").classList.add("active");
    }
  });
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
