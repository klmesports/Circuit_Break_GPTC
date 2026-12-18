/**
 * CIRCUIT BREAK: GPTC PUNALUR - Anatomical NPCs & FBX/Human Player Controller
 * KLM Esports | Version 2.3.12 (Sculpted NPCs + Role-Based Outfits + Preserved FBX Player)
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

// Role-based outfit & body-size definitions for NPCs:
// 1. student (squad / cast students)
// 2. npcStudent (non-default NPC student variations)
// 3. sir (male faculty: formal shirt + trouser + blazer/tie + broader build)
// 4. teacher (female faculty: saree/kurti drape + tailored shoulder/hip silhouette + bun/hair)
const NPC_PROFILES = {
  "Abin": {
    role: "student",
    skinTone: 0xbd825a,
    hairStyle: "sideSweptThick",
    hairColor: 0x12100f,
    mustache: "medium",
    beardStyle: "stubble",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0x5a5042,
    shirtPattern: "corduroy",
    collarStyle: "buttoned",
    sleeveLength: "long",
    pantColor: 0x22262d,
    pantPattern: "darkTrouser",
    shoeColor: 0x202226,
    heightScale: 1.0,
    buildScale: 1.0,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false,
    lanyardColor: 0xffd27a
  },
  "Bibin Raj": {
    role: "student",
    skinTone: 0x8a5638,
    hairStyle: "curlyAfro",
    hairColor: 0x111010,
    mustache: "thin",
    beardStyle: "none",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0x9bc0d9,
    shirtPattern: "linenBlue",
    collarStyle: "open",
    sleeveLength: "long",
    pantColor: 0xe8e2d2,
    pantPattern: "creamMundu",
    shoeColor: 0x3a2c22,
    heightScale: 1.0,
    buildScale: 0.90,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false,
    lanyardColor: 0x2ec4b6
  },
  "Muhammed Ishaque": {
    role: "student",
    skinTone: 0x8f593c,
    hairStyle: "taperFade",
    hairColor: 0x131110,
    mustache: "thin",
    beardStyle: "none",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0xdccbb0,
    shirtPattern: "creamUniform",
    collarStyle: "buttoned",
    sleeveLength: "short",
    pantColor: 0x1c2026,
    pantPattern: "darkTrouser",
    shoeColor: 0x16181c,
    heightScale: 0.99,
    buildScale: 0.95,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false,
    lanyardColor: 0xe0a030
  },
  "Akshay": {
    role: "student",
    skinTone: 0x88543a,
    hairStyle: "shortCurly",
    hairColor: 0x121010,
    mustache: "medium",
    beardStyle: "jawTrim",
    hasGlasses: false,
    hasBraces: false,
    hasScar: true,
    shirtColor: 0xd6d4ce,
    shirtPattern: "greyPattern",
    collarStyle: "open",
    sleeveLength: "short",
    pantColor: 0x1e2128,
    pantPattern: "darkTrouser",
    shoeColor: 0x1b1d22,
    heightScale: 0.98,
    buildScale: 1.15,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false,
    lanyardColor: 0xf4efe6
  },
  "Shreyas": {
    role: "npcStudent",
    skinTone: 0x9b6344,
    hairStyle: "shortWavy",
    hairColor: 0x131110,
    mustache: "none",
    beardStyle: "none",
    shirtColor: 0xa7c7d9,
    shirtPattern: "blueStripe",
    collarStyle: "open",
    sleeveLength: "short",
    pantColor: 0x1c222a,
    pantPattern: "darkTrouser",
    shoeColor: 0x22262e,
    heightScale: 1.01,
    buildScale: 1.10,
    hasBackpack: true,
    hasIdCard: true
  },
  "Aliyar": {
    role: "npcStudent",
    skinTone: 0xa9714d,
    hairStyle: "sideSweptNeat",
    hairColor: 0x121010,
    mustache: "thick",
    beardStyle: "stubble",
    shirtColor: 0xe8dfc8,
    shirtPattern: "creamUniform",
    collarStyle: "buttoned",
    sleeveLength: "short",
    pantColor: 0x191d24,
    pantPattern: "darkTrouser",
    shoeColor: 0x181a1f,
    heightScale: 1.03,
    buildScale: 0.89,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: true
  },
  "Ajayan": {
    role: "npcStudent",
    skinTone: 0xb67b54,
    hairStyle: "curtains",
    hairColor: 0x141210,
    mustache: "medium",
    beardStyle: "goatee",
    shirtColor: 0xb54b30,
    shirtPattern: "grungePlaid",
    collarStyle: "open",
    sleeveLength: "threeQuarter",
    pantColor: 0x6c8fb2,
    pantPattern: "blueJeans",
    shoeColor: 0xd8d5cc,
    heightScale: 1.02,
    buildScale: 0.94,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: true
  },
  "Haris (K Mon)": {
    role: "npcStudent",
    skinTone: 0xcfa07a,
    hairStyle: "shortWavy",
    hairColor: 0x111010,
    mustache: "medium",
    beardStyle: "goatee",
    shirtColor: 0x184b48,
    shirtPattern: "tealStripe",
    collarStyle: "open",
    sleeveLength: "short",
    pantColor: 0x1a1e24,
    pantPattern: "darkTrouser",
    shoeColor: 0x1c1f24,
    heightScale: 1.0,
    buildScale: 1.0,
    hasBackpack: true,
    hasIdCard: true,
    hasChain: true
  },
  "Sabu": {
    role: "npcStudent",
    skinTone: 0xb87c56,
    hairStyle: "wavyMessy",
    hairColor: 0x141210,
    mustache: "thin",
    beardStyle: "none",
    hasBraces: true,
    shirtColor: 0x36312e,
    shirtPattern: "darkCheckered",
    collarStyle: "open",
    sleeveLength: "threeQuarter",
    pantColor: 0x1f2126,
    pantPattern: "fadedBlack",
    shoeColor: 0x1c1e22,
    heightScale: 1.02,
    buildScale: 0.94,
    hasBackpack: true,
    hasIdCard: true
  },
  "Keshu": {
    role: "npcStudent",
    skinTone: 0xb87c56,
    hairStyle: "wavyMessy",
    hairColor: 0x141210,
    mustache: "thin",
    beardStyle: "none",
    hasBraces: true,
    shirtColor: 0x36312e,
    shirtPattern: "darkCheckered",
    collarStyle: "open",
    sleeveLength: "threeQuarter",
    pantColor: 0x1f2126,
    pantPattern: "fadedBlack",
    shoeColor: 0x1c1e22,
    heightScale: 1.02,
    buildScale: 0.94,
    hasBackpack: true,
    hasIdCard: true
  },
  // Male Faculty ("sir")
  "Rafeek Sirajudeen": {
    role: "sir",
    skinTone: 0xc48a63,
    hairStyle: "sideSweptNeat",
    hairColor: 0x262321,
    mustache: "medium",
    beardStyle: "stubble",
    hasGlasses: true,
    shirtColor: 0xdbe5f0,
    shirtPattern: "formalShirt",
    collarStyle: "buttoned",
    sleeveLength: "long",
    pantColor: 0x171c24,
    pantPattern: "darkTrouser",
    shoeColor: 0x141518,
    blazerColor: 0x1d2d44,
    tieColor: 0xd96b27,
    heightScale: 1.04,
    buildScale: 1.08,
    hasIdCard: true,
    hasWatch: true
  },
  "Jayan P Vijayam": {
    role: "sir",
    skinTone: 0xba805a,
    hairStyle: "taperFade",
    hairColor: 0x353230,
    mustache: "thick",
    beardStyle: "none",
    hasGlasses: true,
    shirtColor: 0xe6dfd3,
    shirtPattern: "formalShirt",
    collarStyle: "buttoned",
    sleeveLength: "long",
    pantColor: 0x1b1d22,
    pantPattern: "darkTrouser",
    shoeColor: 0x16171a,
    blazerColor: 0x362825,
    tieColor: 0xc9962b,
    heightScale: 1.02,
    buildScale: 1.12,
    hasIdCard: true
  },
  "Lijo": {
    role: "sir",
    skinTone: 0xc28860,
    hairStyle: "sideSweptNeat",
    hairColor: 0x191614,
    mustache: "thin",
    beardStyle: "stubble",
    hasGlasses: false,
    shirtColor: 0xcfdde8,
    shirtPattern: "formalShirt",
    collarStyle: "buttoned",
    sleeveLength: "long",
    pantColor: 0x181c22,
    pantPattern: "darkTrouser",
    shoeColor: 0x15171b,
    blazerColor: 0x192838,
    tieColor: 0x2ec4b6,
    heightScale: 1.03,
    buildScale: 1.05,
    hasIdCard: true
  },
  "Viswajith S": {
    role: "sir",
    skinTone: 0xbe845d,
    hairStyle: "shortWavy",
    hairColor: 0x1d1a18,
    mustache: "medium",
    beardStyle: "none",
    hasGlasses: true,
    shirtColor: 0xe2e6ea,
    shirtPattern: "formalShirt",
    collarStyle: "buttoned",
    sleeveLength: "long",
    pantColor: 0x1a1e24,
    pantPattern: "darkTrouser",
    shoeColor: 0x17191d,
    blazerColor: 0x23303d,
    tieColor: 0xd64550,
    heightScale: 1.04,
    buildScale: 1.07,
    hasIdCard: true
  },
  // Female Faculty ("teacher")
  "Bini B Tr": {
    role: "teacher",
    skinTone: 0xc9926b,
    hairStyle: "teacherBun",
    hairColor: 0x1a1417,
    mustache: "none",
    beardStyle: "none",
    hasGlasses: false,
    shirtColor: 0x8e44ad,
    shirtPattern: "sareeDrape",
    sareePalluColor: 0xf4d58d,
    sareeBorderColor: 0xd4af37,
    pantColor: 0x6c3483,
    pantPattern: "sareeSkirt",
    shoeColor: 0x2b1d26,
    heightScale: 0.97,
    buildScale: 0.92,
    hasIdCard: true
  },
  "Namya": {
    role: "teacher",
    skinTone: 0xc8916a,
    hairStyle: "teacherBun",
    hairColor: 0x161214,
    mustache: "none",
    beardStyle: "none",
    hasGlasses: false,
    shirtColor: 0x1f6f78,
    shirtPattern: "sareeDrape",
    sareePalluColor: 0xf7e1d7,
    sareeBorderColor: 0xd4af37,
    pantColor: 0x164a52,
    pantPattern: "sareeSkirt",
    shoeColor: 0x231b20,
    heightScale: 0.96,
    buildScale: 0.89,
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
    const bustUrl = safeUrl + (safeUrl.includes("?") ? "&" : "?") + "v=2312";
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
      if (kind === "fabric") {
        v = 116 + (((x + y) & 1) ? 14 : -10) + ((Math.sin(x * 0.9) * Math.cos(y * 0.9)) * 10);
      } else if (kind === "corduroy") {
        v = 112 + Math.sin(x * 1.1) * 32 + ((y & 1) ? 6 : -6);
      } else {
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

  const grad = ctx.createRadialGradient(64, 58, 10, 64, 64, 64);
  grad.addColorStop(0, rgbStr(r + 12, g + 4, b + 2, 0.35));
  grad.addColorStop(0.7, rgbStr(r, g, b, 0.0));
  grad.addColorStop(1, rgbStr(r - 18, g - 16, b - 14, 0.28));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 320; i++) {
    const px = (Math.sin(i * 19.7) * 0.5 + 0.5) * 128;
    const py = (Math.cos(i * 31.3) * 0.5 + 0.5) * 128;
    ctx.fillStyle = (i & 1) ? rgbStr(r - 14, g - 12, b - 10, 0.14) : rgbStr(r + 10, g + 7, b + 5, 0.1);
    ctx.fillRect(px, py, 2, 2);
  }
  if (hasStubble) {
    ctx.fillStyle = "rgba(18,14,12,0.20)";
    for (let i = 0; i < 200; i++) {
      const px = 28 + ((Math.sin(i * 43.1) * 0.5 + 0.5) * 72);
      const py = 74 + ((Math.cos(i * 17.9) * 0.5 + 0.5) * 44);
      ctx.fillRect(px, py, 1.4, 1.6);
    }
  }
  if (hasScar) {
    ctx.strokeStyle = rgbStr(r - 26, g - 24, b - 20, 0.65);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(30, 74);
    ctx.quadraticCurveTo(42, 78, 52, 82);
    ctx.stroke();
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

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = (y & 1) ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.03)";
    ctx.fillRect(0, y, 256, 1.5);
  }

  if (pattern === "darkCheckered") {
    ctx.strokeStyle = "rgba(218,210,200,0.34)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 256; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(18,15,14,0.38)";
    ctx.lineWidth = 3;
    for (let i = 8; i < 256; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    }
  } else if (pattern === "corduroy") {
    for (let x = 0; x < 256; x += 4) {
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(x, 0, 1.5, 256);
      ctx.fillStyle = "rgba(255,245,225,0.05)";
      ctx.fillRect(x + 2, 0, 1, 256);
    }
    [94, 146].forEach((px) => {
      ctx.fillStyle = rgbStr(r - 12, g - 12, b - 10, 0.7);
      ctx.fillRect(px, 78, 22, 26);
      ctx.strokeStyle = "rgba(25,20,16,0.5)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(px, 78, 22, 26);
      ctx.fillRect(px, 78, 22, 8);
    });
  } else if (pattern === "linenBlue") {
    for (let i = 0; i < 360; i++) {
      ctx.fillStyle = (i & 1) ? "rgba(255,255,255,0.09)" : "rgba(40,70,95,0.07)";
      ctx.fillRect((i * 29) % 256, (i * 47) % 256, 8, 1.2);
    }
  } else if (pattern === "greyPattern") {
    for (let i = 0; i < 140; i++) {
      const px = (Math.sin(i * 13.7) * 0.5 + 0.5) * 256;
      const py = (Math.cos(i * 27.1) * 0.5 + 0.5) * 256;
      ctx.fillStyle = (i % 3 === 0) ? "rgba(78,82,88,0.28)" : "rgba(130,134,140,0.22)";
      ctx.beginPath();
      ctx.ellipse(px, py, 5, 2.6, i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === "blueStripe") {
    for (let x = 0; x < 256; x += 8) {
      ctx.fillStyle = (x % 16 === 0) ? "rgba(246,250,255,0.65)" : "rgba(96,144,178,0.32)";
      ctx.fillRect(x, 0, 4, 256);
    }
  } else if (pattern === "grungePlaid") {
    const cols = ["#c44e2b", "#205c6b", "#d89c3a", "#263a52"];
    for (let x = 0; x < 256; x += 14) {
      ctx.fillStyle = cols[(x / 14) % cols.length | 0];
      ctx.globalAlpha = 0.55;
      ctx.fillRect(x, 0, 10, 256);
    }
    for (let y = 0; y < 256; y += 14) {
      ctx.fillStyle = cols[((y / 14) + 1) % cols.length | 0];
      ctx.globalAlpha = 0.45;
      ctx.fillRect(0, y, 256, 8);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#f2efe8";
    ctx.fillRect(105, 16, 46, 240);
  } else if (pattern === "tealStripe") {
    ctx.fillStyle = "rgba(242,246,244,0.84)";
    ctx.fillRect(0, 108, 256, 28);
    for (let y = 0; y < 256; y += 18) {
      ctx.fillStyle = "rgba(235,244,242,0.58)";
      ctx.fillRect(0, y, 256, 2.2);
    }
  } else if (pattern === "sareeDrape") {
    // Diagonal saree pallu & gold border for teachers
    const pallu = hexToRgb(extra.pallu || 0xf4d58d);
    const border = hexToRgb(extra.border || 0xd4af37);
    ctx.fillStyle = rgbStr(pallu.r, pallu.g, pallu.b, 0.92);
    ctx.beginPath();
    ctx.moveTo(128, 24);
    ctx.lineTo(256, 92);
    ctx.lineTo(256, 256);
    ctx.lineTo(82, 256);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgbStr(border.r, border.g, border.b, 0.95);
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(128, 24);
    ctx.lineTo(256, 92);
    ctx.stroke();
  }

  if (pattern !== "grungePlaid" && pattern !== "sareeDrape") {
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(125, 22, 6, 234);
    const startY = collarStyle === "open" ? 86 : 36;
    for (let by = startY; by < 225; by += 34) {
      ctx.fillStyle = "rgba(245,242,235,0.88)";
      ctx.beginPath(); ctx.arc(128, by, 2.5, 0, Math.PI * 2); ctx.fill();
    }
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

  if (pattern === "blueJeans" || pattern === "fadedBlack") {
    for (let i = 0; i < 360; i++) {
      const px = (i * 19) % 128, py = (i * 37) % 128;
      ctx.fillStyle = (i & 1) ? rgbStr(r + 18, g + 18, b + 18, 0.14) : rgbStr(r - 12, g - 12, b - 12, 0.14);
      ctx.fillRect(px, py, 2, 4);
    }
  } else if (pattern === "creamMundu") {
    ctx.fillStyle = "rgba(212,175,78,0.85)";
    ctx.fillRect(0, 6, 128, 8);
  } else if (pattern === "sareeSkirt") {
    // Pleated saree skirt + kasavu border at bottom
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = (x % 16 === 0) ? "rgba(0,0,0,0.14)" : "rgba(255,255,255,0.06)";
      ctx.fillRect(x, 0, 4, 128);
    }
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
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let j = 0; j < numRings - 1; j++) {
    for (let i = 0; i < radialSegs; i++) {
      const a = j * cols + i;
      const b = j * cols + (i + 1);
      const c = (j + 1) * cols + i;
      const d = (j + 1) * cols + (i + 1);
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
    { y: 0.00, rx: 0.175, rz: 0.118 },
    { y: 0.08, rx: 0.172, rz: 0.116 },
    { y: 0.18, rx: 0.185, rz: 0.125 },
    { y: 0.30, rx: 0.215, rz: 0.142 },
    { y: 0.42, rx: 0.242, rz: 0.152 },
    { y: 0.51, rx: 0.258, rz: 0.148 },
    { y: 0.56, rx: 0.220, rz: 0.128 },
    { y: 0.60, rx: 0.125, rz: 0.098 },
    { y: 0.63, rx: 0.082, rz: 0.078 }
  ], 18, (x, y, z, phi) => {
    const front = Math.max(0, Math.cos(phi));
    if (y > 0.24 && y < 0.52) {
      const chestMask = Math.sin(((y - 0.24) / 0.28) * Math.PI);
      const pecSplit = Math.abs(Math.sin(phi)) > 0.12 ? 1 : 0.45;
      z += front * chestMask * 0.024 * pecSplit;
    }
    return [x, y, z];
  });

  const collarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.068, 0.53, 0.112),
    new THREE.Vector3(-0.095, 0.61, 0.055),
    new THREE.Vector3(-0.072, 0.645, -0.045),
    new THREE.Vector3(0.0, 0.652, -0.082),
    new THREE.Vector3(0.072, 0.645, -0.045),
    new THREE.Vector3(0.095, 0.61, 0.055),
    new THREE.Vector3(0.068, 0.53, 0.112)
  ]);
  const collar = new THREE.TubeGeometry(collarCurve, 18, 0.022, 6, false);

  const neck = createLoftedGeometry([
    { y: 0.60, rx: 0.076, rz: 0.076 },
    { y: 0.66, rx: 0.064, rz: 0.066 },
    { y: 0.74, rx: 0.060, rz: 0.064 },
    { y: 0.79, rx: 0.063, rz: 0.068 }
  ], 12);

  const pelvis = createLoftedGeometry([
    { y: 0.76, rx: 0.192, rz: 0.128 },
    { y: 0.82, rx: 0.198, rz: 0.136, cz: -0.008 },
    { y: 0.88, rx: 0.190, rz: 0.130 },
    { y: 0.93, rx: 0.178, rz: 0.120 }
  ], 16);

  // Flared saree/skirt drape for female faculty ("teacher")
  const sareeSkirt = createLoftedGeometry([
    { y: 0.06, rx: 0.275, rz: 0.205 },
    { y: 0.24, rx: 0.245, rz: 0.178 },
    { y: 0.44, rx: 0.215, rz: 0.152 },
    { y: 0.66, rx: 0.196, rz: 0.136 },
    { y: 0.86, rx: 0.188, rz: 0.128 }
  ], 18);

  const belt = createLoftedGeometry([
    { y: 0.895, rx: 0.184, rz: 0.124 },
    { y: 0.935, rx: 0.182, rz: 0.122 }
  ], 16);

  const head = new THREE.SphereGeometry(0.158, 18, 16);
  const hp = head.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
    y *= 1.15; x *= 0.89; z *= 0.98;
    if (y < 0.0) {
      const jawT = Math.min(1, -y / 0.18);
      x *= 1 - jawT * 0.34;
    }
    hp.setXYZ(i, x, y, z);
  }
  head.computeVertexNormals();

  const nose = createLoftedGeometry([
    { y: -0.035, rx: 0.018, rz: 0.018, cz: 0.004 },
    { y: -0.022, rx: 0.022, rz: 0.024, cz: 0.012 },
    { y: -0.002, rx: 0.013, rz: 0.018, cz: 0.006 },
    { y: 0.026, rx: 0.010, rz: 0.011, cz: 0.000 }
  ], 8);

  const ear = new THREE.SphereGeometry(0.032, 8, 8);
  ear.scale(0.38, 1.05, 0.72);

  const sclera = new THREE.SphereGeometry(0.019, 8, 6);
  sclera.scale(1.15, 0.76, 0.65);
  const iris = new THREE.SphereGeometry(0.0105, 8, 6);
  iris.scale(1.0, 1.0, 0.45);
  const pupil = new THREE.SphereGeometry(0.0055, 6, 6);
  pupil.scale(1.0, 1.0, 0.45);
  const eyelid = new THREE.TorusGeometry(0.019, 0.0038, 5, 10, Math.PI);
  const eyebrow = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.024, 0.0, 0.0),
      new THREE.Vector3(0.0, 0.006, 0.004),
      new THREE.Vector3(0.024, -0.002, -0.003)
    ]), 6, 0.0045, 5, false
  );
  const upperLip = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.028, -0.002, -0.006),
      new THREE.Vector3(-0.010, 0.003, 0.004),
      new THREE.Vector3(0.0, 0.001, 0.005),
      new THREE.Vector3(0.010, 0.003, 0.004),
      new THREE.Vector3(0.028, -0.002, -0.006)
    ]), 8, 0.0052, 5, false
  );
  const lowerLip = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.024, -0.002, -0.004),
      new THREE.Vector3(0.0, -0.006, 0.004),
      new THREE.Vector3(0.024, -0.002, -0.004)
    ]), 8, 0.0062, 5, false
  );

  const mustacheThin = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.036, -0.005, -0.008),
      new THREE.Vector3(-0.014, 0.002, 0.005),
      new THREE.Vector3(0.0, 0.001, 0.006),
      new THREE.Vector3(0.014, 0.002, 0.005),
      new THREE.Vector3(0.036, -0.005, -0.008)
    ]), 8, 0.0046, 5, false
  );
  const mustacheThick = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.044, -0.010, -0.012),
      new THREE.Vector3(-0.018, 0.003, 0.005),
      new THREE.Vector3(0.0, 0.002, 0.006),
      new THREE.Vector3(0.018, 0.003, 0.005),
      new THREE.Vector3(0.044, -0.010, -0.012)
    ]), 8, 0.0085, 5, false
  );
  const goatee = new THREE.SphereGeometry(0.042, 8, 8);
  goatee.scale(0.92, 0.95, 0.65);
  const jawBeard = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.115, 0.035, 0.005),
      new THREE.Vector3(-0.088, -0.055, 0.078),
      new THREE.Vector3(0.0, -0.095, 0.125),
      new THREE.Vector3(0.088, -0.055, 0.078),
      new THREE.Vector3(0.115, 0.035, 0.005)
    ]), 12, 0.024, 6, false
  );

  const upperArm = createLoftedGeometry([
    { y: -0.26, rx: 0.054, rz: 0.054 },
    { y: -0.20, rx: 0.062, rz: 0.060 },
    { y: -0.10, rx: 0.066, rz: 0.064 },
    { y: -0.02, rx: 0.068, rz: 0.066 },
    { y: 0.03, rx: 0.062, rz: 0.058 }
  ], 10);
  const deltoidCap = new THREE.SphereGeometry(0.068, 10, 8);
  deltoidCap.scale(1.0, 0.92, 0.96);

  const forearm = createLoftedGeometry([
    { y: -0.25, rx: 0.036, rz: 0.032 },
    { y: -0.17, rx: 0.044, rz: 0.042 },
    { y: -0.08, rx: 0.054, rz: 0.052 },
    { y: 0.00, rx: 0.050, rz: 0.048 }
  ], 10);
  const forearmSleeveLong = createLoftedGeometry([
    { y: -0.225, rx: 0.046, rz: 0.044 },
    { y: -0.14, rx: 0.052, rz: 0.050 },
    { y: -0.02, rx: 0.058, rz: 0.056 },
    { y: 0.01, rx: 0.054, rz: 0.052 }
  ], 10);
  const forearmSleeveThreeQ = createLoftedGeometry([
    { y: -0.135, rx: 0.056, rz: 0.054 },
    { y: -0.07, rx: 0.058, rz: 0.056 },
    { y: 0.01, rx: 0.054, rz: 0.052 }
  ], 10);

  const elbowJoint = new THREE.SphereGeometry(0.048, 8, 6);
  const palm = new THREE.SphereGeometry(0.044, 8, 8);
  palm.scale(0.68, 1.15, 0.95);
  const fingersCluster = new THREE.SphereGeometry(0.036, 8, 6);
  fingersCluster.scale(0.65, 1.25, 0.88);
  const thumb = new THREE.SphereGeometry(0.016, 6, 6);
  thumb.scale(0.8, 1.6, 0.8);

  const thigh = createLoftedGeometry([
    { y: -0.40, rx: 0.072, rz: 0.074 },
    { y: -0.28, rx: 0.084, rz: 0.088 },
    { y: -0.14, rx: 0.096, rz: 0.102 },
    { y: 0.00, rx: 0.104, rz: 0.108 }
  ], 10);
  const kneeJoint = new THREE.SphereGeometry(0.070, 10, 8);
  const shin = createLoftedGeometry([
    { y: -0.38, rx: 0.052, rz: 0.056 },
    { y: -0.28, rx: 0.060, rz: 0.068, cz: -0.006 },
    { y: -0.16, rx: 0.072, rz: 0.082, cz: -0.012 },
    { y: -0.05, rx: 0.072, rz: 0.076 },
    { y: 0.00, rx: 0.068, rz: 0.070 }
  ], 10);

  const shoeShape = new THREE.Shape();
  shoeShape.moveTo(-0.07, 0.0);
  shoeShape.lineTo(0.11, 0.0);
  shoeShape.quadraticCurveTo(0.15, 0.005, 0.152, 0.032);
  shoeShape.quadraticCurveTo(0.135, 0.056, 0.065, 0.068);
  shoeShape.quadraticCurveTo(0.015, 0.092, -0.045, 0.090);
  shoeShape.quadraticCurveTo(-0.092, 0.088, -0.098, 0.038);
  shoeShape.quadraticCurveTo(-0.096, 0.0, -0.07, 0.0);

  const shoeUpper = new THREE.ExtrudeGeometry(shoeShape, {
    depth: 0.106, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 2
  });
  shoeUpper.translate(0, 0, -0.053);
  shoeUpper.rotateY(-Math.PI / 2);

  const soleShape = new THREE.Shape();
  soleShape.moveTo(-0.085, 0.0);
  soleShape.lineTo(0.145, 0.0);
  soleShape.quadraticCurveTo(0.16, 0.012, 0.15, 0.022);
  soleShape.lineTo(-0.092, 0.022);
  soleShape.closePath();
  const shoeSole = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.114, bevelEnabled: true, bevelThickness: 0.010, bevelSize: 0.008, bevelSegments: 1
  });
  shoeSole.translate(0, 0, -0.057);
  shoeSole.rotateY(-Math.PI / 2);

  const packShape = new THREE.Shape();
  packShape.moveTo(-0.12, -0.18);
  packShape.quadraticCurveTo(0, -0.21, 0.12, -0.18);
  packShape.quadraticCurveTo(0.16, -0.08, 0.15, 0.12);
  packShape.quadraticCurveTo(0.12, 0.22, 0.0, 0.23);
  packShape.quadraticCurveTo(-0.12, 0.22, -0.15, 0.12);
  packShape.quadraticCurveTo(-0.16, -0.08, -0.12, -0.18);
  const packBody = new THREE.ExtrudeGeometry(packShape, {
    depth: 0.12, bevelEnabled: true, bevelThickness: 0.024, bevelSize: 0.018, bevelSegments: 2
  });
  packBody.translate(0, 0, -0.06);

  const strapCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.10, 0.54, -0.14),
    new THREE.Vector3(-0.16, 0.58, 0.02),
    new THREE.Vector3(-0.16, 0.36, 0.145),
    new THREE.Vector3(-0.15, 0.14, 0.12),
    new THREE.Vector3(-0.13, 0.10, -0.12)
  ]);
  const strapCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.10, 0.54, -0.14),
    new THREE.Vector3(0.16, 0.58, 0.02),
    new THREE.Vector3(0.16, 0.36, 0.145),
    new THREE.Vector3(0.15, 0.14, 0.12),
    new THREE.Vector3(0.13, 0.10, -0.12)
  ]);
  const strapL = new THREE.TubeGeometry(strapCurveL, 12, 0.018, 5, false);
  const strapR = new THREE.TubeGeometry(strapCurveR, 12, 0.018, 5, false);

  GEO_CACHE = {
    torso, collar, neck, pelvis, sareeSkirt, belt, head, nose, ear,
    sclera, iris, pupil, eyelid, eyebrow, upperLip, lowerLip,
    mustacheThin, mustacheThick, goatee, jawBeard,
    upperArm, deltoidCap, forearm, forearmSleeveLong, forearmSleeveThreeQ, elbowJoint, palm, fingersCluster, thumb,
    thigh, kneeJoint, shin, shoeUpper, shoeSole,
    packBody, strapL, strapR
  };
  return GEO_CACHE;
}

function buildHairStyles(matHair) {
  const styles = {};
  const addClump = (grp, rx, ry, rz, x, y, z, rotX = 0, rotZ = 0) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), matHair);
    m.scale.set(rx, ry, rz);
    m.position.set(x, y, z);
    m.rotation.set(rotX, 0, rotZ);
    grp.add(m);
  };
  const addCrownBase = (grp, scaleX = 0.94, scaleY = 1.0, scaleZ = 1.0, yOff = 0.03) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.166, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
    cap.scale.set(scaleX, scaleY, scaleZ);
    cap.position.set(0, yOff, -0.012);
    grp.add(cap);
  };

  const wavyMessy = new THREE.Group();
  addCrownBase(wavyMessy, 0.94, 1.05, 1.0, 0.028);
  addClump(wavyMessy, 0.065, 0.042, 0.055, -0.04, 0.165, 0.05, 0.25, 0.2);
  addClump(wavyMessy, 0.068, 0.045, 0.058, 0.03, 0.17, 0.06, 0.28, -0.15);
  addClump(wavyMessy, 0.115, 0.085, 0.065, 0, 0.05, -0.11);
  styles.wavyMessy = wavyMessy;

  const sideSweptThick = new THREE.Group();
  addCrownBase(sideSweptThick, 0.95, 1.08, 1.01, 0.025);
  addClump(sideSweptThick, 0.095, 0.048, 0.072, -0.02, 0.172, 0.04, 0.15, 0.25);
  addClump(sideSweptThick, 0.112, 0.082, 0.062, 0, 0.052, -0.11);
  styles.sideSweptThick = sideSweptThick;

  const curlyAfro = new THREE.Group();
  addCrownBase(curlyAfro, 1.02, 1.15, 1.08, 0.025);
  [[0, 0.195, 0.02, 0.085], [-0.07, 0.175, 0.04, 0.07], [0.07, 0.175, 0.04, 0.07], [-0.11, 0.12, 0.01, 0.068], [0.11, 0.12, 0.01, 0.068], [0, 0.15, -0.10, 0.085]].forEach(([x, y, z, r]) => addClump(curlyAfro, r, r * 0.85, r, x, y, z));
  styles.curlyAfro = curlyAfro;

  const taperFade = new THREE.Group();
  addCrownBase(taperFade, 0.90, 0.98, 0.96, 0.038);
  addClump(taperFade, 0.088, 0.045, 0.075, 0, 0.168, 0.055, 0.28);
  addClump(taperFade, 0.098, 0.068, 0.052, 0, 0.065, -0.115);
  styles.taperFade = taperFade;

  const shortCurly = new THREE.Group();
  addCrownBase(shortCurly, 0.94, 1.02, 1.0, 0.03);
  [[-0.06, 0.165, 0.05], [0, 0.175, 0.06], [0.06, 0.165, 0.05], [0, 0.14, -0.09]].forEach(([x, y, z]) => addClump(shortCurly, 0.055, 0.04, 0.055, x, y, z));
  styles.shortCurly = shortCurly;

  const shortWavy = new THREE.Group();
  addCrownBase(shortWavy, 0.94, 1.04, 1.0, 0.028);
  addClump(shortWavy, 0.078, 0.042, 0.068, -0.025, 0.17, 0.045, 0.18, 0.15);
  addClump(shortWavy, 0.112, 0.08, 0.06, 0, 0.052, -0.112);
  styles.shortWavy = shortWavy;

  const sideSweptNeat = new THREE.Group();
  addCrownBase(sideSweptNeat, 0.93, 1.03, 0.98, 0.03);
  addClump(sideSweptNeat, 0.086, 0.044, 0.065, 0.015, 0.172, 0.035, 0.05, -0.15);
  addClump(sideSweptNeat, 0.108, 0.075, 0.055, 0, 0.055, -0.11);
  styles.sideSweptNeat = sideSweptNeat;

  const curtains = new THREE.Group();
  addCrownBase(curtains, 0.96, 1.06, 1.02, 0.026);
  addClump(curtains, 0.068, 0.048, 0.085, -0.078, 0.145, 0.045, 0.2, 0.35);
  addClump(curtains, 0.068, 0.048, 0.085, 0.078, 0.145, 0.045, 0.2, -0.35);
  addClump(curtains, 0.122, 0.105, 0.068, 0, 0.025, -0.115);
  styles.curtains = curtains;

  // Female faculty bun + back hair
  const teacherBun = new THREE.Group();
  addCrownBase(teacherBun, 0.94, 1.03, 0.98, 0.026);
  addClump(teacherBun, 0.115, 0.105, 0.065, 0, 0.01, -0.115);
  addClump(teacherBun, 0.078, 0.078, 0.078, 0, 0.085, -0.175);
  styles.teacherBun = teacherBun;

  return styles;
}

// Sculpted NPC Builder with distinct outfits for Students, NPC Students, Sirs, and Teachers
function createAnatomicalNPC(options = {}) {
  const profile = options.profile || {
    role: options.isFaculty ? "sir" : "student",
    skinTone: options.skinColor || 0xc68a62,
    hairStyle: options.isFaculty ? "sideSweptNeat" : "wavyMessy",
    hairColor: options.hairColor || 0x161310,
    mustache: options.isFaculty ? "medium" : "thin",
    beardStyle: "none",
    hasGlasses: !!options.hasGlasses,
    hasBraces: false,
    hasScar: false,
    shirtColor: options.shirtColor || 0xe8dfc8,
    shirtPattern: "solid",
    collarStyle: "open",
    sleeveLength: "short",
    pantColor: options.pantColor || 0x1e2229,
    pantPattern: "darkTrouser",
    shoeColor: 0x181a1f,
    heightScale: options.hairScale || 1.0,
    buildScale: 1.0,
    hasBackpack: !!options.hasBackpack,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false,
    blazerColor: options.blazerColor || null,
    tieColor: options.tieColor || null,
    lanyardColor: options.lanyardColor || 0xffd27a
  };

  const isGhost = !!options.isGhost;
  const role = profile.role || (options.isFaculty ? "sir" : "student");
  const isTeacher = role === "teacher";
  const isSir = role === "sir";
  const isFaculty = isTeacher || isSir;

  const G = buildOrganicGeometries();
  const root = new THREE.Group();

  const matOpts = isGhost ? { color: 0x2ec4b6, transparent: true, opacity: 0.35, depthWrite: false } : null;
  const matShirt = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.84, metalness: 0.02, bumpMap: getSharedBumpMap("fabric"), bumpScale: 0.012
  });
  const matPant = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.86, metalness: 0.02, bumpMap: getSharedBumpMap("fabric"), bumpScale: 0.010
  });
  const matSkin = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.56, metalness: 0.02, bumpMap: getSharedBumpMap("skin"), bumpScale: 0.004
  });
  const matHair = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({
    color: profile.hairColor || 0x141210, roughness: 0.68, metalness: 0.05
  });
  const matShoe = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({
    color: profile.shoeColor || 0x1c1e22, roughness: 0.55
  });
  const matSole = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({
    color: isFaculty ? 0x141518 : 0xe6e4dc, roughness: 0.72
  });
  const matGear = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: 0x202328, roughness: 0.62 });
  const matPack = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.78 });
  const matLip = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshStandardMaterial({ color: isTeacher ? 0x9b4d5a : 0x7b453b, roughness: 0.52 });

  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 12),
    new THREE.MeshBasicMaterial({
      color: 0x0a0705, transparent: true, opacity: isGhost ? 0.14 : 0.36, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.08;
  root.add(contactShadow);

  // Pelvis / Saree Drape
  const pelvis = new THREE.Mesh(G.pelvis, matPant);
  root.add(pelvis);

  const sareeDrapeMesh = new THREE.Mesh(G.sareeSkirt, matPant);
  sareeDrapeMesh.visible = isTeacher && !isGhost;
  root.add(sareeDrapeMesh);

  const belt = new THREE.Mesh(G.belt, matGear);
  belt.visible = !isTeacher;
  root.add(belt);

  // Upper body
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.90;
  root.add(upperBody);

  const torso = new THREE.Mesh(G.torso, matShirt);
  upperBody.add(torso);

  const collar = new THREE.Mesh(G.collar, matShirt);
  collar.visible = !isTeacher;
  upperBody.add(collar);

  const neck = new THREE.Mesh(G.neck, matSkin);
  upperBody.add(neck);

  // Male faculty ("sir") blazer & tie
  if (!isGhost && isSir && profile.blazerColor) {
    const matBlazer = new THREE.MeshLambertMaterial({ color: profile.blazerColor });
    const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.54, 0.20), matBlazer);
    leftPanel.position.set(-0.175, 0.29, 0.01);
    const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.54, 0.20), matBlazer);
    rightPanel.position.set(0.175, 0.29, 0.01);
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.07), matBlazer);
    backPanel.position.set(0, 0.29, -0.105);
    upperBody.add(leftPanel, rightPanel, backPanel);
  }
  if (!isGhost && isSir && profile.tieColor) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.34, 0.022), new THREE.MeshLambertMaterial({ color: profile.tieColor }));
    tie.position.set(0, 0.38, 0.162);
    upperBody.add(tie);
  }

  // Backpack (students only)
  const backpackGroup = new THREE.Group();
  const packMain = new THREE.Mesh(G.packBody, matPack);
  packMain.position.set(0, 0.34, -0.19);
  const strapL = new THREE.Mesh(G.strapL, matGear);
  const strapR = new THREE.Mesh(G.strapR, matGear);
  backpackGroup.add(packMain, strapL, strapR);
  backpackGroup.visible = !!profile.hasBackpack && !isFaculty && !isGhost;
  upperBody.add(backpackGroup);

  // ID Card
  const idCardGroup = new THREE.Group();
  const idCard = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.118, 0.008), new THREE.MeshStandardMaterial({ color: 0xf4dc96, roughness: 0.4 }));
  idCard.position.set(0.06, 0.31, 0.154);
  idCardGroup.add(idCard);
  idCardGroup.visible = !!profile.hasIdCard && !isGhost;
  upperBody.add(idCardGroup);

  // Chain (Haris)
  const chainGroup = new THREE.Group();
  const chainMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.058, 0.62, 0.052),
      new THREE.Vector3(0.0, 0.545, 0.116),
      new THREE.Vector3(0.058, 0.62, 0.052)
    ]), 10, 0.0055, 5, false),
    new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: 0.25, metalness: 0.85 })
  );
  chainGroup.add(chainMesh);
  chainGroup.visible = !!profile.hasChain && !isGhost;
  upperBody.add(chainGroup);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.83;
  const headMesh = new THREE.Mesh(G.head, matSkin);
  headGroup.add(headMesh);

  const noseMesh = new THREE.Mesh(G.nose, matSkin);
  noseMesh.position.set(0, -0.008, 0.152);
  headGroup.add(noseMesh);

  const matSclera = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.25 });
  const matIris = new THREE.MeshStandardMaterial({ color: 0x26150b, roughness: 0.2 });
  const matPupil = new THREE.MeshBasicMaterial({ color: 0x050404 });
  [-1, 1].forEach((s) => {
    const sc = new THREE.Mesh(G.sclera, matSclera); sc.position.set(s * 0.051, 0.020, 0.136); headGroup.add(sc);
    const ir = new THREE.Mesh(G.iris, matIris); ir.position.set(s * 0.051, 0.020, 0.145); headGroup.add(ir);
    const pu = new THREE.Mesh(G.pupil, matPupil); pu.position.set(s * 0.051, 0.020, 0.148); headGroup.add(pu);
    const lid = new THREE.Mesh(G.eyelid, matSkin); lid.position.set(s * 0.051, 0.022, 0.141); lid.rotation.x = 0.25; headGroup.add(lid);
    const brow = new THREE.Mesh(G.eyebrow, matHair); brow.position.set(s * 0.051, 0.048, 0.148); brow.rotation.z = -s * 0.08; headGroup.add(brow);
    const ear = new THREE.Mesh(G.ear, matSkin); ear.position.set(s * 0.140, 0.002, -0.008); ear.rotation.y = s * 0.25; headGroup.add(ear);
  });

  const uLip = new THREE.Mesh(G.upperLip, matLip); uLip.position.set(0, -0.068, 0.139);
  const lLip = new THREE.Mesh(G.lowerLip, matLip); lLip.position.set(0, -0.075, 0.138);
  headGroup.add(uLip, lLip);

  const bracesGroup = new THREE.Group();
  const teeth = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.3 }));
  teeth.scale.set(1.1, 0.28, 0.45); teeth.position.set(0, -0.071, 0.138);
  bracesGroup.add(teeth);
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
  facialHair.jawTrim.position.set(0, -0.032, 0.012);
  Object.values(facialHair).forEach((m) => { m.visible = false; headGroup.add(m); });

  const glassesGroup = new THREE.Group();
  const matFrame = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.3, metalness: 0.6 });
  [-1, 1].forEach((s) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.003, 5, 12), matFrame);
    rim.position.set(s * 0.048, 0.020, 0.160);
    glassesGroup.add(rim);
  });
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.022, 5), matFrame);
  bridge.rotation.z = Math.PI / 2; bridge.position.set(0, 0.022, 0.162);
  glassesGroup.add(bridge);
  glassesGroup.visible = false;
  headGroup.add(glassesGroup);

  const hairStyles = buildHairStyles(matHair);
  Object.values(hairStyles).forEach((g) => { g.visible = false; headGroup.add(g); });
  upperBody.add(headGroup);

  // Arms
  let watchMesh = null;
  const sleeveRefs = { long: [], threeQuarter: [] };
  function buildArm(sideX, isLeft) {
    const armGroup = new THREE.Group();
    armGroup.position.set(sideX, 0.53, 0);
    const deltoid = new THREE.Mesh(G.deltoidCap, matShirt);
    const upperArm = new THREE.Mesh(G.upperArm, matShirt);
    armGroup.add(deltoid, upperArm);

    const elbowGroup = new THREE.Group();
    elbowGroup.position.y = -0.26;
    armGroup.add(elbowGroup);

    const elbow = new THREE.Mesh(G.elbowJoint, matSkin);
    const forearm = new THREE.Mesh(G.forearm, matSkin);
    const sLong = new THREE.Mesh(G.forearmSleeveLong, matShirt);
    const sThreeQ = new THREE.Mesh(G.forearmSleeveThreeQ, matShirt);
    sLong.visible = false; sThreeQ.visible = false;
    sleeveRefs.long.push(sLong); sleeveRefs.threeQuarter.push(sThreeQ);

    const handGroup = new THREE.Group();
    handGroup.position.y = -0.26;
    const palm = new THREE.Mesh(G.palm, matSkin);
    const fingers = new THREE.Mesh(G.fingersCluster, matSkin);
    fingers.position.set(0, -0.042, 0.006);
    const thumb = new THREE.Mesh(G.thumb, matSkin);
    thumb.position.set(isLeft ? 0.022 : -0.022, -0.015, 0.026);
    thumb.rotation.x = 0.35;
    handGroup.add(palm, fingers, thumb);

    if (isLeft) {
      watchMesh = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.007, 5, 10), matGear);
      watchMesh.rotation.x = Math.PI / 2; watchMesh.position.y = -0.22; watchMesh.visible = false;
      elbowGroup.add(watchMesh);
    }

    elbowGroup.add(elbow, forearm, sLong, sThreeQ, handGroup);
    upperBody.add(armGroup);
    armGroup.elbow = elbowGroup;
    return armGroup;
  }
  const leftArm = buildArm(-0.295, true);
  const rightArm = buildArm(0.295, false);

  // Legs
  function buildLeg(sideX) {
    const legGroup = new THREE.Group();
    legGroup.position.set(sideX, 0.86, 0);
    const thigh = new THREE.Mesh(G.thigh, matPant);
    legGroup.add(thigh);

    const kneeGroup = new THREE.Group();
    kneeGroup.position.y = -0.40;
    legGroup.add(kneeGroup);

    const knee = new THREE.Mesh(G.kneeJoint, matPant);
    const shin = new THREE.Mesh(G.shin, matPant);
    const shoe = new THREE.Mesh(G.shoeUpper, matShoe);
    shoe.position.set(0, -0.422, 0.025);
    const sole = new THREE.Mesh(G.shoeSole, matSole);
    sole.position.set(0, -0.440, 0.025);

    kneeGroup.add(knee, shin, shoe, sole);
    root.add(legGroup);
    legGroup.knee = kneeGroup;
    return legGroup;
  }
  const leftLeg = buildLeg(-0.125);
  const rightLeg = buildLeg(0.125);

  const tagSprite = options.label
    ? createNameSprite(
        options.label,
        isFaculty ? "rgba(120,24,24,0.92)" : "rgba(23,18,12,0.9)",
        isFaculty ? "#ffffff" : "#ffd27a"
      )
    : null;
  if (tagSprite) root.add(tagSprite);

  const ch = {
    root, pelvis, belt, upperBody, torso, head: headGroup, tagSprite,
    leftArm, rightArm, leftLeg, rightLeg,
    isFaculty,
    role,
    activeState: "idle",
    _walkPhase: options.walkPhase || 0,
    setAnimState(state) { this.activeState = state; },
    _parts: {
      matShirt, matPant, matSkin, matHair, matShoe, matLip,
      hairStyles, facialHair, bracesGroup, glassesGroup,
      backpackGroup, idCardGroup, chainGroup, watchMesh, sleeveRefs,
      sareeDrapeMesh
    }
  };

  if (!isGhost) {
    paintCharacter(ch, profile);
  }
  return ch;
}

function animateAnatomicalNPC(ch, nowSec) {
  if (!ch || !ch.root || !ch.root.visible) return;
  const st = ch.activeState || "idle";
  const moving = st === "walk" || st === "run" || st === "crouchWalk";
  const phase = ch._walkPhase || 0;
  const rate = st === "run" ? 12.5 : st === "crouchWalk" ? 5.8 : (ch.role === "teacher" ? 6.2 : 7.8);
  const legAmp = st === "run" ? 0.72 : st === "crouchWalk" ? 0.34 : (ch.role === "teacher" ? 0.22 : 0.52);
  const armAmp = st === "run" ? 0.85 : st === "crouchWalk" ? 0.36 : (ch.role === "teacher" ? 0.26 : 0.62);
  const t = nowSec * rate + phase;

  if (moving) {
    const s = Math.sin(t);
    const c = Math.cos(t);
    ch.leftLeg.rotation.x = s * legAmp;
    ch.rightLeg.rotation.x = -s * legAmp;
    if (ch.leftLeg.knee) ch.leftLeg.knee.rotation.x = Math.max(0, -c * legAmp * 0.75);
    if (ch.rightLeg.knee) ch.rightLeg.knee.rotation.x = Math.max(0, c * legAmp * 0.75);

    ch.leftArm.rotation.x = -s * armAmp;
    ch.rightArm.rotation.x = s * armAmp;
    ch.leftArm.rotation.z = 0.08 + Math.max(0, -s) * 0.12;
    ch.rightArm.rotation.z = -0.08 - Math.max(0, s) * 0.12;
    if (ch.leftArm.elbow) ch.leftArm.elbow.rotation.x = -0.22 - Math.max(0, -s) * 0.35;
    if (ch.rightArm.elbow) ch.rightArm.elbow.rotation.x = -0.22 - Math.max(0, s) * 0.35;

    if (ch.upperBody) {
      ch.upperBody.position.y = 0.90 + Math.abs(c) * (st === "run" ? 0.06 : 0.035);
      ch.upperBody.rotation.y = s * 0.08;
    }
    if (ch.pelvis) ch.pelvis.rotation.z = c * 0.03;
    if (ch._parts && ch._parts.sareeDrapeMesh && ch._parts.sareeDrapeMesh.visible) {
      ch._parts.sareeDrapeMesh.rotation.z = c * 0.025;
      ch._parts.sareeDrapeMesh.rotation.x = Math.abs(s) * 0.03;
    }
  } else {
    ch.leftLeg.rotation.x = 0;
    ch.rightLeg.rotation.x = 0;
    if (ch.leftLeg.knee) ch.leftLeg.knee.rotation.x = 0;
    if (ch.rightLeg.knee) ch.rightLeg.knee.rotation.x = 0;
    ch.leftArm.rotation.x = Math.sin(nowSec * 2.0 + phase) * 0.05;
    ch.rightArm.rotation.x = -Math.sin(nowSec * 2.0 + phase) * 0.05;
    ch.leftArm.rotation.z = 0.06;
    ch.rightArm.rotation.z = -0.06;
    if (ch.upperBody) {
      ch.upperBody.position.y = 0.90 + Math.sin(nowSec * 2.0 + phase) * 0.012;
      ch.upperBody.rotation.y = 0;
    }
    if (ch.pelvis) ch.pelvis.rotation.z = 0;
    if (ch._parts && ch._parts.sareeDrapeMesh) {
      ch._parts.sareeDrapeMesh.rotation.z = 0;
      ch._parts.sareeDrapeMesh.rotation.x = 0;
    }
  }
  if (ch.teaching) {
    ch.rightArm.rotation.x = -0.45 + Math.sin(nowSec * 1.8) * 0.28;
    ch.head.rotation.x = Math.sin(nowSec * 0.8) * 0.035;
  }
}

async function preloadFBXAssets() {
  if (FBX_ASSETS.loaded) return FBX_ASSETS;
  if (typeof THREE.FBXLoader === "undefined") {
    FBX_ASSETS.loaded = true;
    return FBX_ASSETS;
  }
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
  const pickClip = (obj) =>
    (obj && obj.animations && obj.animations[0])
      ? normalizeMixamoClip(obj.animations[0], studentBoneMap)
      : null;

  FBX_ASSETS.anims.idle =
    pickClip(idle) ||
    (student && student.animations && student.animations[0]
      ? normalizeMixamoClip(student.animations[0], studentBoneMap)
      : null);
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
    hips: find("hips"),
    spine: find("spine"),
    leftArm: find("leftarm"),
    rightArm: find("rightarm"),
    leftForeArm: find("leftforearm"),
    rightForeArm: find("rightforearm"),
    leftUpLeg: find("leftupleg"),
    rightUpLeg: find("rightupleg"),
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
  restore(refs.leftArm, Math.sin(t) * amp * 0.45, 0.95 + Math.sin(t * 0.5) * 0.04);
  restore(refs.rightArm, -Math.sin(t) * amp * 0.45, -0.95 - Math.sin(t * 0.5) * 0.04);
  restore(refs.leftForeArm, -Math.max(0.25, 0.65 + Math.sin(t) * amp * 0.35), 0);
  restore(refs.rightForeArm, -Math.max(0.25, 0.65 - Math.sin(t) * amp * 0.35), 0);
  restore(refs.leftUpLeg, -Math.sin(t) * amp - crouchOffset, 0);
  restore(refs.rightUpLeg, Math.sin(t) * amp - crouchOffset, 0);
  restore(refs.leftLeg, -Math.max(0, Math.cos(t) * amp * 0.6) - crouchOffset * 0.6, 0);
  restore(refs.rightLeg, -Math.max(0, -Math.cos(t) * amp * 0.6) - crouchOffset * 0.6, 0);
}

// Preserved FBX player connection
function attachPlayerFBX(scene) {
  const root = new THREE.Group();
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 16),
    new THREE.MeshBasicMaterial({
      color: 0x0a0705, transparent: true, opacity: 0.36, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.08;
  root.add(contactShadow);

  const src = FBX_ASSETS.models.student;
  let mixer = null;
  const actions = {};
  let meshGroup = null;
  let hasRealMesh = false;

  if (src) {
    meshGroup = safeCloneFBX(src);
    meshGroup.traverse((child) => {
      if (child.isMesh) {
        hasRealMesh = true;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    if (hasRealMesh) {
      meshGroup.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(meshGroup);
      const rawH = box.max.y - box.min.y;
      const s = rawH > 20 ? (1.78 / rawH) : (rawH > 0.05 && rawH < 0.5 ? (1.78 / rawH) : 0.01);
      meshGroup.scale.setScalar(s);
      meshGroup.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(meshGroup);
      if (isFinite(box2.min.y)) meshGroup.position.y -= box2.min.y;
      root.add(meshGroup);

      const boneMap = collectBoneMap(meshGroup);
      mixer = new THREE.AnimationMixer(meshGroup);
      const animKeys = ["idle", "walk", "run", "jump", "crouchIdle", "crouchWalk"];
      animKeys.forEach((k) => {
        const rawClip = FBX_ASSETS.anims[k];
        if (rawClip) {
          const clip = normalizeMixamoClip(rawClip, boneMap);
          if (clip) {
            const act = mixer.clipAction(clip);
            act.enabled = true;
            act.paused = false;
            if (k === "jump") {
              act.setLoop(THREE.LoopOnce, 1);
              act.clampWhenFinished = true;
            } else {
              act.setLoop(THREE.LoopRepeat, Infinity);
            }
            act.setEffectiveTimeScale(1);
            actions[k] = act;
          }
        }
      });
      if (actions.idle) actions.idle.reset().setEffectiveWeight(1).play();
      else if (actions.walk) actions.walk.reset().setEffectiveWeight(1).play();
      allMixers.push(mixer);
    }
  }

  if (!hasRealMesh) {
    return createAnatomicalNPC({
      profile: {
        role: "student",
        skinTone: 0xb87c56,
        hairStyle: "wavyMessy",
        shirtColor: 0x36312e,
        shirtPattern: "darkCheckered",
        pantColor: 0x1f2126,
        pantPattern: "fadedBlack",
        hasBackpack: true,
        hasBraces: true
      }
    });
  }

  const playerLabel = (typeof getDisplayName === "function") ? getDisplayName() : "Player";
  const playerTag = createNameSprite(playerLabel, "rgba(23,18,12,0.9)", "#ffd27a");
  root.add(playerTag);
  scene.add(root);
  const refs = indexBones(meshGroup);
  const baseQuats = new Map();
  if (meshGroup) {
    meshGroup.traverse((d) => { if (d.isBone) baseQuats.set(d.uuid, d.quaternion.clone()); });
  }

  const ch = {
    root,
    meshGroup,
    mixer,
    actions,
    activeState: "idle",
    isFaculty: false,
    setAnimState(state) {
      const nextAct = this.actions[state] || this.actions.idle;
      const prevAct = this.actions[this.activeState];
      if (nextAct && (!nextAct.isRunning() || this.activeState !== state || state === "jump")) {
        nextAct.enabled = true;
        nextAct.paused = false;
        nextAct.setEffectiveTimeScale(1);
        if (prevAct && prevAct !== nextAct) {
          prevAct.enabled = true;
          nextAct.reset().setEffectiveWeight(1).play();
          prevAct.crossFadeTo(nextAct, 0.16, false);
        } else {
          nextAct.reset().setEffectiveWeight(1).play();
        }
      }
      this.activeState = state;
    }
  };

  if (refs && refs.hips) {
    fallbackTargets.push({ ch, refs, baseQuats, hips: refs.hips });
  }
  return ch;
}

function updateCharacterMixers(dt) {
  const nowSec = performance.now() * 0.001;
  for (let i = 0; i < allMixers.length; i++) allMixers[i].update(dt);
  for (let i = 0; i < fallbackTargets.length; i++) {
    const entry = fallbackTargets[i];
    const activeAct = entry.ch.actions ? entry.ch.actions[entry.ch.activeState] : null;
    const base = entry.baseQuats.get(entry.hips.uuid);
    const mixerMoved = base ? entry.hips.quaternion.angleTo(base) > 0.012 : false;
    if (!activeAct || !mixerMoved) applyBoneFallback(entry, nowSec);
  }
  for (let i = 0; i < animatedHumanNPCs.length; i++) {
    animateAnatomicalNPC(animatedHumanNPCs[i], nowSec);
  }
  if (playerChar && playerChar.meshGroup) {
    const st = playerChar.activeState || "idle";
    const targetOffsetY = (st === "crouchIdle") ? -0.38 : (st === "crouchWalk" ? -0.22 : 0);
    if (playerChar._baseMeshY === undefined) {
      playerChar._baseMeshY = playerChar.meshGroup.position.y;
    }
    const desiredY = playerChar._baseMeshY + targetOffsetY;
    playerChar.meshGroup.position.y += (desiredY - playerChar.meshGroup.position.y) * Math.min(1, dt * 12);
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
    scene.add(npc.root);
    animatedHumanNPCs.push(npc);
    squadNPCs.push({ ...npc, name: f.name, homeX: f.x, homeZ: f.z, busyTimer: 0 });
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
    { name: "Lijo", x1: 23, z1: -8, x2: 23, z2: 10, y: 0, speed: 2.2, range: 8.0 },
    { name: "Namya", x1: -19, z1: -10, x2: -19, z2: 8, y: 0, speed: 2.1, range: 8.0 },
    { name: "Viswajith S", x1: -10, z1: 16, x2: 14, z2: 16, y: 0, speed: 2.5, range: 9.0 }
  ];
  patrolList.forEach((p, idx) => {
    const profile = NPC_PROFILES[p.name] || NPC_PROFILES["Lijo"];
    const npc = createAnatomicalNPC({ profile, label: p.name, walkPhase: idx * 1.35 + 0.5 });
    npc.root.position.set(p.x1, p.y, p.z1);
    const cone = new THREE.Mesh(
      new THREE.RingGeometry(0.4, p.range, 16, 1, -Math.PI / 6, Math.PI / 3),
      new THREE.MeshBasicMaterial({
        color: 0xe63946, transparent: true, opacity: 0.24, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
      })
    );
    cone.rotation.x = -Math.PI / 2;
    cone.rotation.z = -Math.PI / 2;
    cone.position.y = 0.095;
    npc.root.add(cone);
    scene.add(npc.root);
    animatedHumanNPCs.push(npc);
    facultyNPCs.push({ ...npc, ...p, baseSpeed: p.speed, targetEnd: true, distractedTimer: 0 });
  });

  if (typeof CAST !== "undefined") {
    CAST.forEach(([name, , color], i) => {
      const profile = NPC_PROFILES[name] || {
        role: "npcStudent",
        skinTone: [0xc18760, 0xa66c49, 0xcf9a74][i % 3],
        hairStyle: "wavyMessy",
        shirtColor: color || 0x457b9d,
        shirtPattern: "solid",
        pantColor: 0x1a1e24,
        pantPattern: "darkTrouser",
        hasBackpack: true,
        hasIdCard: true
      };
      const npc = createAnatomicalNPC({ profile, label: name, walkPhase: i * 0.9 });
      npc.root.position.set(-7 + i * 2.8, 0, -3);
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
  const bScale = look.buildScale || 1.0;
  const hScale = look.heightScale || 1.0;
  ch.root.scale.set(bScale, hScale, bScale);

  const p = ch._parts;
  if (!p) return;

  const skinHex = look.skinTone || look.skin || 0xc68a62;
  const hasStubble = look.beardStyle === "stubble";
  p.matSkin.map = getSkinTexture(skinHex, hasStubble, !!look.hasScar);
  p.matSkin.needsUpdate = true;

  const sk = hexToRgb(skinHex);
  const isTeacher = look.role === "teacher" || ch.role === "teacher";
  p.matLip.color.setRGB(
    Math.min(1, (sk.r * (isTeacher ? 0.78 : 0.68)) / 255),
    Math.min(1, (sk.g * (isTeacher ? 0.46 : 0.48)) / 255),
    Math.min(1, (sk.b * (isTeacher ? 0.52 : 0.48)) / 255)
  );

  const shirtHex = look.shirtColor || look.shirt || 0xe8dfc8;
  p.matShirt.map = getShirtTexture(look.shirtPattern || "solid", shirtHex, look.collarStyle || "open", {
    pallu: look.sareePalluColor,
    border: look.sareeBorderColor
  });
  p.matShirt.bumpMap = getSharedBumpMap(look.shirtPattern === "corduroy" ? "corduroy" : "fabric");
  p.matShirt.bumpScale = look.shirtPattern === "corduroy" ? 0.022 : 0.012;
  p.matShirt.needsUpdate = true;

  const pantHex = look.pantColor || look.pant || 0x1e2229;
  p.matPant.map = getPantTexture(look.pantPattern || "darkTrouser", pantHex);
  p.matPant.needsUpdate = true;

  p.matHair.color.setHex(look.hairColor || 0x141210);
  Object.keys(p.hairStyles).forEach((k) => {
    p.hairStyles[k].visible = (k === look.hairStyle);
  });

  p.facialHair.mustacheThin.visible = (look.mustache === "thin");
  p.facialHair.mustacheThick.visible = (look.mustache === "medium" || look.mustache === "thick");
  p.facialHair.goatee.visible = (look.beardStyle === "goatee");
  p.facialHair.jawTrim.visible = (look.beardStyle === "jawTrim");
  p.bracesGroup.visible = !!look.hasBraces;
  p.glassesGroup.visible = !!look.hasGlasses;

  p.sleeveRefs.long.forEach((m) => { m.visible = (look.sleeveLength === "long"); });
  p.sleeveRefs.threeQuarter.forEach((m) => { m.visible = (look.sleeveLength === "threeQuarter"); });

  p.matShoe.color.setHex(look.shoeColor || 0x1c1e22);
  p.backpackGroup.visible = !!look.hasBackpack && !isTeacher && !(look.role === "sir");
  p.idCardGroup.visible = !!look.hasIdCard;
  p.chainGroup.visible = !!look.hasChain;
  if (p.watchMesh) p.watchMesh.visible = !!look.hasWatch;
  if (p.sareeDrapeMesh) p.sareeDrapeMesh.visible = isTeacher;
  if (ch.pelvis) ch.pelvis.visible = !isTeacher;
  if (ch.belt) ch.belt.visible = !isTeacher;
  if (ch.leftLeg) ch.leftLeg.visible = !isTeacher;
  if (ch.rightLeg) ch.rightLeg.visible = !isTeacher;
}
