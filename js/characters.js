/**
 * CIRCUIT BREAK: GPTC PUNALUR - Organic Sculpted Human Characters, NPCs & Lobby Swap
 * KLM Esports | Version 2.2.0
 */

let playerChar = null;
let ghostChar = null;
let rafeekSirNPC = null;
let missionBeacon = null;
const squadNPCs = [];
const facultyNPCs = [];
const cast = {};

const TEX_CACHE = new Map();
let GEO_CACHE = null;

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

function hexToRgb(hex) {
  return { r: (hex >> 16) & 255, g: (hex >> 8) & 255, b: hex & 255 };
}

function rgbStr(r, g, b, a = 1) {
  return `rgba(${Math.max(0, Math.min(255, r | 0))},${Math.max(0, Math.min(255, g | 0))},${Math.max(0, Math.min(255, b | 0))},${a})`;
}

// Procedural lightweight textures (cached in TEX_CACHE for 4GB RAM Android optimization)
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
        // Skin micro-pores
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

  // Warm cheek/temple subsurface variation
  const grad = ctx.createRadialGradient(64, 58, 10, 64, 64, 64);
  grad.addColorStop(0, rgbStr(r + 12, g + 4, b + 2, 0.35));
  grad.addColorStop(0.7, rgbStr(r, g, b, 0.0));
  grad.addColorStop(1, rgbStr(r - 18, g - 16, b - 14, 0.28));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle organic skin grain
  for (let i = 0; i < 360; i++) {
    const px = (Math.sin(i * 19.7) * 0.5 + 0.5) * 128;
    const py = (Math.cos(i * 31.3) * 0.5 + 0.5) * 128;
    ctx.fillStyle = (i & 1) ? rgbStr(r - 14, g - 12, b - 10, 0.14) : rgbStr(r + 10, g + 7, b + 5, 0.1);
    ctx.fillRect(px, py, 2, 2);
  }
  if (hasStubble) {
    ctx.fillStyle = "rgba(18,14,12,0.20)";
    for (let i = 0; i < 240; i++) {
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

function getShirtTexture(pattern, baseHex, collarStyle) {
  const key = `shirt_${pattern}_${baseHex}_${collarStyle}`;
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  const { r, g, b } = hexToRgb(baseHex);
  ctx.fillStyle = rgbStr(r, g, b);
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven noise
  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = (y & 1) ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.03)";
    ctx.fillRect(0, y, 256, 1.5);
  }

  if (pattern === "darkCheckered") {
    // Adarsh dark brown-charcoal plaid check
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
    // Abin ribbed olive-brown corduroy + dual flap pockets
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
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = (i & 1) ? "rgba(255,255,255,0.09)" : "rgba(40,70,95,0.07)";
      ctx.fillRect((i * 29) % 256, (i * 47) % 256, 8, 1.2);
    }
  } else if (pattern === "greyPattern") {
    // Akshay off-white / light-grey subtle print
    for (let i = 0; i < 160; i++) {
      const px = (Math.sin(i * 13.7) * 0.5 + 0.5) * 256;
      const py = (Math.cos(i * 27.1) * 0.5 + 0.5) * 256;
      ctx.fillStyle = (i % 3 === 0) ? "rgba(78,82,88,0.28)" : "rgba(130,134,140,0.22)";
      ctx.beginPath();
      ctx.ellipse(px, py, 5, 2.6, i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === "blueStripe") {
    // Shreyas crisp sky-blue & white vertical stripes
    for (let x = 0; x < 256; x += 8) {
      ctx.fillStyle = (x % 16 === 0) ? "rgba(246,250,255,0.65)" : "rgba(96,144,178,0.32)";
      ctx.fillRect(x, 0, 4, 256);
    }
  } else if (pattern === "grungePlaid") {
    // Ajayan multicolor flannel overshirt + white Nirvana-style graphic tee center (u = 0.5 -> x = 128)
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
    // Open flannel center revealing white graphic tee (front center x = 104..152)
    ctx.fillStyle = "#f2efe8";
    ctx.fillRect(105, 16, 46, 240);
    ctx.strokeStyle = "rgba(24,20,18,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(105, 16); ctx.lineTo(105, 256); ctx.moveTo(151, 16); ctx.lineTo(151, 256); ctx.stroke();
    // Graphic band + winged silhouette
    ctx.fillStyle = "#c85e2a";
    ctx.fillRect(111, 76, 34, 12);
    ctx.fillStyle = "#2b4d74";
    ctx.fillRect(112, 92, 32, 54);
    ctx.fillStyle = "#dfaa68";
    ctx.beginPath(); ctx.ellipse(128, 118, 6, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(230,190,190,0.85)";
    ctx.beginPath(); ctx.ellipse(119, 112, 6, 3, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(137, 112, 6, 3, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (pattern === "tealStripe") {
    // Haris deep teal with crisp white horizontal pinstripes & bold chest band
    ctx.fillStyle = "rgba(242,246,244,0.84)";
    ctx.fillRect(0, 108, 256, 28);
    for (let y = 0; y < 256; y += 18) {
      ctx.fillStyle = "rgba(235,244,242,0.58)";
      ctx.fillRect(0, y, 256, 2.2);
    }
    ctx.fillStyle = "rgba(110,125,122,0.35)";
    ctx.fillRect(92, 112, 72, 18);
  }

  // Front button placket & collar shadow (front center x = 128)
  if (pattern !== "grungePlaid") {
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(125, 22, 6, 234);
    const startY = collarStyle === "open" ? 86 : 36;
    for (let by = startY; by < 225; by += 34) {
      ctx.fillStyle = "rgba(245,242,235,0.88)";
      ctx.beginPath(); ctx.arc(128, by, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 0.8; ctx.stroke();
    }
    // Left chest pocket
    if (pattern !== "corduroy") {
      ctx.strokeStyle = "rgba(0,0,0,0.18)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(148, 76, 24, 28);
    }
  }

  // Subtle vertical fabric folds
  const foldGrad = ctx.createLinearGradient(0, 160, 0, 256);
  foldGrad.addColorStop(0, "rgba(0,0,0,0)");
  foldGrad.addColorStop(1, "rgba(0,0,0,0.18)");
  ctx.fillStyle = foldGrad;
  ctx.fillRect(0, 160, 256, 96);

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
    for (let i = 0; i < 480; i++) {
      const px = (i * 19) % 128, py = (i * 37) % 128;
      ctx.fillStyle = (i & 1) ? rgbStr(r + 18, g + 18, b + 18, 0.14) : rgbStr(r - 12, g - 12, b - 12, 0.14);
      ctx.fillRect(px, py, 2, 4);
    }
    ctx.strokeStyle = pattern === "blueJeans" ? "rgba(210,160,88,0.45)" : "rgba(60,64,72,0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 128); ctx.stroke();
  } else if (pattern === "creamMundu") {
    for (let y = 0; y < 128; y += 3) {
      ctx.fillStyle = "rgba(180,170,150,0.08)";
      ctx.fillRect(0, y, 128, 1);
    }
    // Traditional kasavu gold stripe near top waist
    ctx.fillStyle = "rgba(212,175,78,0.85)";
    ctx.fillRect(0, 6, 128, 8);
  } else {
    for (let y = 0; y < 128; y += 4) {
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.fillRect(0, y, 128, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  TEX_CACHE.set(key, tex);
  return tex;
}

// Custom lofted BufferGeometry builder (u = 0.5 is exact +Z front center)
function createLoftedGeometry(rings, radialSegs = 20, shapeFn = null) {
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
      const phi = (u - 0.5) * Math.PI * 2; // phi = 0 at u = 0.5 (+Z front)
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

  // 1. Sculpted Torso (y: 0.0 -> 0.62) with V-taper, pectorals, shoulder blades & trapezius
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
  ], 22, (x, y, z, phi) => {
    const front = Math.max(0, Math.cos(phi));
    const back = Math.max(0, -Math.cos(phi));
    // Pectoral chest contour & spinal groove
    if (y > 0.24 && y < 0.52) {
      const chestMask = Math.sin(((y - 0.24) / 0.28) * Math.PI);
      const pecSplit = Math.abs(Math.sin(phi)) > 0.12 ? 1 : 0.45;
      z += front * chestMask * 0.024 * pecSplit;
      z -= back * chestMask * (Math.abs(Math.sin(phi)) < 0.2 ? -0.006 : 0.014);
    }
    // Subtle natural fabric creases at waist
    if (y < 0.22) {
      const crease = Math.sin(phi * 5 + y * 24) * 0.003;
      x *= 1 + crease; z *= 1 + crease;
    }
    return [x, y, z];
  });

  // 2. Sculpted Shirt Collar (open V-lapel ring)
  const collarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.068, 0.53, 0.112),
    new THREE.Vector3(-0.095, 0.61, 0.055),
    new THREE.Vector3(-0.072, 0.645, -0.045),
    new THREE.Vector3(0.0, 0.652, -0.082),
    new THREE.Vector3(0.072, 0.645, -0.045),
    new THREE.Vector3(0.095, 0.61, 0.055),
    new THREE.Vector3(0.068, 0.53, 0.112)
  ]);
  const collar = new THREE.TubeGeometry(collarCurve, 22, 0.022, 8, false);

  // 3. Sculpted Neck
  const neck = createLoftedGeometry([
    { y: 0.60, rx: 0.076, rz: 0.076 },
    { y: 0.66, rx: 0.064, rz: 0.066 },
    { y: 0.74, rx: 0.060, rz: 0.064 },
    { y: 0.79, rx: 0.063, rz: 0.068 }
  ], 14);

  // 4. Sculpted Pelvis & Belt
  const pelvis = createLoftedGeometry([
    { y: 0.76, rx: 0.192, rz: 0.128 },
    { y: 0.82, rx: 0.198, rz: 0.136, cz: -0.008 },
    { y: 0.88, rx: 0.190, rz: 0.130 },
    { y: 0.93, rx: 0.178, rz: 0.120 }
  ], 18);

  const belt = createLoftedGeometry([
    { y: 0.895, rx: 0.184, rz: 0.124 },
    { y: 0.935, rx: 0.182, rz: 0.122 }
  ], 18);

  // 5. Anatomical Head (jawline, cheekbones, eye sockets, cranium)
  const head = new THREE.SphereGeometry(0.158, 24, 20);
  const hp = head.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
    y *= 1.15;
    x *= 0.89;
    z *= 0.98;
    // Narrow lower jaw & shape chin
    if (y < 0.0) {
      const jawT = Math.min(1, -y / 0.18);
      x *= 1 - jawT * 0.34;
      if (z > 0) z += jawT * 0.012 * Math.max(0, 1 - Math.abs(x) / 0.08);
      else z *= 1 - jawT * 0.28;
    }
    // Cheekbone contour
    if (y > -0.045 && y < 0.02 && z > 0.04) {
      const cheekMask = Math.exp(-Math.pow((Math.abs(x) - 0.075) / 0.045, 2));
      z += cheekMask * 0.011;
    }
    // Subtle orbital eye socket indent
    if (y > -0.005 && y < 0.045 && z > 0.08) {
      const eyeMask = Math.exp(-Math.pow((Math.abs(x) - 0.052) / 0.032, 2)) * Math.exp(-Math.pow((y - 0.018) / 0.024, 2));
      z -= eyeMask * 0.014;
    }
    // Brow ridge
    if (y > 0.032 && y < 0.068 && z > 0.08) {
      const browMask = Math.exp(-Math.pow(x / 0.095, 2)) * Math.exp(-Math.pow((y - 0.048) / 0.018, 2));
      z += browMask * 0.010;
    }
    hp.setXYZ(i, x, y, z);
  }
  head.computeVertexNormals();

  // 6. Sculpted Nose (bridge + tip + nostrils)
  const nose = createLoftedGeometry([
    { y: -0.035, rx: 0.018, rz: 0.018, cz: 0.004 },
    { y: -0.022, rx: 0.022, rz: 0.024, cz: 0.012 },
    { y: -0.002, rx: 0.013, rz: 0.018, cz: 0.006 },
    { y: 0.026, rx: 0.010, rz: 0.011, cz: 0.000 }
  ], 10);

  // 7. Sculpted Outer Ear
  const ear = new THREE.SphereGeometry(0.032, 10, 10);
  ear.scale(0.38, 1.05, 0.72);

  // 8. Eyes, Iris, Eyelids, Eyebrows, Lips
  const sclera = new THREE.SphereGeometry(0.019, 10, 8);
  sclera.scale(1.15, 0.76, 0.65);
  const iris = new THREE.SphereGeometry(0.0105, 10, 8);
  iris.scale(1.0, 1.0, 0.45);
  const pupil = new THREE.SphereGeometry(0.0055, 8, 8);
  pupil.scale(1.0, 1.0, 0.45);
  const eyelid = new THREE.TorusGeometry(0.019, 0.0038, 6, 12, Math.PI);
  const eyebrow = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.024, 0.0, 0.0),
      new THREE.Vector3(0.0, 0.006, 0.004),
      new THREE.Vector3(0.024, -0.002, -0.003)
    ]), 8, 0.0045, 5, false
  );
  const upperLip = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.028, -0.002, -0.006),
      new THREE.Vector3(-0.010, 0.003, 0.004),
      new THREE.Vector3(0.0, 0.001, 0.005),
      new THREE.Vector3(0.010, 0.003, 0.004),
      new THREE.Vector3(0.028, -0.002, -0.006)
    ]), 10, 0.0052, 6, false
  );
  const lowerLip = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.024, -0.002, -0.004),
      new THREE.Vector3(0.0, -0.006, 0.004),
      new THREE.Vector3(0.024, -0.002, -0.004)
    ]), 10, 0.0062, 6, false
  );

  // 9. Mustache & Facial Hair Geometries
  const mustacheThin = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.036, -0.005, -0.008),
      new THREE.Vector3(-0.014, 0.002, 0.005),
      new THREE.Vector3(0.0, 0.001, 0.006),
      new THREE.Vector3(0.014, 0.002, 0.005),
      new THREE.Vector3(0.036, -0.005, -0.008)
    ]), 12, 0.0046, 6, false
  );
  const mustacheThick = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.044, -0.010, -0.012),
      new THREE.Vector3(-0.018, 0.003, 0.005),
      new THREE.Vector3(0.0, 0.002, 0.006),
      new THREE.Vector3(0.018, 0.003, 0.005),
      new THREE.Vector3(0.044, -0.010, -0.012)
    ]), 12, 0.0085, 6, false
  );
  const goatee = new THREE.SphereGeometry(0.042, 12, 10);
  goatee.scale(0.92, 0.95, 0.65);

  const jawBeard = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.115, 0.035, 0.005),
      new THREE.Vector3(-0.088, -0.055, 0.078),
      new THREE.Vector3(0.0, -0.095, 0.125),
      new THREE.Vector3(0.088, -0.055, 0.078),
      new THREE.Vector3(0.115, 0.035, 0.005)
    ]), 16, 0.024, 7, false
  );

  // 10. Sculpted Arms, Forearms, Sleeves & Anatomical Hands
  const upperArm = createLoftedGeometry([
    { y: -0.26, rx: 0.054, rz: 0.054 },
    { y: -0.20, rx: 0.062, rz: 0.060 },
    { y: -0.10, rx: 0.066, rz: 0.064 },
    { y: -0.02, rx: 0.068, rz: 0.066 },
    { y: 0.03, rx: 0.062, rz: 0.058 }
  ], 14);
  const deltoidCap = new THREE.SphereGeometry(0.068, 12, 10);
  deltoidCap.scale(1.0, 0.92, 0.96);

  const forearm = createLoftedGeometry([
    { y: -0.25, rx: 0.036, rz: 0.032 },
    { y: -0.17, rx: 0.044, rz: 0.042 },
    { y: -0.08, rx: 0.054, rz: 0.052 },
    { y: 0.00, rx: 0.050, rz: 0.048 }
  ], 12);

  const forearmSleeveLong = createLoftedGeometry([
    { y: -0.225, rx: 0.046, rz: 0.044 },
    { y: -0.14, rx: 0.052, rz: 0.050 },
    { y: -0.02, rx: 0.058, rz: 0.056 },
    { y: 0.01, rx: 0.054, rz: 0.052 }
  ], 12);

  const forearmSleeveThreeQ = createLoftedGeometry([
    { y: -0.135, rx: 0.056, rz: 0.054 },
    { y: -0.07, rx: 0.058, rz: 0.056 },
    { y: 0.01, rx: 0.054, rz: 0.052 }
  ], 12);

  const elbowJoint = new THREE.SphereGeometry(0.048, 10, 8);
  const palm = new THREE.SphereGeometry(0.044, 10, 10);
  palm.scale(0.68, 1.15, 0.95);
  const fingersCluster = new THREE.SphereGeometry(0.036, 10, 8);
  fingersCluster.scale(0.65, 1.25, 0.88);
  const thumb = new THREE.SphereGeometry(0.016, 8, 8);
  thumb.scale(0.8, 1.6, 0.8);

  // 11. Sculpted Legs, Knees, Calves & Contoured Sneakers
  const thigh = createLoftedGeometry([
    { y: -0.40, rx: 0.072, rz: 0.074 },
    { y: -0.28, rx: 0.084, rz: 0.088 },
    { y: -0.14, rx: 0.096, rz: 0.102 },
    { y: 0.00, rx: 0.104, rz: 0.108 }
  ], 14);
  const kneeJoint = new THREE.SphereGeometry(0.070, 12, 10);

  const shin = createLoftedGeometry([
    { y: -0.38, rx: 0.052, rz: 0.056 },
    { y: -0.28, rx: 0.060, rz: 0.068, cz: -0.006 },
    { y: -0.16, rx: 0.072, rz: 0.082, cz: -0.012 }, // Calf muscle contour
    { y: -0.05, rx: 0.072, rz: 0.076 },
    { y: 0.00, rx: 0.068, rz: 0.070 }
  ], 14);

  // Contoured Sneaker (ExtrudeGeometry rounded silhouette + rubber sole)
  const shoeShape = new THREE.Shape();
  shoeShape.moveTo(-0.07, 0.0);
  shoeShape.lineTo(0.11, 0.0);
  shoeShape.quadraticCurveTo(0.15, 0.005, 0.152, 0.032);
  shoeShape.quadraticCurveTo(0.135, 0.056, 0.065, 0.068);
  shoeShape.quadraticCurveTo(0.015, 0.092, -0.045, 0.090);
  shoeShape.quadraticCurveTo(-0.092, 0.088, -0.098, 0.038);
  shoeShape.quadraticCurveTo(-0.096, 0.0, -0.07, 0.0);

  const shoeUpper = new THREE.ExtrudeGeometry(shoeShape, {
    depth: 0.106,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 3
  });
  shoeUpper.translate(0, 0, -0.053);
  shoeUpper.rotateY(-Math.PI / 2); // Align toe to +Z

  const soleShape = new THREE.Shape();
  soleShape.moveTo(-0.085, 0.0);
  soleShape.lineTo(0.145, 0.0);
  soleShape.quadraticCurveTo(0.16, 0.012, 0.15, 0.022);
  soleShape.lineTo(-0.092, 0.022);
  soleShape.closePath();
  const shoeSole = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.114,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.010,
    bevelSegments: 2
  });
  shoeSole.translate(0, 0, -0.057);
  shoeSole.rotateY(-Math.PI / 2);

  // 12. Contoured Backpack (rounded main body + front pocket + curved straps)
  const packShape = new THREE.Shape();
  packShape.moveTo(-0.12, -0.18);
  packShape.quadraticCurveTo(0, -0.21, 0.12, -0.18);
  packShape.quadraticCurveTo(0.16, -0.08, 0.15, 0.12);
  packShape.quadraticCurveTo(0.12, 0.22, 0.0, 0.23);
  packShape.quadraticCurveTo(-0.12, 0.22, -0.15, 0.12);
  packShape.quadraticCurveTo(-0.16, -0.08, -0.12, -0.18);
  const packBody = new THREE.ExtrudeGeometry(packShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 3
  });
  packBody.translate(0, 0, -0.06);

  const packPocket = new THREE.ExtrudeGeometry(packShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2
  });
  packPocket.scale(0.76, 0.56, 1.0);
  packPocket.translate(0, -0.06, -0.085);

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
  const strapL = new THREE.TubeGeometry(strapCurveL, 18, 0.018, 6, false);
  const strapR = new THREE.TubeGeometry(strapCurveR, 18, 0.018, 6, false);

  GEO_CACHE = {
    torso, collar, neck, pelvis, belt, head, nose, ear,
    sclera, iris, pupil, eyelid, eyebrow, upperLip, lowerLip,
    mustacheThin, mustacheThick, goatee, jawBeard,
    upperArm, deltoidCap, forearm, forearmSleeveLong, forearmSleeveThreeQ, elbowJoint, palm, fingersCluster, thumb,
    thigh, kneeJoint, shin, shoeUpper, shoeSole,
    packBody, packPocket, strapL, strapR
  };
  return GEO_CACHE;
}

// Sculpted, non-helmet hair silhouettes
function buildHairStyles(matHair) {
  const styles = {};
  const addClump = (grp, rx, ry, rz, x, y, z, rotX = 0, rotZ = 0) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), matHair);
    m.scale.set(rx, ry, rz);
    m.position.set(x, y, z);
    m.rotation.set(rotX, 0, rotZ);
    grp.add(m);
  };
  const addCrownBase = (grp, scaleX = 0.94, scaleY = 1.0, scaleZ = 1.0, yOff = 0.03) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.166, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
    cap.scale.set(scaleX, scaleY, scaleZ);
    cap.position.set(0, yOff, -0.012);
    grp.add(cap);
  };

  // 1. wavyMessy (Adarsh, Sabu, Keshu)
  const wavyMessy = new THREE.Group();
  addCrownBase(wavyMessy, 0.94, 1.05, 1.0, 0.028);
  addClump(wavyMessy, 0.065, 0.042, 0.055, -0.04, 0.165, 0.05, 0.25, 0.2);
  addClump(wavyMessy, 0.068, 0.045, 0.058, 0.03, 0.17, 0.06, 0.28, -0.15);
  addClump(wavyMessy, 0.048, 0.032, 0.042, -0.055, 0.125, 0.115, 0.35, 0.35);
  addClump(wavyMessy, 0.050, 0.034, 0.042, 0.045, 0.132, 0.115, 0.32, -0.28);
  addClump(wavyMessy, 0.044, 0.062, 0.065, -0.128, 0.06, -0.02);
  addClump(wavyMessy, 0.044, 0.062, 0.065, 0.128, 0.06, -0.02);
  addClump(wavyMessy, 0.115, 0.085, 0.065, 0, 0.05, -0.11);
  styles.wavyMessy = wavyMessy;

  // 2. sideSweptThick (Abin)
  const sideSweptThick = new THREE.Group();
  addCrownBase(sideSweptThick, 0.95, 1.08, 1.01, 0.025);
  addClump(sideSweptThick, 0.095, 0.048, 0.072, -0.02, 0.172, 0.04, 0.15, 0.25);
  addClump(sideSweptThick, 0.088, 0.044, 0.068, 0.055, 0.162, 0.055, 0.18, -0.22);
  addClump(sideSweptThick, 0.042, 0.058, 0.062, -0.125, 0.055, -0.01);
  addClump(sideSweptThick, 0.042, 0.058, 0.062, 0.125, 0.055, -0.01);
  addClump(sideSweptThick, 0.112, 0.082, 0.062, 0, 0.052, -0.11);
  styles.sideSweptThick = sideSweptThick;

  // 3. curlyAfro (Bibin Raj)
  const curlyAfro = new THREE.Group();
  addCrownBase(curlyAfro, 1.02, 1.15, 1.08, 0.025);
  const afroPts = [
    [0, 0.195, 0.02, 0.085], [-0.07, 0.175, 0.04, 0.07], [0.07, 0.175, 0.04, 0.07],
    [-0.11, 0.12, 0.01, 0.068], [0.11, 0.12, 0.01, 0.068], [-0.05, 0.15, 0.10, 0.062],
    [0.05, 0.15, 0.10, 0.062], [0, 0.15, -0.10, 0.085], [-0.08, 0.09, -0.11, 0.072],
    [0.08, 0.09, -0.11, 0.072], [-0.12, 0.06, -0.06, 0.062], [0.12, 0.06, -0.06, 0.062]
  ];
  afroPts.forEach(([x, y, z, r]) => addClump(curlyAfro, r, r * 0.85, r, x, y, z));
  styles.curlyAfro = curlyAfro;

  // 4. taperFade (Muhammed Ishaque)
  const taperFade = new THREE.Group();
  addCrownBase(taperFade, 0.90, 0.98, 0.96, 0.038);
  addClump(taperFade, 0.088, 0.045, 0.075, 0, 0.168, 0.055, 0.28);
  addClump(taperFade, 0.062, 0.038, 0.055, -0.055, 0.152, 0.085, 0.35, 0.22);
  addClump(taperFade, 0.062, 0.038, 0.055, 0.055, 0.152, 0.085, 0.35, -0.22);
  addClump(taperFade, 0.098, 0.068, 0.052, 0, 0.065, -0.115);
  styles.taperFade = taperFade;

  // 5. shortCurly (Akshay)
  const shortCurly = new THREE.Group();
  addCrownBase(shortCurly, 0.94, 1.02, 1.0, 0.03);
  [[-0.06, 0.165, 0.05], [0, 0.175, 0.06], [0.06, 0.165, 0.05], [-0.08, 0.135, -0.02], [0.08, 0.135, -0.02], [0, 0.14, -0.09]].forEach(([x, y, z]) => {
    addClump(shortCurly, 0.055, 0.04, 0.055, x, y, z);
  });
  addClump(shortCurly, 0.11, 0.078, 0.055, 0, 0.055, -0.112);
  styles.shortCurly = shortCurly;

  // 6. shortWavy (Shreyas, Haris)
  const shortWavy = new THREE.Group();
  addCrownBase(shortWavy, 0.94, 1.04, 1.0, 0.028);
  addClump(shortWavy, 0.078, 0.042, 0.068, -0.025, 0.17, 0.045, 0.18, 0.15);
  addClump(shortWavy, 0.075, 0.042, 0.065, 0.045, 0.164, 0.055, 0.2, -0.2);
  addClump(shortWavy, 0.042, 0.056, 0.06, -0.124, 0.062, -0.02);
  addClump(shortWavy, 0.042, 0.056, 0.06, 0.124, 0.062, -0.02);
  addClump(shortWavy, 0.112, 0.08, 0.06, 0, 0.052, -0.112);
  styles.shortWavy = shortWavy;

  // 7. sideSweptNeat (Aliyar)
  const sideSweptNeat = new THREE.Group();
  addCrownBase(sideSweptNeat, 0.93, 1.03, 0.98, 0.03);
  addClump(sideSweptNeat, 0.086, 0.044, 0.065, 0.015, 0.172, 0.035, 0.05, -0.15);
  addClump(sideSweptNeat, 0.065, 0.036, 0.055, -0.05, 0.158, 0.045, 0.12, 0.2);
  addClump(sideSweptNeat, 0.038, 0.054, 0.055, -0.122, 0.058, -0.015);
  addClump(sideSweptNeat, 0.038, 0.054, 0.055, 0.122, 0.058, -0.015);
  addClump(sideSweptNeat, 0.108, 0.075, 0.055, 0, 0.055, -0.11);
  styles.sideSweptNeat = sideSweptNeat;

  // 8. curtains (Ajayan - middle-parted flowing waves)
  const curtains = new THREE.Group();
  addCrownBase(curtains, 0.96, 1.06, 1.02, 0.026);
  addClump(curtains, 0.068, 0.048, 0.085, -0.078, 0.145, 0.045, 0.2, 0.35);
  addClump(curtains, 0.068, 0.048, 0.085, 0.078, 0.145, 0.045, 0.2, -0.35);
  addClump(curtains, 0.046, 0.075, 0.072, -0.135, 0.055, 0.01, 0.15, 0.18);
  addClump(curtains, 0.046, 0.075, 0.072, 0.135, 0.055, 0.01, 0.15, -0.18);
  addClump(curtains, 0.122, 0.105, 0.068, 0, 0.025, -0.115);
  styles.curtains = curtains;

  return styles;
}

// Legacy/Default Faculty Character Builder (Kept untouched per specification)
function createFacultyCharacter(scene, options) {
  const { shirtColor, pantColor, skinColor = 0xc9926b, label = "", hasBackpack = false } = options;
  const root = new THREE.Group();
  const matShirt = new THREE.MeshLambertMaterial({ color: shirtColor });
  const matPant = new THREE.MeshLambertMaterial({ color: pantColor });
  const matSkin = new THREE.MeshLambertMaterial({ color: skinColor });
  const matHair = new THREE.MeshLambertMaterial({ color: 0x161310 });
  const matShoe = new THREE.MeshLambertMaterial({ color: 0x181a1f });
  const matGear = new THREE.MeshLambertMaterial({ color: 0x26292e });
  const matPack = new THREE.MeshLambertMaterial({ color: 0x3b4238 });

  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 16),
    new THREE.MeshBasicMaterial({ color: 0x0a0705, transparent: true, opacity: 0.36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
  );
  contactShadow.rotation.x = -Math.PI / 2; contactShadow.position.y = 0.08; root.add(contactShadow);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.16, 14), matPant);
  pelvis.scale.set(1.16, 1.0, 0.76); pelvis.position.y = 0.86; root.add(pelvis);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.196, 0.196, 0.055, 14), matGear);
  belt.scale.set(1.17, 1.0, 0.78); belt.position.y = 0.92; root.add(belt);

  const upperBody = new THREE.Group(); upperBody.position.y = 0.90; root.add(upperBody);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.188, 0.58, 16), matShirt);
  torso.scale.set(1.22, 1.0, 0.74); torso.position.y = 0.29; upperBody.add(torso);
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.255, 16, 12), matShirt);
  shoulders.scale.set(1.25, 0.52, 0.76); shoulders.position.y = 0.56; upperBody.add(shoulders);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.06, 14), matShirt);
  collar.position.y = 0.60; upperBody.add(collar);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.084, 0.12, 12), matSkin);
  neck.position.y = 0.66; upperBody.add(neck);

  if (hasBackpack) {
    const packMain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.16), matPack);
    packMain.position.set(0, 0.34, -0.20);
    const packTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.14), matGear);
    packTop.position.set(0, 0.56, -0.19);
    upperBody.add(packMain, packTop);
    const strapMat = new THREE.MeshLambertMaterial({ color: 0x22262a });
    [-0.17, 0.17].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.4, 0.02), strapMat);
      strap.position.set(sx, 0.37, 0.175);
      upperBody.add(strap);
    });
  }

  const headGroup = new THREE.Group(); headGroup.position.y = 0.83;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.168, 18, 16), matSkin);
  head.scale.set(0.90, 1.10, 0.96); headGroup.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.178, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
  hair.scale.set(0.93, 1.06, 0.99); hair.position.set(0, 0.025, -0.012); headGroup.add(hair);
  const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.05, 0.07), matHair);
  fringe.position.set(0, 0.15, 0.105); fringe.rotation.x = 0.25; headGroup.add(fringe);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.06, 8), matSkin);
  nose.position.set(0, -0.015, 0.165); headGroup.add(nose);

  const eyeGeo = new THREE.SphereGeometry(0.019, 8, 8);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(s * 0.055, 0.018, 0.152);
    headGroup.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), matHair);
    brow.position.set(s * 0.055, 0.052, 0.154);
    headGroup.add(brow);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), matSkin);
    ear.scale.set(0.5, 1, 0.7); ear.position.set(s * 0.152, 0, 0);
    headGroup.add(ear);
  });
  upperBody.add(headGroup);

  function buildArm(sideX) {
    const armGroup = new THREE.Group(); armGroup.position.set(sideX, 0.53, 0);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.26, 12), matShirt);
    upperArm.position.y = -0.13; armGroup.add(upperArm);
    const elbowGroup = new THREE.Group(); elbowGroup.position.y = -0.26; armGroup.add(elbowGroup);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.25, 12), matSkin);
    forearm.position.y = -0.125;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), matSkin);
    hand.scale.set(0.85, 1.15, 0.75); hand.position.y = -0.26;
    elbowGroup.add(forearm, hand); upperBody.add(armGroup);
    armGroup.elbow = elbowGroup;
    return armGroup;
  }
  const leftArm = buildArm(-0.33);
  const rightArm = buildArm(0.33);

  function buildLeg(sideX) {
    const legGroup = new THREE.Group(); legGroup.position.set(sideX, 0.86, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.082, 0.40, 12), matPant);
    thigh.position.y = -0.20; legGroup.add(thigh);
    const kneeGroup = new THREE.Group(); kneeGroup.position.y = -0.40; legGroup.add(kneeGroup);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.080, 0.066, 0.38, 12), matPant);
    shin.position.y = -0.19;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.085, 0.26), matShoe);
    shoe.position.set(0, -0.40, 0.045);
    kneeGroup.add(shin, shoe); root.add(legGroup);
    legGroup.knee = kneeGroup;
    return legGroup;
  }
  const leftLeg = buildLeg(-0.125);
  const rightLeg = buildLeg(0.125);

  const tagSprite = label ? createNameSprite(label, "rgba(120,24,24,0.92)", "#ffffff") : null;
  if (tagSprite) root.add(tagSprite);
  scene.add(root);
  return { root, pelvis, belt, upperBody, torso, head: headGroup, leftArm, rightArm, leftLeg, rightLeg, tagSprite, isFaculty: true };
}

// Organic Sculpted Human Character Builder
function createHumanCharacter(scene, options) {
  if (options && options.isFaculty) {
    return createFacultyCharacter(scene, options);
  }

  const profile = options.profile || (typeof LOOKS !== "undefined" && LOOKS[options.label]) || {
    skinTone: options.skinColor || 0xb87c56,
    hairStyle: "wavyMessy",
    hairColor: 0x141210,
    mustache: "thin",
    beardStyle: "none",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: options.shirtColor || 0x36312e,
    shirtPattern: "solid",
    collarStyle: "open",
    sleeveLength: "short",
    pantColor: options.pantColor || 0x1f2126,
    pantPattern: "darkTrouser",
    shoeColor: 0x1c1e22,
    heightScale: 1.0,
    buildScale: 1.0,
    hasBackpack: !!options.hasBackpack,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false
  };

  const G = buildOrganicGeometries();
  const root = new THREE.Group();

  const matShirt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.84,
    metalness: 0.02,
    bumpMap: getSharedBumpMap("fabric"),
    bumpScale: 0.012
  });
  const matPant = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.02,
    bumpMap: getSharedBumpMap("fabric"),
    bumpScale: 0.010
  });
  const matSkin = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.56,
    metalness: 0.02,
    bumpMap: getSharedBumpMap("skin"),
    bumpScale: 0.004
  });
  const matHair = new THREE.MeshStandardMaterial({
    color: profile.hairColor || 0x141210,
    roughness: 0.68,
    metalness: 0.05
  });
  const matShoe = new THREE.MeshStandardMaterial({
    color: profile.shoeColor || 0x1c1e22,
    roughness: 0.55,
    metalness: 0.06
  });
  const matSole = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.72 });
  const matGear = new THREE.MeshStandardMaterial({ color: 0x202328, roughness: 0.62 });
  const matPack = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.78 });
  const matLip = new THREE.MeshStandardMaterial({ color: 0x7b453b, roughness: 0.52 });

  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 16),
    new THREE.MeshBasicMaterial({ color: 0x0a0705, transparent: true, opacity: 0.36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
  );
  contactShadow.rotation.x = -Math.PI / 2; contactShadow.position.y = 0.08; root.add(contactShadow);

  const pelvis = new THREE.Mesh(G.pelvis, matPant);
  root.add(pelvis);
  const belt = new THREE.Mesh(G.belt, matGear);
  root.add(belt);

  const upperBody = new THREE.Group();
  upperBody.position.y = 0.90;
  root.add(upperBody);

  const torso = new THREE.Mesh(G.torso, matShirt);
  upperBody.add(torso);
  const collar = new THREE.Mesh(G.collar, matShirt);
  upperBody.add(collar);
  const neck = new THREE.Mesh(G.neck, matSkin);
  upperBody.add(neck);

  // Backpack Group (toggleable in lobby swap)
  const backpackGroup = new THREE.Group();
  const packMain = new THREE.Mesh(G.packBody, matPack);
  packMain.position.set(0, 0.34, -0.19);
  const packFront = new THREE.Mesh(G.packPocket, matGear);
  packFront.position.set(0, 0.34, -0.19);
  const strapL = new THREE.Mesh(G.strapL, matGear);
  const strapR = new THREE.Mesh(G.strapR, matGear);
  backpackGroup.add(packMain, packFront, strapL, strapR);
  upperBody.add(backpackGroup);

  // College ID Card & Lanyard
  const idCardGroup = new THREE.Group();
  const idCard = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.118, 0.008), new THREE.MeshStandardMaterial({ color: 0xf4dc96, roughness: 0.4 }));
  idCard.position.set(0.06, 0.31, 0.154);
  const lanyardMat = new THREE.MeshStandardMaterial({ color: 0x1d4e9e, roughness: 0.65 });
  const lanL = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.06, 0.60, 0.07), new THREE.Vector3(-0.02, 0.47, 0.152), new THREE.Vector3(0.045, 0.37, 0.156)]), 8, 0.008, 5, false), lanyardMat);
  const lanR = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.06, 0.60, 0.07), new THREE.Vector3(0.08, 0.47, 0.152), new THREE.Vector3(0.075, 0.37, 0.156)]), 8, 0.008, 5, false), lanyardMat);
  idCardGroup.add(idCard, lanL, lanR);
  upperBody.add(idCardGroup);

  // Silver Chain Necklace (Haris)
  const chainGroup = new THREE.Group();
  const chainMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.058, 0.62, 0.052),
      new THREE.Vector3(-0.032, 0.56, 0.105),
      new THREE.Vector3(0.0, 0.545, 0.116),
      new THREE.Vector3(0.032, 0.56, 0.105),
      new THREE.Vector3(0.058, 0.62, 0.052)
    ]), 14, 0.0055, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: 0.25, metalness: 0.85 })
  );
  chainGroup.add(chainMesh);
  upperBody.add(chainGroup);

  // Head & Layered Facial Features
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
  const matCatch = new THREE.MeshBasicMaterial({ color: 0xffffff });

  [-1, 1].forEach((s) => {
    // Sclera, Iris, Pupil, Specular Catchlight
    const sc = new THREE.Mesh(G.sclera, matSclera);
    sc.position.set(s * 0.051, 0.020, 0.136);
    headGroup.add(sc);

    const ir = new THREE.Mesh(G.iris, matIris);
    ir.position.set(s * 0.051, 0.020, 0.145);
    headGroup.add(ir);

    const pu = new THREE.Mesh(G.pupil, matPupil);
    pu.position.set(s * 0.051, 0.020, 0.148);
    headGroup.add(pu);

    const ca = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 4, 4), matCatch);
    ca.position.set(s * 0.051 + 0.0035, 0.023, 0.150);
    headGroup.add(ca);

    const lid = new THREE.Mesh(G.eyelid, matSkin);
    lid.position.set(s * 0.051, 0.022, 0.141);
    lid.rotation.x = 0.25;
    headGroup.add(lid);

    const brow = new THREE.Mesh(G.eyebrow, matHair);
    brow.position.set(s * 0.051, 0.048, 0.148);
    brow.rotation.z = -s * 0.08;
    headGroup.add(brow);

    const ear = new THREE.Mesh(G.ear, matSkin);
    ear.position.set(s * 0.140, 0.002, -0.008);
    ear.rotation.y = s * 0.25;
    headGroup.add(ear);
  });

  // Sculpted Lips
  const uLip = new THREE.Mesh(G.upperLip, matLip);
  uLip.position.set(0, -0.068, 0.139);
  const lLip = new THREE.Mesh(G.lowerLip, matLip);
  lLip.position.set(0, -0.075, 0.138);
  headGroup.add(uLip, lLip);

  // Subtle Teeth & Braces (Adarsh)
  const bracesGroup = new THREE.Group();
  const teeth = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 6), new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.3 }));
  teeth.scale.set(1.1, 0.28, 0.45);
  teeth.position.set(0, -0.071, 0.138);
  const braceWire = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0018, 4, 10, Math.PI * 0.7), new THREE.MeshStandardMaterial({ color: 0xc0c8d2, metalness: 0.9, roughness: 0.2 }));
  braceWire.position.set(0, -0.071, 0.136);
  braceWire.rotation.x = Math.PI / 2;
  braceWire.rotation.z = Math.PI * 0.15;
  bracesGroup.add(teeth, braceWire);
  headGroup.add(bracesGroup);

  // Facial Hair Groups (toggleable)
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

  // Glasses Frame (optional)
  const glassesGroup = new THREE.Group();
  const matFrame = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.3, metalness: 0.6 });
  [-1, 1].forEach((s) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.003, 6, 16), matFrame);
    rim.position.set(s * 0.048, 0.020, 0.160);
    glassesGroup.add(rim);
  });
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.022, 6), matFrame);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.022, 0.162);
  glassesGroup.add(bridge);
  glassesGroup.visible = false;
  headGroup.add(glassesGroup);

  // Layered Hair Styles
  const hairStyles = buildHairStyles(matHair);
  Object.values(hairStyles).forEach((g) => { g.visible = false; headGroup.add(g); });
  upperBody.add(headGroup);

  // Sculpted Arms with Short / 3-4 / Long Sleeves + Wristwatch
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
    sLong.visible = false;
    sThreeQ.visible = false;
    sleeveRefs.long.push(sLong);
    sleeveRefs.threeQuarter.push(sThreeQ);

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
      watchMesh = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.007, 6, 14), matGear);
      watchMesh.rotation.x = Math.PI / 2;
      watchMesh.position.y = -0.22;
      watchMesh.visible = false;
      elbowGroup.add(watchMesh);
    }

    elbowGroup.add(elbow, forearm, sLong, sThreeQ, handGroup);
    upperBody.add(armGroup);
    armGroup.elbow = elbowGroup;
    return armGroup;
  }

  const leftArm = buildArm(-0.295, true);
  const rightArm = buildArm(0.295, false);

  // Sculpted Legs & Contoured Sneakers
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

  const tagSprite = options.label ? createNameSprite(options.label, "rgba(23,18,12,0.9)", "#ffd27a") : null;
  if (tagSprite) root.add(tagSprite);

  const charObj = {
    root, pelvis, belt, upperBody, torso, head: headGroup,
    leftArm, rightArm, leftLeg, rightLeg, tagSprite,
    isFaculty: false,
    _parts: {
      matShirt, matPant, matSkin, matHair, matShoe, matLip,
      hairStyles, facialHair, bracesGroup, glassesGroup,
      backpackGroup, idCardGroup, chainGroup, watchMesh, sleeveRefs
    }
  };

  paintCharacter(charObj, profile);
  scene.add(root);
  return charObj;
}

function initCharactersAndNPCs(scene) {
  playerChar = createHumanCharacter(scene, {
    label: getDisplayName(),
    isFaculty: false,
    profile: LOOKS.default
  });

  ghostChar = createHumanCharacter(scene, {
    label: "ടോപ്പ് 1 റെക്കോർഡ്",
    isFaculty: false,
    profile: LOOKS.default
  });
  ghostChar.root.traverse((obj) => {
    if (obj.material) {
      obj.material = new THREE.MeshLambertMaterial({
        color: 0x2ec4b6,
        transparent: true,
        opacity: 0.35,
        depthWrite: false
      });
    }
  });
  ghostChar.root.visible = false;

  const friendsData = [
    { name: "Abin", x: -3.2, z: -6.5 },
    { name: "Bibin Raj", x: 3.4, z: -6.5 },
    { name: "Muhammed Ishaque", x: 22.5, z: 12.5 },
    { name: "Akshay", x: -18.5, z: 4.5 }
  ];
  friendsData.forEach((f) => {
    const npc = createHumanCharacter(scene, {
      label: f.name,
      isFaculty: false,
      profile: LOOKS[f.name] || LOOKS.default
    });
    npc.root.position.set(f.x, 0, f.z);
    squadNPCs.push({ ...npc, name: f.name, homeX: f.x, homeZ: f.z, busyTimer: 0 });
  });

  // Faculty NPCs remain on exact existing default models
  rafeekSirNPC = createHumanCharacter(scene, { shirtColor: 0x2b4c7e, pantColor: 0x14171c, label: "Rafeek Sirajudeen", isFaculty: true });
  rafeekSirNPC.root.position.set(-2.0, 0.3, -20.5);
  rafeekSirNPC.teaching = true;

  const patrolList = [
    { name: "Bini B Tr", x1: -12, z1: -15.2, x2: 12, z2: -15.2, y: 4.4, speed: 2.6, range: 9.5 },
    { name: "Jayan P Vijayam", x1: -16, z1: -3, x2: 16, z2: -3, y: 0, speed: 2.3, range: 8.5 },
    { name: "Lijo", x1: 23, z1: -8, x2: 23, z2: 10, y: 0, speed: 2.2, range: 8.0 },
    { name: "Namya", x1: -19, z1: -10, x2: -19, z2: 8, y: 0, speed: 2.1, range: 8.0 },
    { name: "Viswajith S", x1: -10, z1: 16, x2: 14, z2: 16, y: 0, speed: 2.5, range: 9.0 }
  ];
  patrolList.forEach((p) => {
    const npc = createHumanCharacter(scene, { shirtColor: 0x5c2a2a, pantColor: 0x1c1c1c, label: p.name, isFaculty: true });
    npc.root.position.set(p.x1, p.y, p.z1);
    const cone = new THREE.Mesh(
      new THREE.RingGeometry(0.4, p.range, 20, 1, -Math.PI / 6, Math.PI / 3),
      new THREE.MeshBasicMaterial({ color: 0xe63946, transparent: true, opacity: 0.24, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
    );
    cone.rotation.x = -Math.PI / 2; cone.rotation.z = -Math.PI / 2; cone.position.y = 0.095;
    npc.root.add(cone);
    facultyNPCs.push({ ...npc, ...p, baseSpeed: p.speed, targetEnd: true, distractedTimer: 0 });
  });

  // Season Cast NPCs (Sabu & Keshu remain on exact default player look)
  CAST.forEach(([name, , color], i) => {
    const profile = LOOKS[name] || LOOKS.default;
    cast[name] = createHumanCharacter(scene, {
      shirtColor: profile.shirtColor || color,
      pantColor: profile.pantColor || 0x1a1e24,
      label: name,
      isFaculty: false,
      profile
    });
    cast[name].root.position.set(-7 + i * 2.8, 0, -3);
    cast[name].root.visible = false;
  });

  missionBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 3.6, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  scene.add(missionBeacon);
}

function paintCharacter(ch, look) {
  if (!ch || !look) return;

  // Backward compatibility for legacy array looks or faculty models
  if (Array.isArray(look)) {
    const [shirt, pant, skin, h] = look;
    if (ch._parts) {
      paintCharacter(ch, { ...LOOKS.default, shirtColor: shirt, pantColor: pant, skinTone: skin, heightScale: h });
    } else {
      ch.torso.material.color.setHex(shirt);
      ch.pelvis.material.color.setHex(pant);
      ch.head.children[0].material.color.setHex(skin);
      ch.head.children[1].scale.set(0.93 * h, 1.06 * h, 0.99 * h);
    }
    return;
  }

  const p = ch._parts;
  if (!p) return;

  // Skin texture & tone (with subtle stubble or scar)
  const hasStubble = look.beardStyle === "stubble";
  p.matSkin.map = getSkinTexture(look.skinTone, hasStubble, !!look.hasScar);
  p.matSkin.needsUpdate = true;

  // Natural lip color derived from skin tone
  const sk = hexToRgb(look.skinTone);
  p.matLip.color.setRGB((sk.r * 0.68) / 255, (sk.g * 0.48) / 255, (sk.b * 0.48) / 255);

  // Shirt material & procedural pattern
  p.matShirt.map = getShirtTexture(look.shirtPattern || "solid", look.shirtColor, look.collarStyle || "open");
  p.matShirt.bumpMap = getSharedBumpMap(look.shirtPattern === "corduroy" ? "corduroy" : "fabric");
  p.matShirt.bumpScale = look.shirtPattern === "corduroy" ? 0.022 : 0.012;
  p.matShirt.needsUpdate = true;

  // Pant material & procedural texture
  p.matPant.map = getPantTexture(look.pantPattern || "darkTrouser", look.pantColor);
  p.matPant.needsUpdate = true;

  // Hair color & sculpted style
  p.matHair.color.setHex(look.hairColor || 0x141210);
  Object.keys(p.hairStyles).forEach((k) => {
    p.hairStyles[k].visible = (k === look.hairStyle);
  });

  // Facial hair & braces & glasses
  p.facialHair.mustacheThin.visible = (look.mustache === "thin");
  p.facialHair.mustacheThick.visible = (look.mustache === "medium" || look.mustache === "thick");
  p.facialHair.mustacheThick.scale.setScalar(look.mustache === "thick" ? 1.18 : 0.94);
  p.facialHair.goatee.visible = (look.beardStyle === "goatee");
  p.facialHair.jawTrim.visible = (look.beardStyle === "jawTrim");
  p.bracesGroup.visible = !!look.hasBraces;
  p.glassesGroup.visible = !!look.hasGlasses;

  // Sleeves
  p.sleeveRefs.long.forEach((m) => { m.visible = (look.sleeveLength === "long"); });
  p.sleeveRefs.threeQuarter.forEach((m) => { m.visible = (look.sleeveLength === "threeQuarter"); });

  // Accessories & shoes
  p.matShoe.color.setHex(look.shoeColor || 0x1c1e22);
  p.backpackGroup.visible = !!look.hasBackpack;
  p.idCardGroup.visible = !!look.hasIdCard;
  p.chainGroup.visible = !!look.hasChain;
  if (p.watchMesh) p.watchMesh.visible = !!look.hasWatch;

  // Anatomical build & height scaling
  const bScale = look.buildScale || 1.0;
  const hScale = look.heightScale || 1.0;
  ch.root.scale.set(bScale, hScale, bScale);
}
