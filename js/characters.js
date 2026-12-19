/**
 * CIRCUIT BREAK: GPTC PUNALUR - Anatomical NPCs & FBX/Human Player Controller
 * KLM Esports | Version 2.3.39 (Only move NPC to beacon when objective asks to meet them)
 */

let playerChar = null;
let ghostChar = null;
let rafeekSirNPC = null;
let missionBeacon = null;
const squadNPCs = [];
const facultyNPCs = [];
const cast = {};

const FBX_ASSETS = {
  models: { student: null },
  anims: {
    idle: null,
    walk: null,
    run: null,
    jump: null,
    crouchIdle: null,
    crouchWalk: null
  },
  loaded: false
};

const allMixers = [];
const fallbackTargets = [];
const animatedHumanNPCs = [];

function createNameSprite(text, bgColor = "rgba(23,18,12,0.9)", textColor = "#ffd27a") {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(10, 10, 300, 44, 10);
  else ctx.rect(10, 10, 300, 44);
  ctx.fill();
  ctx.strokeStyle = textColor;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, 160, 40);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(2.4, 0.46, 1);
  sprite.position.y = 2.38;
  return sprite;
}

const TEX_CACHE = new Map();
let GEO_CACHE = null;

const NPC_PROFILES = {
  "Abin": {
    role: "student", skinTone: 0xbd825a, hairStyle: "sideSweptThick", hairColor: 0x12100f,
    mustache: "medium", beardStyle: "stubble", shirtColor: 0x5a5042, shirtPattern: "corduroy",
    collarStyle: "buttoned", sleeveLength: "long", pantColor: 0x22262d, pantPattern: "darkTrouser",
    shoeColor: 0x202226, heightScale: 1.0, buildScale: 1.0, hasBackpack: true, hasIdCard: true
  },
  "Bibin Raj": {
    role: "student", skinTone: 0x8a5638, hairStyle: "curlyAfro", hairColor: 0x111010,
    mustache: "thin", beardStyle: "none", shirtColor: 0x9bc0d9, shirtPattern: "linenBlue",
    collarStyle: "open", sleeveLength: "long", pantColor: 0xe8e2d2, pantPattern: "creamMundu",
    shoeColor: 0x3a2c22, heightScale: 1.0, buildScale: 0.90, hasBackpack: true, hasIdCard: true
  },
  "Muhammed Ishaque": {
    role: "student", skinTone: 0x8f593c, hairStyle: "taperFade", hairColor: 0x131110,
    mustache: "thin", beardStyle: "none", shirtColor: 0xdccbb0, shirtPattern: "creamUniform",
    collarStyle: "buttoned", sleeveLength: "short", pantColor: 0x1c2026, pantPattern: "darkTrouser",
    shoeColor: 0x16181c, heightScale: 0.99, buildScale: 0.95, hasBackpack: true, hasIdCard: true
  },
  "Akshay": {
    role: "student", skinTone: 0x88543a, hairStyle: "shortCurly", hairColor: 0x121010,
    mustache: "medium", beardStyle: "jawTrim", hasScar: true, shirtColor: 0xd6d4ce, shirtPattern: "greyPattern",
    collarStyle: "open", sleeveLength: "short", pantColor: 0x1e2128, pantPattern: "darkTrouser",
    shoeColor: 0x1b1d22, heightScale: 0.98, buildScale: 1.15, hasBackpack: true, hasIdCard: true
  },
  "Shreyas": {
    role: "npcStudent", skinTone: 0x9b6344, hairStyle: "shortWavy", hairColor: 0x131110,
    shirtColor: 0xa7c7d9, shirtPattern: "blueStripe", collarStyle: "open", sleeveLength: "short",
    pantColor: 0x1c222a, pantPattern: "darkTrouser", shoeColor: 0x22262e, heightScale: 1.01, buildScale: 1.10,
    hasBackpack: true, hasIdCard: true
  },
  "Aliyar": {
    role: "npcStudent", skinTone: 0xa9714d, hairStyle: "sideSweptNeat", hairColor: 0x121010,
    mustache: "thick", beardStyle: "stubble", shirtColor: 0xe8dfc8, shirtPattern: "creamUniform",
    collarStyle: "buttoned", sleeveLength: "short", pantColor: 0x191d24, pantPattern: "darkTrouser",
    shoeColor: 0x181a1f, heightScale: 1.03, buildScale: 0.89, hasBackpack: true, hasIdCard: true, hasWatch: true
  },
  "Ajayan": {
    role: "npcStudent", skinTone: 0xb67b54, hairStyle: "curtains", hairColor: 0x141210,
    mustache: "medium", beardStyle: "goatee", shirtColor: 0xb54b30, shirtPattern: "grungePlaid",
    collarStyle: "open", sleeveLength: "threeQuarter", pantColor: 0x6c8fb2, pantPattern: "blueJeans",
    shoeColor: 0xd8d5cc, heightScale: 1.02, buildScale: 0.94, hasBackpack: true, hasIdCard: true, hasWatch: true
  },
  "Haris (K Mon)": {
    role: "npcStudent", skinTone: 0xcfa07a, hairStyle: "shortWavy", hairColor: 0x111010,
    mustache: "medium", beardStyle: "goatee", shirtColor: 0x184b48, shirtPattern: "tealStripe",
    collarStyle: "open", sleeveLength: "short", pantColor: 0x1a1e24, pantPattern: "darkTrouser",
    shoeColor: 0x1c1f24, heightScale: 1.0, buildScale: 1.0, hasBackpack: true, hasIdCard: true, hasChain: true
  },
  "Sabu": {
    role: "npcStudent", skinTone: 0xb87c56, hairStyle: "wavyMessy", hairColor: 0x141210,
    mustache: "thin", hasBraces: true, shirtColor: 0x36312e, shirtPattern: "darkCheckered",
    collarStyle: "open", sleeveLength: "threeQuarter", pantColor: 0x1f2126, pantPattern: "fadedBlack",
    shoeColor: 0x1c1e22, heightScale: 1.02, buildScale: 0.94, hasBackpack: true, hasIdCard: true
  },
  "Keshu": {
    role: "npcStudent", skinTone: 0xb87c56, hairStyle: "wavyMessy", hairColor: 0x141210,
    mustache: "thin", hasBraces: true, shirtColor: 0x36312e, shirtPattern: "darkCheckered",
    collarStyle: "open", sleeveLength: "threeQuarter", pantColor: 0x1f2126, pantPattern: "fadedBlack",
    shoeColor: 0x1c1e22, heightScale: 1.02, buildScale: 0.94, hasBackpack: true, hasIdCard: true
  },
  "Rafeek Sirajudeen": {
    role: "sir", skinTone: 0xc48a63, hairStyle: "sideSweptNeat", hairColor: 0x262321,
    mustache: "medium", beardStyle: "stubble", hasGlasses: true, shirtColor: 0xdbe5f0, shirtPattern: "formalShirt",
    collarStyle: "buttoned", sleeveLength: "long", pantColor: 0x171c24, pantPattern: "darkTrouser",
    shoeColor: 0x141518, blazerColor: 0x1d2d44, tieColor: 0xd96b27, heightScale: 1.04, buildScale: 1.08,
    hasIdCard: true, hasWatch: true
  },
  "Jayan P Vijayam": {
    role: "sir", skinTone: 0xba805a, hairStyle: "taperFade", hairColor: 0x353230,
    mustache: "thick", hasGlasses: true, shirtColor: 0xe6dfd3, shirtPattern: "formalShirt",
    collarStyle: "buttoned", sleeveLength: "long", pantColor: 0x1b1d22, pantPattern: "darkTrouser",
    shoeColor: 0x16171a, blazerColor: 0x362825, tieColor: 0xc9962b, heightScale: 1.02, buildScale: 1.12,
    hasIdCard: true
  },
  "Lijo": {
    role: "sir", skinTone: 0xc28860, hairStyle: "sideSweptNeat", hairColor: 0x191614,
    mustache: "thin", beardStyle: "stubble", shirtColor: 0xcfdde8, shirtPattern: "formalShirt",
    collarStyle: "buttoned", sleeveLength: "long", pantColor: 0x181c22, pantPattern: "darkTrouser",
    shoeColor: 0x15171b, blazerColor: 0x192838, tieColor: 0x2ec4b6, heightScale: 1.03, buildScale: 1.05,
    hasIdCard: true
  },
  "Viswajith S": {
    role: "sir", skinTone: 0xbe845d, hairStyle: "shortWavy", hairColor: 0x1d1a18,
    mustache: "medium", hasGlasses: true, shirtColor: 0xe2e6ea, shirtPattern: "formalShirt",
    collarStyle: "buttoned", sleeveLength: "long", pantColor: 0x1a1e24, pantPattern: "darkTrouser",
    shoeColor: 0x17191d, blazerColor: 0x23303d, tieColor: 0xd64550, heightScale: 1.04, buildScale: 1.07,
    hasIdCard: true
  },
  "Bini B Tr": {
    role: "teacher", skinTone: 0xc9926b, hairStyle: "teacherBun", hairColor: 0x1a1417,
    shirtColor: 0x8e44ad, shirtPattern: "sareeDrape", sareePalluColor: 0xf4d58d, sareeBorderColor: 0xd4af37,
    pantColor: 0x6c3483, pantPattern: "sareeSkirt", shoeColor: 0x2b1d26, heightScale: 0.97, buildScale: 0.92,
    hasIdCard: true
  },
  "Namya": {
    role: "teacher", skinTone: 0xc8916a, hairStyle: "teacherBun", hairColor: 0x161214,
    shirtColor: 0x1f6f78, shirtPattern: "sareeDrape", sareePalluColor: 0xf7e1d7, sareeBorderColor: 0xd4af37,
    pantColor: 0x164a52, pantPattern: "sareeSkirt", shoeColor: 0x231b20, heightScale: 0.96, buildScale: 0.89,
    hasIdCard: true
  }
};

function stripBonePrefix(name) {
  return String(name || "")
    .replace(/^.*mixamorig\d*[:_]/i, "")
    .replace(/^.*[:|]/, "")
    .toLowerCase();
}

function collectBoneMap(obj) {
  const map = new Map();
  if (!obj) return map;
  obj.traverse((d) => {
    if (d.isBone && d.name) {
      map.set(d.name.toLowerCase(), d.name);
      const bare = stripBonePrefix(d.name);
      if (bare && !map.has(bare)) map.set(bare, d.name);
    }
  });
  return map;
}

function normalizeMixamoClip(clip, targetBoneMap = null) {
  if (!clip || !Array.isArray(clip.tracks)) return null;
  const tracks = clip.tracks
    .filter((tr) => !/\.position$/i.test(tr.name))
    .map((tr) => {
      const fixed = tr.clone();
      const dotIdx = fixed.name.indexOf(".");
      const bonePart = dotIdx >= 0 ? fixed.name.slice(0, dotIdx) : fixed.name;
      const propPart = dotIdx >= 0 ? fixed.name.slice(dotIdx) : "";
      const bare = stripBonePrefix(bonePart);
      if (targetBoneMap) {
        const mapped = targetBoneMap.get(bonePart.toLowerCase()) || targetBoneMap.get(bare);
        if (mapped) {
          fixed.name = mapped + propPart;
          return fixed;
        }
      }
      fixed.name = bonePart.replace(/mixamorig\d*:/gi, "mixamorig:") + propPart;
      return fixed;
    });
  if (tracks.length === 0) return null;
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}

function loadFBXFile(loader, url) {
  return new Promise((resolve) => {
    const safeUrl = encodeURI(url);
    const bustUrl = safeUrl + (safeUrl.includes("?") ? "&" : "?") + "v=2313";
    loader.load(
      bustUrl,
      (obj) => {
        obj.traverse((ch) => { if (ch.isMesh) ch.frustumCulled = false; });
        resolve(obj);
      },
      undefined,
      () => resolve(null)
    );
  });
}

function safeCloneFBX(src) {
  if (!src) return null;
  let cloned = null;
  if (THREE.SkeletonUtils && typeof THREE.SkeletonUtils.clone === "function") {
    cloned = THREE.SkeletonUtils.clone(src);
  } else {
    cloned = src.clone(true);
    const bones = {};
    cloned.traverse((d) => { if (d.isBone) bones[d.name] = d; });
    cloned.traverse((d) => {
      if (d.isSkinnedMesh && d.skeleton) {
        const newBones = d.skeleton.bones.map((b) => bones[b.name] || b);
        d.bind(new THREE.Skeleton(newBones, d.skeleton.boneInverses));
      }
    });
  }
  cloned.traverse((d) => {
    d.frustumCulled = false;
    if (d.isMesh) d.visible = true;
  });
  return cloned;
}

function hexToRgb(hex) {
  return { r: (hex >> 16) & 255, g: (hex >> 8) & 255, b: hex & 255 };
}

function rgbStr(r, g, b, a = 1) {
  return `rgba(${Math.max(0, Math.min(255, r | 0))},${Math.max(0, Math.min(255, g | 0))},${Math.max(0, Math.min(255, b | 0))},${a})`;
}

function getSharedBumpMap(kind) {
  const key = "bump_" + kind;
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(128, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const idx = (y * 128 + x) * 4;
      let v = 128;
      if (kind === "fabric") v = 116 + (((x + y) & 1) ? 14 : -10) + ((Math.sin(x * 0.9) * Math.cos(y * 0.9)) * 10);
      else if (kind === "corduroy") v = 112 + Math.sin(x * 1.1) * 32 + ((y & 1) ? 6 : -6);
      else {
        const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        v = 122 + ((n - Math.floor(n)) - 0.5) * 26;
      }
      img.data[idx] = img.data[idx + 1] = img.data[idx + 2] = v;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  TEX_CACHE.set(key, tex);
  return tex;
}

function getSkinTexture(skinHex, hasStubble, hasScar) {
  const key = `skin_${skinHex}_${hasStubble ? 1 : 0}_${hasScar ? 1 : 0}`;
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const ctx = c.getContext("2d");
  const { r, g, b } = hexToRgb(skinHex);
  ctx.fillStyle = rgbStr(r, g, b);
  ctx.fillRect(0, 0, 128, 128);
  if (hasStubble) {
    ctx.fillStyle = "rgba(18,14,12,0.20)";
    for (let i = 0; i < 200; i++) {
      ctx.fillRect(28 + ((Math.sin(i * 43.1) * 0.5 + 0.5) * 72), 74 + ((Math.cos(i * 17.9) * 0.5 + 0.5) * 44), 1.4, 1.6);
    }
  }
  if (hasScar) {
    ctx.strokeStyle = rgbStr(r - 26, g - 24, b - 20, 0.65);
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(30, 74); ctx.quadraticCurveTo(42, 78, 52, 82); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  TEX_CACHE.set(key, tex);
  return tex;
}

function getShirtTexture(pattern, baseHex, collarStyle, extra = {}) {
  const key = `shirt_${pattern}_${baseHex}_${collarStyle}_${extra.pallu || 0}_${extra.border || 0}`;
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  const { r, g, b } = hexToRgb(baseHex);
  ctx.fillStyle = rgbStr(r, g, b);
  ctx.fillRect(0, 0, 256, 256);

  if (pattern === "darkCheckered") {
    ctx.strokeStyle = "rgba(218,210,200,0.34)"; ctx.lineWidth = 1.4;
    for (let i = 0; i < 256; i += 16) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke(); }
  } else if (pattern === "corduroy") {
    for (let x = 0; x < 256; x += 4) { ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(x, 0, 1.5, 256); }
  } else if (pattern === "sareeDrape") {
    const pallu = hexToRgb(extra.pallu || 0xf4d58d);
    const border = hexToRgb(extra.border || 0xd4af37);
    ctx.fillStyle = rgbStr(pallu.r, pallu.g, pallu.b, 0.92);
    ctx.beginPath(); ctx.moveTo(128, 24); ctx.lineTo(256, 92); ctx.lineTo(256, 256); ctx.lineTo(82, 256); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgbStr(border.r, border.g, border.b, 0.95); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(128, 24); ctx.lineTo(256, 92); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  TEX_CACHE.set(key, tex);
  return tex;
}

function getPantTexture(pattern, baseHex) {
  const key = `pant_${pattern}_${baseHex}`;
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const ctx = c.getContext("2d");
  const { r, g, b } = hexToRgb(baseHex);
  ctx.fillStyle = rgbStr(r, g, b);
  ctx.fillRect(0, 0, 128, 128);
  if (pattern === "sareeSkirt") {
    ctx.fillStyle = "rgba(212,175,55,0.92)";
    ctx.fillRect(0, 108, 128, 12);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  TEX_CACHE.set(key, tex);
  return tex;
}

function createLoftedGeometry(rings, radialSegs = 18, shapeFn = null) {
  const numRings = rings.length;
  const cols = radialSegs + 1;
  const positions = new Float32Array(numRings * cols * 3);
  const uvs = new Float32Array(numRings * cols * 2);
  const indices = [];

  for (let j = 0; j < numRings; j++) {
    const ring = rings[j];
    const v = 1 - j / (numRings - 1);
    for (let i = 0; i <= radialSegs; i++) {
      const u = i / radialSegs;
      const phi = (u - 0.5) * Math.PI * 2;
      let x = (ring.cx || 0) + Math.sin(phi) * ring.rx;
      let y = ring.y;
      let z = (ring.cz || 0) + Math.cos(phi) * ring.rz;
      if (shapeFn) {
        const res = shapeFn(x, y, z, phi, u, v, j);
        x = res[0]; y = res[1]; z = res[2];
      }
      const idx = (j * cols + i);
      positions[idx * 3] = x; positions[idx * 3 + 1] = y; positions[idx * 3 + 2] = z;
      uvs[idx * 2] = u; uvs[idx * 2 + 1] = v;
    }
  }
  for (let j = 0; j < numRings - 1; j++) {
    for (let i = 0; i < radialSegs; i++) {
      const a = j * cols + i, b = j * cols + (i + 1), c = (j + 1) * cols + i, d = (j + 1) * cols + (i + 1);
      indices.push(a, b, d, a, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildOrganicGeometries() {
  if (GEO_CACHE) return GEO_CACHE;

  const torso = createLoftedGeometry([
    { y: 0.00, rx: 0.175, rz: 0.118 }, { y: 0.18, rx: 0.185, rz: 0.125 },
    { y: 0.42, rx: 0.242, rz: 0.152 }, { y: 0.56, rx: 0.220, rz: 0.128 },
    { y: 0.63, rx: 0.082, rz: 0.078 }
  ], 16);

  const collar = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.068, 0.53, 0.112), new THREE.Vector3(-0.095, 0.61, 0.055),
    new THREE.Vector3(0.0, 0.652, -0.082), new THREE.Vector3(0.095, 0.61, 0.055),
    new THREE.Vector3(0.068, 0.53, 0.112)
  ]), 14, 0.022, 6, false);

  const neck = createLoftedGeometry([{ y: 0.60, rx: 0.076, rz: 0.076 }, { y: 0.79, rx: 0.063, rz: 0.068 }], 10);
  const pelvis = createLoftedGeometry([{ y: 0.76, rx: 0.192, rz: 0.128 }, { y: 0.93, rx: 0.178, rz: 0.120 }], 14);
  const sareeSkirt = createLoftedGeometry([
    { y: 0.06, rx: 0.275, rz: 0.205 }, { y: 0.44, rx: 0.215, rz: 0.152 }, { y: 0.86, rx: 0.188, rz: 0.128 }
  ], 16);
  const belt = createLoftedGeometry([{ y: 0.895, rx: 0.184, rz: 0.124 }, { y: 0.935, rx: 0.182, rz: 0.122 }], 14);

  const head = new THREE.SphereGeometry(0.158, 16, 14);
  head.scale(0.89, 1.15, 0.98);
  const nose = createLoftedGeometry([{ y: -0.03, rx: 0.018, rz: 0.018 }, { y: 0.02, rx: 0.01, rz: 0.011 }], 6);
  const ear = new THREE.SphereGeometry(0.032, 8, 8);
  const sclera = new THREE.SphereGeometry(0.019, 8, 6);
  const iris = new THREE.SphereGeometry(0.0105, 8, 6);
  const pupil = new THREE.SphereGeometry(0.0055, 6, 6);
  const eyelid = new THREE.TorusGeometry(0.019, 0.0038, 5, 10, Math.PI);
  const eyebrow = new THREE.BoxGeometry(0.048, 0.008, 0.012);
  const upperLip = new THREE.BoxGeometry(0.052, 0.009, 0.014);
  const lowerLip = new THREE.BoxGeometry(0.044, 0.009, 0.014);

  const mustacheThin = new THREE.BoxGeometry(0.068, 0.010, 0.016);
  const mustacheThick = new THREE.BoxGeometry(0.082, 0.018, 0.022);
  const goatee = new THREE.SphereGeometry(0.042, 8, 8);
  const jawBeard = new THREE.TorusGeometry(0.115, 0.024, 6, 12, Math.PI);

  const upperArm = createLoftedGeometry([{ y: -0.26, rx: 0.054, rz: 0.054 }, { y: 0.03, rx: 0.062, rz: 0.058 }], 10);
  const deltoidCap = new THREE.SphereGeometry(0.068, 10, 8);
  const forearm = createLoftedGeometry([{ y: -0.25, rx: 0.036, rz: 0.032 }, { y: 0.00, rx: 0.050, rz: 0.048 }], 10);
  const forearmSleeveLong = createLoftedGeometry([{ y: -0.225, rx: 0.046, rz: 0.044 }, { y: 0.01, rx: 0.054, rz: 0.052 }], 10);
  const forearmSleeveThreeQ = createLoftedGeometry([{ y: -0.135, rx: 0.056, rz: 0.054 }, { y: 0.01, rx: 0.054, rz: 0.052 }], 10);
  const elbowJoint = new THREE.SphereGeometry(0.048, 8, 6);
  const palm = new THREE.SphereGeometry(0.044, 8, 8);
  const fingersCluster = new THREE.SphereGeometry(0.036, 8, 6);
  const thumb = new THREE.SphereGeometry(0.016, 6, 6);

  const thigh = createLoftedGeometry([{ y: -0.40, rx: 0.072, rz: 0.074 }, { y: 0.00, rx: 0.104, rz: 0.108 }], 10);
  const kneeJoint = new THREE.SphereGeometry(0.070, 10, 8);
  const shin = createLoftedGeometry([{ y: -0.38, rx: 0.052, rz: 0.056 }, { y: 0.00, rx: 0.068, rz: 0.070 }], 10);

  const shoeUpper = new THREE.BoxGeometry(0.11, 0.085, 0.23);
  const shoeSole = new THREE.BoxGeometry(0.12, 0.024, 0.24);
  const packBody = new THREE.BoxGeometry(0.28, 0.38, 0.13);
  const strapL = new THREE.BoxGeometry(0.036, 0.36, 0.04);
  const strapR = new THREE.BoxGeometry(0.036, 0.36, 0.04);

  GEO_CACHE = {
    torso, collar, neck, pelvis, sareeSkirt, belt, head, nose, ear,
    sclera, iris, pupil, eyelid, eyebrow, upperLip, lowerLip,
    mustacheThin, mustacheThick, goatee, jawBeard,
    upperArm, deltoidCap, forearm, forearmSleeveLong, forearmSleeveThreeQ, elbowJoint, palm, fingersCluster, thumb,
    thigh, kneeJoint, shin, shoeUpper, shoeSole, packBody, strapL, strapR
  };
  return GEO_CACHE;
}

function buildHairStyles(matHair) {
  const styles = {};
  const keys = ["wavyMessy", "sideSweptThick", "curlyAfro", "taperFade", "shortCurly", "shortWavy", "sideSweptNeat", "curtains", "teacherBun"];
  keys.forEach((k) => {
    const grp = new THREE.Group();
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.166, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
    cap.position.set(0, 0.03, -0.012);
    grp.add(cap);
    if (k === "teacherBun") {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), matHair);
      bun.position.set(0, 0.09, -0.17);
      grp.add(bun);
    }
    styles[k] = grp;
  });
  return styles;
}

function createAnatomicalNPC(options = {}) {
  const profile = options.profile || { role: "student", skinTone: 0xc68a62, hairStyle: "wavyMessy", shirtColor: 0xe8dfc8, pantColor: 0x1e2229 };
  const isGhost = !!options.isGhost;
  const role = profile.role || "student";
  const isTeacher = role === "teacher";
  const isSir = role === "sir";
  const isFaculty = isTeacher || isSir;

  const G = buildOrganicGeometries();
  const root = new THREE.Group();

  const matOpts = isGhost ? { color: 0x2ec4b6, transparent: true, opacity: 0.35, depthWrite: false } : null;
  const matShirt = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, bumpMap: getSharedBumpMap("fabric"), bumpScale: 0.012 });
  const matPant = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
  const matSkin = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.56 });
  const matHair = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: profile.hairColor || 0x141210, roughness: 0.68 });
  const matShoe = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: profile.shoeColor || 0x1c1e22, roughness: 0.55 });
  const matSole = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: isFaculty ? 0x141518 : 0xe6e4dc, roughness: 0.72 });
  const matGear = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: 0x202328, roughness: 0.62 });
  const matPack = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.78 });
  const matLip = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: isTeacher ? 0x9b4d5a : 0x7b453b, roughness: 0.52 });

  const pelvis = new THREE.Mesh(G.pelvis, matPant);
  root.add(pelvis);

  const sareeDrapeMesh = new THREE.Mesh(G.sareeSkirt, matPant);
  sareeDrapeMesh.visible = isTeacher && !isGhost;
  root.add(sareeDrapeMesh);

  const belt = new THREE.Mesh(G.belt, matGear);
  belt.visible = !isTeacher;
  root.add(belt);

  const upperBody = new THREE.Group();
  upperBody.position.y = 0.90;
  root.add(upperBody);

  upperBody.add(new THREE.Mesh(G.torso, matShirt));
  const collar = new THREE.Mesh(G.collar, matShirt);
  collar.visible = !isTeacher;
  upperBody.add(collar);
  upperBody.add(new THREE.Mesh(G.neck, matSkin));

  const backpackGroup = new THREE.Group();
  const packMain = new THREE.Mesh(G.packBody, matPack);
  packMain.position.set(0, 0.34, -0.19);
  backpackGroup.add(packMain);
  backpackGroup.visible = !!profile.hasBackpack && !isFaculty && !isGhost;
  upperBody.add(backpackGroup);

  const idCardGroup = new THREE.Group();
  const idCard = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.118, 0.008), new THREE.MeshStandardMaterial({ color: 0xf4dc96 }));
  idCard.position.set(0.06, 0.31, 0.154);
  idCardGroup.add(idCard);
  upperBody.add(idCardGroup);

  const chainGroup = new THREE.Group();
  upperBody.add(chainGroup);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.83;
  headGroup.add(new THREE.Mesh(G.head, matSkin));
  const noseMesh = new THREE.Mesh(G.nose, matSkin);
  noseMesh.position.set(0, -0.008, 0.152);
  headGroup.add(noseMesh);

  const bracesGroup = new THREE.Group();
  headGroup.add(bracesGroup);

  const facialHair = {
    mustacheThin: new THREE.Mesh(G.mustacheThin, matHair),
    mustacheThick: new THREE.Mesh(G.mustacheThick, matHair),
    goatee: new THREE.Mesh(G.goatee, matHair),
    jawTrim: new THREE.Mesh(G.jawBeard, matHair)
  };
  facialHair.mustacheThin.position.set(0, -0.056, 0.143);
  facialHair.mustacheThick.position.set(0, -0.055, 0.143);
  facialHair.goatee.position.set(0, -0.118, 0.105);
  facialHair.jawTrim.rotation.x = Math.PI;
  facialHair.jawTrim.position.set(0, -0.032, 0.012);
  Object.values(facialHair).forEach((m) => { m.visible = false; headGroup.add(m); });

  const glassesGroup = new THREE.Group();
  glassesGroup.visible = false;
  headGroup.add(glassesGroup);

  const hairStyles = buildHairStyles(matHair);
  Object.values(hairStyles).forEach((g) => { g.visible = false; headGroup.add(g); });
  upperBody.add(headGroup);

  let watchMesh = null;
  const sleeveRefs = { long: [], threeQuarter: [] };
  function buildArm(sideX, isLeft) {
    const armGroup = new THREE.Group();
    armGroup.position.set(sideX, 0.53, 0);
    armGroup.add(new THREE.Mesh(G.deltoidCap, matShirt), new THREE.Mesh(G.upperArm, matShirt));

    const elbowGroup = new THREE.Group();
    elbowGroup.position.y = -0.26;
    armGroup.add(elbowGroup);

    const sLong = new THREE.Mesh(G.forearmSleeveLong, matShirt);
    const sThreeQ = new THREE.Mesh(G.forearmSleeveThreeQ, matShirt);
    sLong.visible = false; sThreeQ.visible = false;
    sleeveRefs.long.push(sLong); sleeveRefs.threeQuarter.push(sThreeQ);

    const handGroup = new THREE.Group();
    handGroup.position.y = -0.26;
    handGroup.add(new THREE.Mesh(G.palm, matSkin));

    if (isLeft) {
      watchMesh = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.007, 5, 10), matGear);
      watchMesh.visible = false;
      elbowGroup.add(watchMesh);
    }
    elbowGroup.add(new THREE.Mesh(G.elbowJoint, matSkin), new THREE.Mesh(G.forearm, matSkin), sLong, sThreeQ, handGroup);
    upperBody.add(armGroup);
    armGroup.elbow = elbowGroup;
    return armGroup;
  }
  const leftArm = buildArm(-0.295, true);
  const rightArm = buildArm(0.295, false);

  function buildLeg(sideX) {
    const legGroup = new THREE.Group();
    legGroup.position.set(sideX, 0.86, 0);
    legGroup.add(new THREE.Mesh(G.thigh, matPant));

    const kneeGroup = new THREE.Group();
    kneeGroup.position.y = -0.40;
    legGroup.add(kneeGroup);

    const shoe = new THREE.Mesh(G.shoeUpper, matShoe);
    shoe.position.set(0, -0.422, 0.025);
    const sole = new THREE.Mesh(G.shoeSole, matSole);
    sole.position.set(0, -0.440, 0.025);

    kneeGroup.add(new THREE.Mesh(G.kneeJoint, matPant), new THREE.Mesh(G.shin, matPant), shoe, sole);
    root.add(legGroup);
    legGroup.knee = kneeGroup;
    return legGroup;
  }
  const leftLeg = buildLeg(-0.125);
  const rightLeg = buildLeg(0.125);

  const tagSprite = options.label
    ? createNameSprite(options.label, isFaculty ? "rgba(120,24,24,0.92)" : "rgba(23,18,12,0.9)", isFaculty ? "#ffffff" : "#ffd27a")
    : null;
  if (tagSprite) root.add(tagSprite);

  const ch = {
    root, pelvis, belt, upperBody, head: headGroup, tagSprite,
    leftArm, rightArm, leftLeg, rightLeg,
    isFaculty, role,
    activeState: "idle",
    _walkPhase: options.walkPhase || 0,
    _lastPos: new THREE.Vector3(),
    _hasLastPos: false,
    _moveBlend: 0,
    setAnimState(state) { this.activeState = state; },
    _parts: {
      matShirt, matPant, matSkin, matHair, matShoe, matLip,
      hairStyles, facialHair, bracesGroup, glassesGroup,
      backpackGroup, idCardGroup, chainGroup, watchMesh, sleeveRefs, sareeDrapeMesh
    }
  };

  if (!isGhost) paintCharacter(ch, profile);
  return ch;
}

function animateAnatomicalNPC(ch, nowSec, dt = 0.016) {
  if (!ch || !ch.root || !ch.root.visible) return;
  const pos = ch.root.position;
  let speedMoved = 0;
  if (ch._hasLastPos) {
    const dx = pos.x - ch._lastPos.x;
    const dz = pos.z - ch._lastPos.z;
    speedMoved = Math.hypot(dx, dz) / Math.max(dt, 0.001);
  }
  ch._lastPos.copy(pos);
  ch._hasLastPos = true;

  const st = ch.activeState || "idle";
  const stateMoving = st === "walk" || st === "run" || st === "crouchWalk";
  const targetBlend = (stateMoving || speedMoved > 0.12) ? 1 : 0;
  ch._moveBlend += (targetBlend - ch._moveBlend) * Math.min(1, dt * 10);

  const phase = ch._walkPhase || 0;
  const rate = st === "run" ? 12.5 : st === "crouchWalk" ? 5.8 : (ch.role === "teacher" ? 6.4 : 8.0);
  const legAmp = st === "run" ? 0.72 : st === "crouchWalk" ? 0.34 : (ch.role === "teacher" ? 0.22 : 0.56);
  const armAmp = st === "run" ? 0.88 : st === "crouchWalk" ? 0.38 : (ch.role === "teacher" ? 0.28 : 0.68);
  const t = nowSec * rate + phase;

  const s = Math.sin(t) * ch._moveBlend;
  const c = Math.cos(t) * ch._moveBlend;

  ch.leftLeg.rotation.x = s * legAmp;
  ch.rightLeg.rotation.x = -s * legAmp;
  if (ch.leftLeg.knee) ch.leftLeg.knee.rotation.x = Math.max(0, -c * legAmp * 0.75);
  if (ch.rightLeg.knee) ch.rightLeg.knee.rotation.x = Math.max(0, c * legAmp * 0.75);

  ch.leftArm.rotation.x = -s * armAmp + Math.sin(nowSec * 2.0 + phase) * 0.05 * (1 - ch._moveBlend);
  ch.rightArm.rotation.x = s * armAmp - Math.sin(nowSec * 2.0 + phase) * 0.05 * (1 - ch._moveBlend);
  ch.leftArm.rotation.z = 0.06 + Math.max(0, -s) * 0.14;
  ch.rightArm.rotation.z = -0.06 - Math.max(0, s) * 0.14;
  if (ch.leftArm.elbow) ch.leftArm.elbow.rotation.x = -0.18 - Math.max(0, -s) * 0.38;
  if (ch.rightArm.elbow) ch.rightArm.elbow.rotation.x = -0.18 - Math.max(0, s) * 0.38;

  if (ch.upperBody) {
    ch.upperBody.position.y = 0.90 + Math.abs(c) * 0.038 + Math.sin(nowSec * 2.0 + phase) * 0.012 * (1 - ch._moveBlend);
    ch.upperBody.rotation.y = s * 0.08;
  }
  if (ch.pelvis) ch.pelvis.rotation.z = c * 0.03;
  if (ch._parts && ch._parts.sareeDrapeMesh && ch._parts.sareeDrapeMesh.visible) {
    ch._parts.sareeDrapeMesh.rotation.z = c * 0.025;
    ch._parts.sareeDrapeMesh.rotation.x = Math.abs(s) * 0.03;
  }
  if (ch.teaching) {
    ch.rightArm.rotation.x = -0.45 + Math.sin(nowSec * 1.8) * 0.28;
    ch.head.rotation.x = Math.sin(nowSec * 0.8) * 0.035;
  }
}

async function preloadFBXAssets() {
  if (FBX_ASSETS.loaded) return FBX_ASSETS;
  if (typeof THREE.FBXLoader === "undefined") { FBX_ASSETS.loaded = true; return FBX_ASSETS; }
  const loader = new THREE.FBXLoader();
  const [student, idle, walk, run, jump, crouchIdle, crouchWalk] = await Promise.all([
    loadFBXFile(loader, "./models/student.fbx"),
    loadFBXFile(loader, "./models/Unarmed Idle 01.fbx"),
    loadFBXFile(loader, "./models/Walking.fbx"),
    loadFBXFile(loader, "./models/Running (1).fbx"),
    loadFBXFile(loader, "./models/Jumping.fbx"),
    loadFBXFile(loader, "./models/Crouching Idle.fbx"),
    loadFBXFile(loader, "./models/Crouched Walking (1).fbx")
  ]);
  FBX_ASSETS.models.student = student;
  const studentBoneMap = collectBoneMap(student);
  const pickClip = (obj) => (obj && obj.animations && obj.animations[0]) ? normalizeMixamoClip(obj.animations[0], studentBoneMap) : null;
  FBX_ASSETS.anims.idle = pickClip(idle) || (student && student.animations && student.animations[0] ? normalizeMixamoClip(student.animations[0], studentBoneMap) : null);
  FBX_ASSETS.anims.walk = pickClip(walk) || FBX_ASSETS.anims.idle;
  FBX_ASSETS.anims.run = pickClip(run) || FBX_ASSETS.anims.walk;
  FBX_ASSETS.anims.jump = pickClip(jump);
  FBX_ASSETS.anims.crouchIdle = pickClip(crouchIdle);
  FBX_ASSETS.anims.crouchWalk = pickClip(crouchWalk);
  FBX_ASSETS.loaded = true;
  return FBX_ASSETS;
}

function indexBones(meshGroup) {
  const bones = [];
  if (!meshGroup) return null;
  meshGroup.traverse((d) => { if (d.isBone && d.name) bones.push(d); });
  const find = (sub) => bones.find((b) => b.name.toLowerCase().includes(sub)) || null;
  return {
    hips: find("hips"), spine: find("spine"), leftArm: find("leftarm"), rightArm: find("rightarm"),
    leftForeArm: find("leftforearm"), rightForeArm: find("rightforearm"),
    leftUpLeg: find("leftupleg"), rightUpLeg: find("rightupleg"),
    leftLeg: bones.find((b) => /leftleg$/i.test(b.name)) || null,
    rightLeg: bones.find((b) => /rightleg$/i.test(b.name)) || null
  };
}

function applyBoneFallback(entry, nowSec) {
  const { ch, refs, baseQuats } = entry;
  if (!ch || !ch.root || !ch.root.visible || !refs) return;
  const state = ch.activeState || "idle";
  const rate = state === "run" ? 11.5 : state === "walk" ? 6.8 : state === "crouchWalk" ? 5.2 : state === "jump" ? 8.0 : 2.2;
  const amp = state === "run" ? 0.75 : state === "walk" ? 0.42 : state === "crouchWalk" ? 0.32 : state === "jump" ? 0.55 : 0.06;
  const t = nowSec * rate;
  const restore = (bone, rotX, rotZ) => {
    if (!bone) return;
    const base = baseQuats.get(bone.uuid);
    if (base) bone.quaternion.copy(base);
    if (rotX) bone.rotateX(rotX);
    if (rotZ) bone.rotateZ(rotZ);
  };
  const crouchOffset = (state === "crouchIdle" || state === "crouchWalk") ? 0.45 : 0;
  restore(refs.leftArm, Math.sin(t) * amp * 0.45, 0.95);
  restore(refs.rightArm, -Math.sin(t) * amp * 0.45, -0.95);
  restore(refs.leftUpLeg, -Math.sin(t) * amp - crouchOffset, 0);
  restore(refs.rightUpLeg, Math.sin(t) * amp - crouchOffset, 0);
}

function attachPlayerFBX(scene) {
  const root = new THREE.Group();
  const src = FBX_ASSETS.models.student;
  let mixer = null, meshGroup = null, hasRealMesh = false;
  const actions = {};
  if (src) {
    meshGroup = safeCloneFBX(src);
    meshGroup.traverse((child) => { if (child.isMesh) hasRealMesh = true; });
    if (hasRealMesh) {
      meshGroup.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(meshGroup);
      const rawH = box.max.y - box.min.y;
      const s = rawH > 20 ? (1.78 / rawH) : (rawH > 0.05 && rawH < 0.5 ? (1.78 / rawH) : 0.01);
      meshGroup.scale.setScalar(s);
      root.add(meshGroup);
      const boneMap = collectBoneMap(meshGroup);
      mixer = new THREE.AnimationMixer(meshGroup);
      ["idle", "walk", "run", "jump", "crouchIdle", "crouchWalk"].forEach((k) => {
        const rawClip = FBX_ASSETS.anims[k];
        if (rawClip) {
          const clip = normalizeMixamoClip(rawClip, boneMap);
          if (clip) {
            const act = mixer.clipAction(clip);
            act.setLoop(k === "jump" ? THREE.LoopOnce : THREE.LoopRepeat, k === "jump" ? 1 : Infinity);
            if (k === "jump") act.clampWhenFinished = true;
            actions[k] = act;
          }
        }
      });
      if (actions.idle) actions.idle.reset().setEffectiveWeight(1).play();
      allMixers.push(mixer);
    }
  }
  if (!hasRealMesh) return createAnatomicalNPC({ profile: { role: "student", shirtColor: 0x36312e, pantColor: 0x1f2126 } });
  const playerLabel = (typeof getDisplayName === "function") ? getDisplayName() : "Player";
  root.add(createNameSprite(playerLabel, "rgba(23,18,12,0.9)", "#ffd27a"));
  scene.add(root);
  const refs = indexBones(meshGroup);
  const baseQuats = new Map();
  meshGroup.traverse((d) => { if (d.isBone) baseQuats.set(d.uuid, d.quaternion.clone()); });
  const ch = {
    root, meshGroup, mixer, actions, activeState: "idle", isFaculty: false,
    setAnimState(state) {
      const nextAct = this.actions[state] || this.actions.idle;
      const prevAct = this.actions[this.activeState];
      if (nextAct && (!nextAct.isRunning() || this.activeState !== state || state === "jump")) {
        nextAct.reset().setEffectiveWeight(1).play();
        if (prevAct && prevAct !== nextAct) prevAct.crossFadeTo(nextAct, 0.16, false);
      }
      this.activeState = state;
    }
  };
  if (refs && refs.hips) fallbackTargets.push({ ch, refs, baseQuats, hips: refs.hips });
  return ch;
}

function updateCharacterMixers(dt) {
  const safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
  const nowSec = performance.now() * 0.001;
  for (let i = 0; i < allMixers.length; i++) allMixers[i].update(safeDt);
  for (let i = 0; i < fallbackTargets.length; i++) {
    const entry = fallbackTargets[i];
    const activeAct = entry.ch.actions ? entry.ch.actions[entry.ch.activeState] : null;
    const base = entry.baseQuats.get(entry.hips.uuid);
    const mixerMoved = base ? entry.hips.quaternion.angleTo(base) > 0.012 : false;
    if (!activeAct || !mixerMoved) applyBoneFallback(entry, nowSec);
  }
  for (let i = 0; i < animatedHumanNPCs.length; i++) {
    animateAnatomicalNPC(animatedHumanNPCs[i], nowSec, safeDt);
  }
}

function initCharactersAndNPCs(scene) {
  playerChar = attachPlayerFBX(scene);
  ghostChar = createAnatomicalNPC({ isGhost: true });
  ghostChar.root.visible = false;
  scene.add(ghostChar.root);

  const friendsData = [
    { name: "Abin", x: -3.2, z: -6.5 },
    { name: "Bibin Raj", x: 3.4, z: -6.5 },
    { name: "Muhammed Ishaque", x: 22.5, z: 12.5 },
    { name: "Akshay", x: -18.5, z: 4.5 }
  ];
  friendsData.forEach((f, idx) => {
    const profile = NPC_PROFILES[f.name] || NPC_PROFILES["Abin"];
    const npc = createAnatomicalNPC({ profile, label: f.name, walkPhase: idx * 1.15 });
    npc.root.position.set(f.x, 0, f.z);
    npc.name = f.name; npc.homeX = f.x; npc.homeZ = f.z; npc.busyTimer = 0;
    scene.add(npc.root);
    animatedHumanNPCs.push(npc);
    squadNPCs.push(npc);
  });

  const sirProfile = NPC_PROFILES["Rafeek Sirajudeen"];
  rafeekSirNPC = createAnatomicalNPC({ profile: sirProfile, label: "Rafeek Sirajudeen", walkPhase: 0.4 });
  rafeekSirNPC.root.position.set(-2.0, 0.3, -20.5);
  rafeekSirNPC.teaching = true;
  scene.add(rafeekSirNPC.root);
  animatedHumanNPCs.push(rafeekSirNPC);

  const patrolList = [
    { name: "Bini B Tr", x1: -12, z1: -15.2, x2: 12, z2: -15.2, y: 4.4, speed: 2.6, range: 9.5 },
    { name: "Jayan P Vijayam", x1: -16, z1: -3, x2: 16, z2: -3, y: 0, speed: 2.3, range: 8.5 },
    { name: "Lijo", x1: 25.5, z1: 4.6, x2: 25.5, z2: 15.8, y: 0.3, speed: 2.1, range: 8.0 },
    { name: "Namya", x1: -19, z1: -10, x2: -19, z2: 8, y: 0, speed: 2.1, range: 8.0 },
    { name: "Viswajith S", x1: -10, z1: 16, x2: 14, z2: 16, y: 0, speed: 2.5, range: 9.0 }
  ];
  patrolList.forEach((p, idx) => {
    const profile = NPC_PROFILES[p.name] || NPC_PROFILES["Lijo"];
    const npc = createAnatomicalNPC({ profile, label: p.name, walkPhase: idx * 1.35 + 0.5 });
    npc.root.position.set(p.x1, p.y, p.z1);
    Object.assign(npc, p, { baseSpeed: p.speed, targetEnd: true, distractedTimer: 0 });
    const cone = new THREE.Mesh(
      new THREE.RingGeometry(0.4, p.range, 16, 1, -Math.PI / 6, Math.PI / 3),
      new THREE.MeshBasicMaterial({ color: 0xe63946, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
    );
    cone.rotation.x = -Math.PI / 2; cone.rotation.z = -Math.PI / 2; cone.position.y = 0.095;
    npc.root.add(cone);
    scene.add(npc.root);
    animatedHumanNPCs.push(npc);
    facultyNPCs.push(npc);
  });

  if (typeof CAST !== "undefined") {
    const castSpots = {
      "Shreyas": { x: -18.5, y: 0, z: 4.5 },
      "Aliyar": { x: 23.5, y: 0.3, z: 13.5 },
      "Ajayan": { x: 10.0, y: 0, z: 24.0 },
      "Haris (K Mon)": { x: 19.4, y: 2.2, z: -17.2 },
      "Sabu": { x: -15.0, y: 4.4, z: -12.7 },
      "Keshu": { x: -2.0, y: 0.3, z: -20.5 }
    };
    CAST.forEach(([name, , color], i) => {
      const profile = NPC_PROFILES[name] || { role: "npcStudent", shirtColor: color || 0x457b9d, pantColor: 0x1a1e24 };
      const npc = createAnatomicalNPC({ profile, label: name, walkPhase: i * 0.9 });
      const spot = castSpots[name] || { x: -7 + i * 2.8, y: 0, z: -3 };
      npc.root.position.set(spot.x, spot.y, spot.z);
      npc.homeX = spot.x;
      npc.homeY = spot.y;
      npc.homeZ = spot.z;
      npc.root.visible = false;
      scene.add(npc.root);
      animatedHumanNPCs.push(npc);
      cast[name] = npc;
    });
  }

  missionBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 3.6, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  scene.add(missionBeacon);
}

function paintCharacter(ch, look) {
  if (!ch || !look || !ch.root) return;
  ch.root.scale.set(look.buildScale || 1.0, look.heightScale || 1.0, look.buildScale || 1.0);
  const p = ch._parts;
  if (!p) return;
  const skinHex = look.skinTone || look.skin || 0xc68a62;
  p.matSkin.map = getSkinTexture(skinHex, look.beardStyle === "stubble", !!look.hasScar);
  p.matSkin.needsUpdate = true;
  const isTeacher = look.role === "teacher" || ch.role === "teacher";
  p.matShirt.map = getShirtTexture(look.shirtPattern || "solid", look.shirtColor || 0xe8dfc8, look.collarStyle || "open", {
    pallu: look.sareePalluColor, border: look.sareeBorderColor
  });
  p.matShirt.needsUpdate = true;
  p.matPant.map = getPantTexture(look.pantPattern || "darkTrouser", look.pantColor || 0x1e2229);
  p.matPant.needsUpdate = true;
  p.matHair.color.setHex(look.hairColor || 0x141210);
  Object.keys(p.hairStyles).forEach((k) => { p.hairStyles[k].visible = (k === look.hairStyle); });
  p.facialHair.mustacheThin.visible = (look.mustache === "thin");
  p.facialHair.mustacheThick.visible = (look.mustache === "medium" || look.mustache === "thick");
  p.facialHair.goatee.visible = (look.beardStyle === "goatee");
  p.facialHair.jawTrim.visible = (look.beardStyle === "jawTrim");
  p.sleeveRefs.long.forEach((m) => { m.visible = (look.sleeveLength === "long"); });
  p.sleeveRefs.threeQuarter.forEach((m) => { m.visible = (look.sleeveLength === "threeQuarter"); });
  p.backpackGroup.visible = !!look.hasBackpack && !isTeacher && !(look.role === "sir");
  if (p.watchMesh) p.watchMesh.visible = !!look.hasWatch;
  if (p.sareeDrapeMesh) p.sareeDrapeMesh.visible = isTeacher;
  if (ch.pelvis) ch.pelvis.visible = !isTeacher;
  if (ch.belt) ch.belt.visible = !isTeacher;
  if (ch.leftLeg) ch.leftLeg.visible = !isTeacher;
  if (ch.rightLeg) ch.rightLeg.visible = !isTeacher;
}

function syncSeasonCastPositions(seasonNum, chapterObj = null) {
  const s1Friends = [
    { npc: squadNPCs[0], x: -3.2, y: 0, z: -6.5 },
    { npc: squadNPCs[1], x: 3.4, y: 0, z: -6.5 },
    { npc: squadNPCs[2], x: 22.5, y: 0.3, z: 12.5 },
    { npc: squadNPCs[3], x: -18.5, y: 0, z: 4.5 }
  ];

  const speakerRaw = (chapterObj && chapterObj.speaker) ? chapterObj.speaker.replace(/\s*\(.*\)/, "").trim() : "";
  const objectiveRaw = (chapterObj && chapterObj.objective) ? String(chapterObj.objective) : "";
  const target = (chapterObj && chapterObj.target) ? chapterObj.target : null;

  // Only move/spawn a character at the beacon when the chapter objective specifically
  // instructs the player to meet that character (e.g. "-നെ കാണുക" / "കാണുക" / "meet").
  const isMeetObjective = /(കാണുക|കണ്ട്|അടുത്ത്|meet)/i.test(objectiveRaw);

  const computeBeaconSpot = (t, slotIndex = 0) => {
    const angle = (slotIndex * 1.1) + 0.65;
    const dist = 1.65;
    const offsetX = Math.cos(angle) * dist;
    const offsetZ = Math.sin(angle) * dist;
    return {
      x: t.x + offsetX,
      y: t.y,
      z: t.z + offsetZ,
      rotY: Math.atan2(-offsetX, -offsetZ)
    };
  };

  const matchKey = (candidate) => {
    if (!speakerRaw || !candidate) return false;
    const a = speakerRaw.toLowerCase();
    const b = candidate.toLowerCase();
    if (a === b || a.includes(b) || b.includes(a)) return true;
    if ((a.includes("k mon") || a.includes("കെ മോൻ")) && b.includes("haris")) return true;
    if (a.includes("അബിൻ") && b.includes("abin")) return true;
    if (a.includes("ബിബിൻ") && b.includes("bibin")) return true;
    if (a.includes("ഇസ്ഹാക്ക്") && b.includes("ishaque")) return true;
    if (a.includes("അക്ഷയ്") && b.includes("akshay")) return true;
    return false;
  };

  if (!window._seasonChapterTrail || window._seasonChapterTrail.season !== seasonNum || !Array.isArray(window._seasonChapterTrail.walkers)) {
    window._seasonChapterTrail = { season: seasonNum, entries: new Map(), walkers: [] };
  }
  const trail = window._seasonChapterTrail.entries;
  const walkers = window._seasonChapterTrail.walkers;

  if (seasonNum === 1) {
    walkers.length = 0;
    s1Friends.forEach(({ npc, x, y, z }) => {
      if (!npc || !npc.root) return;
      npc.root.visible = true;
      npc.root.position.set(x, y, z);
    });
    Object.keys(cast).forEach((name) => {
      if (cast[name] && cast[name].root) cast[name].root.visible = false;
    });
    if (rafeekSirNPC && rafeekSirNPC.root) {
      rafeekSirNPC.root.visible = true;
      rafeekSirNPC.root.position.set(-2.0, 0.3, -20.5);
    }
    return;
  }

  const moveOrSpawnNPC = (key, npc, t, slotIndex) => {
    if (!npc || !npc.root || !t) return;
    const spot = computeBeaconSpot(t, slotIndex);
    const playerPos = (typeof playerState !== "undefined") ? playerState : null;
    const curPos = npc.root.position;
    const wasVisible = npc.root.visible;

    const distToPlayer = playerPos
      ? Math.hypot(curPos.x - playerPos.x, curPos.z - playerPos.z)
      : Infinity;

    for (let i = walkers.length - 1; i >= 0; i--) {
      if (walkers[i].key === key) walkers.splice(i, 1);
    }

    npc.root.visible = true;

    if (!wasVisible || distToPlayer > 20.0) {
      npc.root.position.set(spot.x, spot.y, spot.z);
      npc.root.rotation.y = spot.rotY;
      if (npc.setAnimState) npc.setAnimState("idle");
    } else {
      walkers.push({
        key,
        npc,
        tx: spot.x,
        ty: spot.y,
        tz: spot.z,
        rotY: spot.rotY,
        speed: 3.4
      });
    }
    trail.set(key, spot);
  };

  // Only select an active speaker to move when this objective explicitly says to meet someone
  let activeSquadName = null;
  let activeCastName = null;
  let activeSir = false;

  if (isMeetObjective && target) {
    s1Friends.forEach(({ npc }) => {
      if (npc && npc.name && matchKey(npc.name)) activeSquadName = npc.name;
    });
    Object.keys(cast).forEach((name) => {
      if (matchKey(name)) activeCastName = name;
    });
    if (matchKey("Rafeek Sirajudeen")) activeSir = true;
  }

  s1Friends.forEach(({ npc }, idx) => {
    if (!npc || !npc.root) return;
    const key = "squad:" + npc.name;
    if (activeSquadName === npc.name && target) {
      moveOrSpawnNPC(key, npc, target, idx);
    } else if (trail.has(key)) {
      const saved = trail.get(key);
      npc.root.visible = true;
      npc.root.position.set(saved.x, saved.y, saved.z);
      npc.root.rotation.y = saved.rotY;
    } else {
      npc.root.visible = false;
    }
  });

  Object.keys(cast).forEach((name, idx) => {
    const npc = cast[name];
    if (!npc || !npc.root) return;
    const key = "cast:" + name;
    if (activeCastName === name && target) {
      moveOrSpawnNPC(key, npc, target, idx + 1);
    } else if (trail.has(key)) {
      const saved = trail.get(key);
      npc.root.visible = true;
      npc.root.position.set(saved.x, saved.y, saved.z);
      npc.root.rotation.y = saved.rotY;
    } else {
      npc.root.visible = false;
    }
  });

  if (rafeekSirNPC && rafeekSirNPC.root) {
    const key = "sir:rafeek";
    if (activeSir && target) {
      moveOrSpawnNPC(key, rafeekSirNPC, target, 2);
    } else if (trail.has(key)) {
      const saved = trail.get(key);
      rafeekSirNPC.root.visible = true;
      rafeekSirNPC.root.position.set(saved.x, saved.y, saved.z);
      rafeekSirNPC.root.rotation.y = saved.rotY;
    } else {
      rafeekSirNPC.root.visible = false;
    }
  }
}

function updateSeasonNPCWalkers(dt) {
  const trailState = window._seasonChapterTrail;
  if (!trailState || !Array.isArray(trailState.walkers) || trailState.walkers.length === 0) return;
  const walkers = trailState.walkers;
  for (let i = walkers.length - 1; i >= 0; i--) {
    const w = walkers[i];
    const npc = w.npc;
    if (!npc || !npc.root) { walkers.splice(i, 1); continue; }
    const pos = npc.root.position;
    const dx = w.tx - pos.x;
    const dz = w.tz - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= 0.18) {
      pos.set(w.tx, w.ty, w.tz);
      npc.root.rotation.y = w.rotY;
      if (npc.setAnimState) npc.setAnimState("idle");
      trailState.entries.set(w.key, { x: w.tx, y: w.ty, z: w.tz, rotY: w.rotY });
      walkers.splice(i, 1);
    } else {
      const step = Math.min(dist, w.speed * dt);
      pos.x += (dx / dist) * step;
      pos.z += (dz / dist) * step;
      pos.y += (w.ty - pos.y) * Math.min(1, dt * 8);
      npc.root.rotation.y = Math.atan2(dx, dz);
      if (npc.setAnimState) npc.setAnimState("walk");
    }
  }
}
