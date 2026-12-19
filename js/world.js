/**
 * CIRCUIT BREAK: GPTC PUNALUR - 3D World, Doors, Windows, Interiors & Foliage
 * KLM Esports | Version 2.3.44 (Full stepped under-stair side walls matching physics.js + two-sided directional signboards)
 */

const TextureCache = {};
const rnd = (a, b) => a + Math.random() * (b - a);

function createProceduralTexture(key, width, height, drawFn, repeatX = 1, repeatY = 1) {
  if (TextureCache[key]) return TextureCache[key];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 2;
  TextureCache[key] = tex;
  return tex;
}

function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

const speckle = (g, s, n, col, a, b) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = col();
    g.beginPath();
    g.ellipse(rnd(0, s), rnd(0, s), rnd(a, b), rnd(a, b) * 0.7, rnd(0, 3), 0, 6.3);
    g.fill();
  }
};

function buildAllTextures() {
  TextureCache["laterite"] = canvasTex(512, (g, s) => {
    g.fillStyle = "#80533a";
    g.fillRect(0, 0, s, s);
    speckle(g, s, 90, () => `rgba(${rnd(60,110)|0},${rnd(80,115)|0},45,.28)`, 30, 90);
    speckle(g, s, 3800, () => `hsl(${rnd(14,32)},${rnd(30,50)}%,${rnd(20,50)}%)`, 1, 4);
    speckle(g, s, 700, () => `hsl(30,12%,${rnd(40,70)}%)`, 2, 7);
    for (let i = 0; i < 1800; i++) {
      const x = rnd(0, s), y = rnd(0, s);
      g.strokeStyle = `hsla(${rnd(70,110)},45%,${rnd(22,42)}%,.8)`;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-6, 6), y - rnd(4, 14)); g.stroke();
    }
  }, 28);

  TextureCache["laterite_bump"] = canvasTex(512, (g, s) => {
    g.fillStyle = "#808080";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 4500; i++) {
      const v = Math.floor(rnd(65, 195));
      g.fillStyle = `rgb(${v},${v},${v})`;
      const x = rnd(0, s), y = rnd(0, s), r = rnd(0.5, 2.8);
      g.fillRect(x, y, r, r);
    }
  }, 28);

  createProceduralTexture("perimeter_brick", 256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#95634b"; ctx.fillRect(0, 0, w, h);
    const bh = 16, bw = 40;
    for (let row = 0; row < h / bh; row++) {
      const off = row % 2 ? -bw / 2 : 0;
      for (let col = -1; col < w / bw + 2; col++) {
        const x = col * bw + off, y = row * bh, shade = Math.round(rnd(-13, 15));
        ctx.fillStyle = `rgb(${149+shade},${91+shade},${65+shade})`;
        ctx.fillRect(x+1,y+1,bw-2,bh-2);
        ctx.fillStyle = "rgba(255,220,190,.13)"; ctx.fillRect(x+2,y+2,bw-4,2);
      }
    }
    for (let i=0;i<1800;i++) { ctx.fillStyle=`rgba(255,220,190,${rnd(.015,.07)})`; ctx.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,2)); }
  }, 8, 3);
  createProceduralTexture("perimeter_brick_bump", 256, 128, (ctx, w, h) => {
    ctx.fillStyle="#777777"; ctx.fillRect(0,0,w,h); const bh=16,bw=40;
    for(let row=0;row<h/bh;row++){const off=row%2?-bw/2:0;for(let col=-1;col<w/bw+2;col++){const x=col*bw+off,y=row*bh;ctx.fillStyle="#999999";ctx.fillRect(x+1,y+1,bw-2,bh-2);ctx.fillStyle="#555555";ctx.fillRect(x+1,y+1,bw-2,1);}}
  }, 8, 3);

  createProceduralTexture("fabric_bump", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(105,105,105,0.45)";
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 4) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  }, 2, 2);

  createProceduralTexture("concrete_path", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#9e988e";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#787269";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }, 4, 18);

  createProceduralTexture("wood_door", 128, 256, (ctx, w, h) => {
    ctx.fillStyle = "#59351a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#3b210e";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.strokeRect(16, 18, w - 32, h * 0.38);
    ctx.strokeRect(16, h * 0.46, w - 32, h * 0.44);
    ctx.fillStyle = "#d4af37";
    ctx.beginPath();
    ctx.arc(w - 22, h * 0.52, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  createProceduralTexture("terracotta", 128, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#c44d27");
    grad.addColorStop(1, "#963316");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      ctx.fillStyle = "rgba(40, 12, 4, 0.42)";
      ctx.fillRect(0, y, w, 3);
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = "rgba(255,190,150,0.14)";
        ctx.fillRect(x, y, 8, 16);
      }
    }
  }, 10, 5);

  createProceduralTexture("wall_cream", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#efe8da";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(180,165,140,0.14)" : "rgba(255,255,255,0.2)";
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  }, 8, 2);

  createProceduralTexture("floor_tiles", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#cfc6b4";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#9c9280";
    ctx.lineWidth = 2;
    for (let i = 0; i <= w; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  }, 14, 4);

  createProceduralTexture("blackboard", 384, 192, (ctx, w, h) => {
    ctx.fillStyle = "#16281f";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#7a4b24";
    ctx.lineWidth = 10;
    ctx.strokeRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(240,248,255,0.88)";
    ctx.lineWidth = 2;
    ctx.font = "bold 16px sans-serif";
    ctx.fillStyle = "#ffd27a";
    ctx.fillText("GPTC PUNALUR - S6 ELECTRONICS", 20, 32);
    ctx.fillStyle = "#ffffff";
    ctx.font = "12px monospace";
    ctx.fillText("ESP32 -> 3.3V | TX/RX CROSS | PWM", 20, 56);
    ctx.strokeRect(28, 72, 92, 64);
    ctx.fillText("ESP32", 52, 108);
    ctx.beginPath();
    ctx.moveTo(120, 94); ctx.lineTo(190, 94);
    ctx.moveTo(120, 116); ctx.lineTo(190, 116);
    ctx.stroke();
    ctx.strokeRect(190, 72, 110, 64);
    ctx.fillText("GRID RELAY", 208, 108);
  });

  createProceduralTexture("college_sign", 384, 96, (ctx, w, h) => {
    ctx.fillStyle = "#17120c";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#e0a030";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = "#ffd27a";
    ctx.font = "bold 19px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GOVERNMENT POLYTECHNIC COLLEGE", w / 2, 40);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("PUNALUR  |  DEPT. OF ELECTRONICS", w / 2, 70);
  });
}

const roomLights = [], interactables = [], animatedDoors = [], windowObjects = [], studentNPCs = [], ceilingFans = [], detail = [];
const wind = { value: 0 };
let labEntranceDoor = null;
let sky = null;
let rainParticles = null;

const archMat = {
  wall: new THREE.MeshLambertMaterial({ color: 0xe8e0d1 }),
  trim: new THREE.MeshLambertMaterial({ color: 0x9b7654 }),
  wood: new THREE.MeshLambertMaterial({ color: 0x59351a }),
  glass: new THREE.MeshLambertMaterial({ color: 0x8ebbd0, transparent: true, opacity: 0.38, side: THREE.DoubleSide }),
  iron: new THREE.MeshLambertMaterial({ color: 0x303942 }),
  desk: new THREE.MeshLambertMaterial({ color: 0x80552f }),
  blackboard: new THREE.MeshLambertMaterial({ color: 0x183a2c }),
  switch: new THREE.MeshLambertMaterial({ color: 0xd8d1bf }),
  tubeOn: new THREE.MeshBasicMaterial({ color: 0xfff1c8 }),
  tubeOff: new THREE.MeshLambertMaterial({ color: 0x8a887f }),
  metal: new THREE.MeshLambertMaterial({ color: 0x444d56 })
};

function createMesh(scene, geo, mat, x, y, z, castShadow = true, receiveShadow = true, addCol = false) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  scene.add(m);
  if (addCol && geo.parameters) {
    addBoxCollider(x, y, z, geo.parameters.width || 1, geo.parameters.height || 1, geo.parameters.depth || 1);
  }
  return m;
}

function buildWallWithOpenings(scene, xStart, xEnd, yBottom, height, zPos, thickness, mat, openings = [], addCol = true) {
  const yCenter = yBottom + height / 2;
  const sorted = [...openings].sort((a, b) => a.x - b.x);
  let cursor = xStart;
  sorted.forEach((op) => {
    const leftEdge = op.x - op.w / 2;
    const rightEdge = op.x + op.w / 2;
    if (leftEdge > cursor + 0.02) {
      const segW = leftEdge - cursor;
      createMesh(scene, new THREE.BoxGeometry(segW, height, thickness), mat, cursor + segW / 2, yCenter, zPos, true, true, addCol);
    }
    if (op.sillH && op.sillH > 0.02) {
      createMesh(scene, new THREE.BoxGeometry(op.w, op.sillH, thickness), mat, op.x, yBottom + op.sillH / 2, zPos, true, true, addCol);
    }
    const topOfOpening = yBottom + (op.sillH || 0) + op.h;
    const headerH = (yBottom + height) - topOfOpening;
    if (headerH > 0.02) {
      createMesh(scene, new THREE.BoxGeometry(op.w, headerH, thickness), mat, op.x, topOfOpening + headerH / 2, zPos, true, true, addCol);
    }
    cursor = rightEdge;
  });
  if (xEnd > cursor + 0.02) {
    const segW = xEnd - cursor;
    createMesh(scene, new THREE.BoxGeometry(segW, height, thickness), mat, cursor + segW / 2, yCenter, zPos, true, true, addCol);
  }
}

function addArchBox(parent, geo, mat, x, y, z, cast = true, receive = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

function addRoomLight(parent, x, y, z) {
  const light = new THREE.PointLight(0xffe5b2, 1.35, 13, 1.7);
  light.position.set(x, y, z);
  parent.add(light);
  return light;
}

function addDoor(scene, { x, y, z, width = 1.45, height = 2.55, label = "Door", openAngle = -1.35, doorMat = archMat.wood }) {
  const hinge = new THREE.Group();
  hinge.position.set(x - width / 2, y - height / 2, z);
  scene.add(hinge);
  const leaf = addArchBox(hinge, new THREE.BoxGeometry(width, height, 0.11), doorMat, width / 2, height / 2, 0);
  addArchBox(leaf, new THREE.BoxGeometry(width * 0.72, height * 0.34, 0.025), archMat.trim, 0, -height * 0.25, 0.07);
  addArchBox(leaf, new THREE.SphereGeometry(0.055, 10, 8), archMat.iron, width * 0.39, 0, 0.11);

  const frame = new THREE.Group();
  frame.position.set(x, y - height / 2, z);
  scene.add(frame);
  addArchBox(frame, new THREE.BoxGeometry(width + 0.16, 0.12, 0.22), archMat.trim, 0, height, 0);
  addArchBox(frame, new THREE.BoxGeometry(0.12, height, 0.22), archMat.trim, -width / 2, height / 2, 0);
  addArchBox(frame, new THREE.BoxGeometry(0.12, height, 0.22), archMat.trim, width / 2, height / 2, 0);

  const col = { minX: x - width / 2 - 0.05, maxX: x + width / 2 + 0.05, minY: y - height / 2, maxY: y + height / 2, minZ: z - 0.16, maxZ: z + 0.16 };
  colliders.push(col);
  const d = { hinge, leaf, frame, collider: col, closedCollider: { ...col }, x, y, z, width, height, open: false, target: 0, openAngle, label };
  animatedDoors.push(d);
  interactables.push({
    x, y: y - height / 2 + 0.9, z, kind: "door", label,
    action: () => {
      d.open = !d.open;
      d.target = d.open ? openAngle : 0;
      sfx.tone(d.open ? 420 : 260, "triangle", 0.09, 0.07);
    }
  });
  return d;
}

function addWindow(scene, { x, y, z, width = 2.15, height = 1.35 }) {
  const frame = new THREE.Group();
  frame.position.set(x, y, z);
  scene.add(frame);
  addArchBox(frame, new THREE.BoxGeometry(width + 0.18, 0.12, 0.22), archMat.trim, 0, height / 2, 0);
  addArchBox(frame, new THREE.BoxGeometry(width + 0.18, 0.12, 0.22), archMat.trim, 0, -height / 2, 0);
  addArchBox(frame, new THREE.BoxGeometry(0.12, height, 0.22), archMat.trim, -width / 2, 0, 0);
  addArchBox(frame, new THREE.BoxGeometry(0.12, height, 0.22), archMat.trim, width / 2, 0, 0);

  const leaves = [];
  for (const side of [-1, 1]) {
    const g = new THREE.Group();
    g.position.x = side * width / 2;
    frame.add(g);
    addArchBox(g, new THREE.BoxGeometry(width / 2 - 0.06, height - 0.08, 0.055), archMat.glass, -side * (width / 4 - 0.03), 0, 0, false, true);
    addArchBox(g, new THREE.BoxGeometry(0.055, height - 0.08, 0.08), archMat.wood, -side * (width / 4 - 0.03), 0, 0.045);
    leaves.push({ g, side });
  }
  for (let i = 1; i <= 3; i++) {
    addArchBox(frame, new THREE.BoxGeometry(0.035, height - 0.12, 0.06), archMat.iron, -width / 2 + i * width / 4, 0, 0.09, false, false);
  }
  const w = { x, y, z, leaves, open: false };
  interactables.push({
    x, y, z, kind: "window", label: "Casement window",
    action: () => {
      w.open = !w.open;
      sfx.tone(w.open ? 520 : 300, "triangle", 0.08, 0.06);
    }
  });
  windowObjects.push(w);
}

function addLightSwitch(scene, x, y, z, lightSet, label = "Room lights") {
  const sw = addArchBox(scene, new THREE.BoxGeometry(0.22, 0.28, 0.07), archMat.switch, x, y, z, false, false);
  const rocker = addArchBox(sw, new THREE.BoxGeometry(0.08, 0.14, 0.045), archMat.iron, 0, 0, 0.055, false, false);
  lightSet.rockers.push(rocker);
  interactables.push({
    x, y, z, kind: "switch", label,
    action: () => {
      const on = !lightSet.on;
      lightSet.on = on;
      const allowRoomLights = (typeof gfxSettings !== "undefined") && (gfxSettings.quality === "balanced" || gfxSettings.quality === "hd" || gfxSettings.quality === "hdr");
      lightSet.lights.forEach((l) => l.visible = on && allowRoomLights);
      lightSet.tubes.forEach((t) => t.material = on ? archMat.tubeOn : archMat.tubeOff);
      lightSet.rockers.forEach((r) => r.rotation.x = on ? -0.22 : 0.22);
      sfx.tone(on ? 780 : 330, "sine", 0.07, 0.055);
    }
  });
  return sw;
}

function openGround(x, z) {
  const ax = Math.abs(x);
  return !((z < -13 && ax < 30) || (ax > 20 && ax < 31 && z > -15 && z < 25) ||
    (ax < 3 && z > -8 && z < 40) || (ax < 22.5 && z > 6 && z < 10));
}

function leafShape(g, x, y, len, ang, color) {
  g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = color;
  g.beginPath(); g.moveTo(-len, 0); g.quadraticCurveTo(0, -len * 0.65, len, 0); g.quadraticCurveTo(0, len * 0.65, -len, 0); g.fill();
  g.restore();
}

function foliageMesh(scene, tex, w, h, count, place, shadows) {
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(0, h / 2, 0);
  const n = geo.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = wind;
    sh.vertexShader = "uniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\ntransformed.x += sin(uT + instanceMatrix[3].x + instanceMatrix[3].z) * .07 * uv.y;");
  };
  const m = new THREE.InstancedMesh(geo, mat, count), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    place(o, i);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.setHSL(rnd(0.18, 0.32), rnd(0.1, 0.4), rnd(0.6, 0.95)));
  }
  m.frustumCulled = false;
  m.receiveShadow = true;
  m.castShadow = shadows;
  if (shadows) m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.45 });
  scene.add(m);
  return m;
}

function buildFoliage(scene, bark) {
  const cluster = canvasTex(256, (g) => {
    for (let i = 0; i < 150; i++) {
      const a = rnd(0, Math.PI * 2), r = Math.sqrt(Math.random()) * 105;
      leafShape(g, 128 + Math.cos(a) * r, 128 + Math.sin(a) * r, rnd(12, 25), a + rnd(-0.8, 0.8),
        `hsl(${rnd(88,137)},${rnd(42,68)}%,${rnd(17,39)}%)`);
    }
  });
  const blades = canvasTex(128, (g) => {
    g.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 46; i++) {
      const x = rnd(18, 110), lean = rnd(-28, 28), w = rnd(1.5, 4.5);
      g.fillStyle = `hsl(${rnd(78,126)},${rnd(42,66)}%,${rnd(19,43)}%)`;
      g.beginPath(); g.moveTo(x - w, 128); g.quadraticCurveTo(x + lean * .3, 66, x + lean, rnd(7, 64));
      g.quadraticCurveTo(x + lean * .2, 94, x + w, 128); g.fill();
    }
  });

  const trees = [[-12, 6], [12, 8], [-15, 25], [14, 26], [-38, 12], [38, -8], [38, 18]];
  const all = trees.slice();
  for (let x = -62; x <= 62; x += 11) all.push([x + rnd(-3, 3), 52 + rnd(0, 6)], [x + rnd(-3, 3), -55 - rnd(0, 6)]);

  const limb = new THREE.CylinderGeometry(.18, .42, 1, 7, 1);
  limb.translate(0, .5, 0);
  const branchCount = all.length * 10;
  const wood = new THREE.InstancedMesh(limb, bark, branchCount), o = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0); let k = 0;
  all.forEach(([x, z], ti) => {
    const height = ti < trees.length ? rnd(4.7, 6.1) : rnd(5.2, 7.2);
    o.position.set(x, 0, z); o.quaternion.identity(); o.scale.set(.72, height, .72); o.updateMatrix(); wood.setMatrixAt(k++, o.matrix);
    for (let r = 0; r < 3; r++) {
      const a = r * Math.PI * 2 / 3 + ti * .71;
      o.position.set(x + Math.cos(a) * .27, .16, z + Math.sin(a) * .27);
      o.quaternion.setFromUnitVectors(up, new THREE.Vector3(Math.cos(a) * .55, 1, Math.sin(a) * .55).normalize());
      o.scale.set(.19, .9, .19); o.updateMatrix(); wood.setMatrixAt(k++, o.matrix);
    }
    for (let b = 0; b < 5; b++) {
      const a = b * 1.256 + rnd(-.22, .22), rise = rnd(.55, .95), len = rnd(1.8, 3.0);
      o.position.set(x, height * rnd(.57, .78), z);
      o.quaternion.setFromUnitVectors(up, new THREE.Vector3(Math.cos(a) * .9, rise, Math.sin(a) * .9).normalize());
      o.scale.set(.12, len, .12); o.updateMatrix(); wood.setMatrixAt(k++, o.matrix);
    }
    o.position.set(x, height * .82, z); o.quaternion.identity(); o.scale.set(.16, height * .22, .16); o.updateMatrix(); wood.setMatrixAt(k++, o.matrix);
  });
  wood.count = k; wood.castShadow = wood.receiveShadow = true; wood.frustumCulled = false; scene.add(wood);
  trees.forEach(([x, z]) => addBoxCollider(x, 1.9, z, 0.9, 3.8, 0.9));

  const crown = (list, n, size, tall = false) => foliageMesh(scene, cluster, size, size, list.length * n, (p, i) => {
    const [x, z] = list[(i / n) | 0];
    const a = rnd(0, Math.PI * 2), v = rnd(-1, 1), r = Math.cbrt(Math.random()), h = Math.sqrt(1 - v * v) * r;
    p.position.set(x + Math.cos(a) * h * (tall ? 2.1 : 3.0), (tall ? 5.3 : 5.0) + v * r * (tall ? 2.5 : 1.8), z + Math.sin(a) * h * (tall ? 2.1 : 3.0));
    p.rotation.set(rnd(-.85, .85), rnd(0, 6.28), rnd(-.75, .75));
    p.scale.setScalar(rnd(.72, 1.28));
  }, true);
  crown(trees, 210, 1.35, true);
  crown(all.slice(7), 64, 2.15, false);

  const safeGrass = (x, z) => openGround(x, z) &&
    !(Math.abs(x) < 33 && z > -27 && z < -11) &&
    !(Math.abs(x) < 4.2 && z > -10 && z < 41) &&
    !(Math.abs(x) > 18.5 && Math.abs(x) < 32 && z > -17 && z < 27) &&
    !(Math.abs(z - 9) < 2.5 && Math.abs(x) < 24);
  const grassGeo = new THREE.PlaneGeometry(.42, .82, 1, 2);
  grassGeo.translate(0, .41, 0);
  const grassMat = new THREE.MeshLambertMaterial({ map: blades, transparent: true, alphaTest: .35, side: THREE.DoubleSide });
  grassMat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = wind;
    sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed.x += sin(uT * 1.15 + position.x * 3.0 + instanceMatrix[3].x * .7) * .11 * uv.y;');
  };
  const grass = new THREE.InstancedMesh(grassGeo, grassMat, 1900), dummy = new THREE.Object3D(), col = new THREE.Color();
  let gi = 0, tries = 0;
  while (gi < 1900 && tries++ < 12000) {
    const x = rnd(-53, 53), z = rnd(-46, 44);
    if (!safeGrass(x, z)) continue;
    const scale = rnd(.55, 1.35);
    dummy.position.set(x, .015, z); dummy.rotation.set(rnd(-.12, .12), rnd(0, Math.PI * 2), rnd(-.08, .08));
    dummy.scale.set(scale, scale * rnd(.72, 1.3), scale); dummy.updateMatrix(); grass.setMatrixAt(gi, dummy.matrix);
    grass.setColorAt(gi, col.setHSL(rnd(.22, .34), rnd(.35, .62), rnd(.22, .39))); gi++;
  }
  grass.count = gi; grass.frustumCulled = false; grass.receiveShadow = false; scene.add(grass);
  detail.push(grass);
  detail[0].onBeforeRender = () => { wind.value = performance.now() * .0015; };
}

function createElectronicsLab(scene) {
  addArchBox(scene, new THREE.BoxGeometry(8.8, 4.2, 0.25), archMat.wall, -25.6, 2.1, 24.0, true, true);
  addBoxCollider(-25.6, 2.1, 24.0, 8.8, 4.2, 0.25);

  buildWallWithOpenings(scene, -30.0, -21.0, 0.3, 3.9, 10.0, 0.35, archMat.wall,
    [{ x: -25.5, w: 1.65, h: 2.72, sillH: 0 }], true);
  labEntranceDoor = addDoor(scene, { x: -25.5, y: 1.625, z: 10.0, width: 1.55, height: 2.65, label: "Electronics Lab entrance", openAngle: -1.35 });

  for (let row = 0; row < 2; row++) {
    const bz = 13.6 + row * 4.8;
    addArchBox(scene, new THREE.BoxGeometry(7.2, 0.16, 1.15), archMat.desk, -25.6, 0.92, bz);
    addBoxCollider(-25.6, 0.48, bz, 7.2, 0.96, 1.15);
    for (let i = 0; i < 4; i++) {
      const bx = -28.2 + i * 1.72;
      addArchBox(scene, new THREE.BoxGeometry(0.95, 0.5, 0.52), archMat.metal, bx, 1.25, bz - 0.12);
      addArchBox(scene, new THREE.BoxGeometry(0.66, 0.42, 0.045), archMat.blackboard, bx, 1.62, bz - 0.28, false, false);
      addArchBox(scene, new THREE.BoxGeometry(0.48, 0.025, 0.025), archMat.tubeOn, bx, 1.62, bz - 0.245, false, false);
    }
  }

  addArchBox(scene, new THREE.BoxGeometry(2.6, 1.25, 0.08), archMat.switch, -25.5, 2.55, 23.82, false, false);
  addArchBox(scene, new THREE.BoxGeometry(2.45, 1.1, 0.035), new THREE.MeshStandardMaterial({ color: 0xf4f1e8 }), -25.5, 2.55, 23.76, false, false);

  const labSet = { on: true, lights: [], tubes: [], rockers: [] };
  for (let i = 0; i < 2; i++) {
    const x = -27.2 + i * 3.4;
    labSet.tubes.push(addArchBox(scene, new THREE.BoxGeometry(1.8, 0.07, 0.12), archMat.tubeOn, x, 3.92, 16 + i * 4, false, false));
    labSet.lights.push(addRoomLight(scene, x, 3.65, 16 + i * 4));
  }
  roomLights.push(labSet);
  addLightSwitch(scene, -26.55, 1.45, 10.28, labSet, "Electronics Lab light switch");
}

function createClassroomFurniture(scene, x, z, y = 0, firstFloor = false) {
  // FIXED: Doors sit flush on floor y (y + height/2 = y + 1.275 instead of y + 1.6)
  addDoor(scene, { x, y: y + 1.275, z: -16.1, width: 1.5, height: 2.55, label: firstFloor ? "1st Floor Classroom Front" : "Classroom Front Door" });
  addDoor(scene, { x, y: y + 1.275, z: -24.0, width: 1.45, height: 2.55, label: firstFloor ? "1st Floor Classroom Rear" : "Classroom Rear Door" });

  const boardX = x < 0 ? -4.36 : 4.36;
  addArchBox(scene, new THREE.BoxGeometry(0.08, 1.4, 3.2), archMat.blackboard, boardX, y + 2.45, z, false, false);

  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const dx = x - 2.3 + c * 2.3;
      const dz = z - 1.6 + r * 2.4;
      addArchBox(scene, new THREE.BoxGeometry(1.45, 0.12, 0.62), archMat.desk, dx, y + 0.92, dz);
      for (const legX of [-0.58, 0.58]) {
        addArchBox(scene, new THREE.BoxGeometry(0.07, 0.82, 0.07), archMat.iron, dx + legX, y + 0.43, dz);
      }
      addArchBox(scene, new THREE.BoxGeometry(1.5, 0.16, 0.34), archMat.desk, dx, y + 0.52, dz + 0.56);
      addBoxCollider(dx, y + 0.48, dz + 0.25, 1.5, 0.95, 1.15);
    }
  }

  const set = { on: true, lights: [], tubes: [], rockers: [] };
  for (let i = 0; i < 2; i++) {
    const tx = x - 1.6 + i * 3.2;
    set.tubes.push(addArchBox(scene, new THREE.BoxGeometry(2.0, 0.06, 0.12), archMat.tubeOn, tx, y + 3.85, z, false, false));
  }
  set.lights.push(addRoomLight(scene, x, y + 3.55, z));
  roomLights.push(set);
  addLightSwitch(scene, x - 1.05, y + 1.4, -15.92, set, "Classroom light switch");

  if (typeof createHumanCharacter === "function") {
    for (let i = 0; i < 6; i++) {
      const sx = x - 2.3 + (i % 3) * 2.3;
      const sz = z - 1.6 + Math.floor(i / 3) * 2.4 + 0.54;
      const npc = createHumanCharacter(scene, { shirtColor: [0xddd6c5, 0xc9d8e2, 0xe5d1b7][i % 3], pantColor: 0x26303a, label: "" });
      npc.root.position.set(sx, y - 0.28, sz);
      npc.root.scale.setScalar(0.84);
      npc.root.rotation.y = Math.PI;
      npc.leftLeg.rotation.x = -1.35;
      npc.rightLeg.rotation.x = -1.35;
      if (npc.leftLeg.knee) npc.leftLeg.knee.rotation.x = 1.42;
      if (npc.rightLeg.knee) npc.rightLeg.knee.rotation.x = 1.42;
      studentNPCs.push({ npc, baseY: y - 0.28, phase: i * 1.7 });
    }
  }
}

function buildInteriorDetails(scene) {
  createElectronicsLab(scene);
  createClassroomFurniture(scene, -8.5, -19.9, 0.3, false);
  createClassroomFurniture(scene, 8.5, -19.9, 0.3, false);
  createClassroomFurniture(scene, -8.5, -19.9, 4.4, true);
  createClassroomFurniture(scene, 8.5, -19.9, 4.4, true);

  for (const wx of [-20, 0, 22]) {
    addWindow(scene, { x: wx, y: 2.72, z: -24.0, width: 2.15, height: 1.35 });
    addWindow(scene, { x: wx, y: 6.62, z: -24.0, width: 2.15, height: 1.35 });
  }

  for (const dx of [-16, 16]) {
    // FIXED: Flush on floor (0.3 + 1.275 = 1.575, and 4.4 + 1.275 = 5.675)
    addDoor(scene, { x: dx, y: 1.575, z: -24.0, width: 1.45, height: 2.55, label: "Corridor Rear Door" });
    addDoor(scene, { x: dx, y: 5.675, z: -24.0, width: 1.45, height: 2.55, label: "Upper Rear Door" });
  }
}

let puddleMesh = null, rainRippleMesh = null;
function buildRainPuddlesAndHills(scene) {
  const d = new THREE.Object3D();
  puddleMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 28),
    new THREE.MeshPhongMaterial({ color: 0x718896, specular: 0xeaf7ff, shininess: 145, transparent: true, opacity: .38, depthWrite: false }), 84);
  puddleMesh.frustumCulled = false; let n = 0;
  for (let i = 1; n < 84 && i < 900; i++) {
    const x = Math.sin(i * 12.9898) * 34, z = Math.sin(i * 78.233) * 30;
    if (!openGround(x, z)) continue;
    d.position.set(x, .075, z); d.rotation.set(-Math.PI / 2, 0, i);
    d.scale.set(.42 + (i % 5) * .34, .24 + (i % 3) * .28, 1); d.updateMatrix(); puddleMesh.setMatrixAt(n++, d.matrix);
  }
  puddleMesh.count = n; puddleMesh.visible = false; scene.add(puddleMesh);

  const ringGeo = new THREE.RingGeometry(.78, 1, 20);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xc5e4ef, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false });
  rainRippleMesh = new THREE.InstancedMesh(ringGeo, ringMat, 24); rainRippleMesh.frustumCulled = false;
  rainRippleMesh.userData.phases = Array.from({ length: 24 }, (_, i) => i / 24);
  rainRippleMesh.userData.centres = Array.from({ length: 24 }, (_, i) => [Math.sin(i * 17.13) * 31, .09, Math.cos(i * 9.71) * 29]);
  rainRippleMesh.visible = false; scene.add(rainRippleMesh);

  const ridgeMat = [0x45634e, 0x385744, 0x29483e].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0, flatShading: false, fog: true }));
  for (let layer = 0; layer < 3; layer++) {
    const segments = 180, radial = 10, inner = 112 + layer * 12, outer = inner + 24;
    const verts = [], indices = [];
    for (let j = 0; j <= segments; j++) {
      const a = j / segments * Math.PI * 2;
      const wave = Math.sin(a * (5 + layer) + layer * 1.7) * 5 + Math.sin(a * 11 + layer) * 2.1 + Math.cos(a * 3 - layer) * 3.2;
      for (let r = 0; r <= radial; r++) {
        const t = r / radial, radius = inner + (outer - inner) * t;
        const peak = 11 + layer * 5 + wave + Math.sin(a * 17 + t * 5) * (1.2 + layer * .35);
        const fade = Math.sin(t * Math.PI * .82) * .5 + .5;
        const y = -3 + peak * fade + Math.sin(a * 23 + t * 8) * 1.15;
        verts.push(Math.cos(a) * radius, y, Math.sin(a) * radius);
        if (j < segments && r < radial) {
          const q = j * (radial + 1) + r, q2 = q + radial + 1;
          indices.push(q, q2, q + 1, q + 1, q2, q2 + 1);
        }
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); geo.setIndex(indices); geo.computeVertexNormals();
    const ridge = new THREE.Mesh(geo, ridgeMat[layer]); ridge.frustumCulled = false; ridge.receiveShadow = true; scene.add(ridge);
  }
}

function updateRainVisuals(active, time) {
  if (puddleMesh) puddleMesh.visible = !!active;
  if (!rainRippleMesh) return;
  rainRippleMesh.visible = !!active;
  if (!active) return;
  const o = new THREE.Object3D(), centres = rainRippleMesh.userData.centres, phases = rainRippleMesh.userData.phases;
  for (let i = 0; i < centres.length; i++) {
    const phase = (phases[i] + time * .42) % 1, scale = .12 + phase * .9;
    o.position.set(centres[i][0], centres[i][1], centres[i][2]); o.rotation.set(-Math.PI / 2, 0, i * 1.7);
    o.scale.set(scale, scale * .7, 1); o.updateMatrix(); rainRippleMesh.setMatrixAt(i, o.matrix);
  }
  rainRippleMesh.instanceMatrix.needsUpdate = true;
}

function buildWaterTank(scene, matPillar, matOrange, matPlinth, matWall) {
  const cx = -36, cz = -28;
  // 4 concrete corner pillars
  const pillarOffsets = [[-2.0, -2.0], [2.0, -2.0], [-2.0, 2.0], [2.0, 2.0]];
  pillarOffsets.forEach(([ox, oz]) => {
    createMesh(scene, new THREE.BoxGeometry(0.65, 7.6, 0.65), matPillar, cx + ox, 3.8, cz + oz, true, true, true);
  });
  // Mid tie beams
  createMesh(scene, new THREE.BoxGeometry(4.6, 0.35, 0.35), matPillar, cx, 3.8, cz - 2.0, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(4.6, 0.35, 0.35), matPillar, cx, 3.8, cz + 2.0, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(0.35, 0.35, 4.6), matPillar, cx - 2.0, 3.8, cz, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(0.35, 0.35, 4.6), matPillar, cx + 2.0, 3.8, cz, false, true, false);

  // Support deck slab under the tank box (y = 7.6)
  createMesh(scene, new THREE.BoxGeometry(5.6, 0.35, 5.6), matPlinth, cx, 7.425, cz, true, true, false);

  // Open Box Water Tank Walls (outer 5.2m x 5.2m, inner water 3.9m x 3.9m, top rim y = 9.45)
  const wallH = 1.85, wallY = 7.6 + wallH / 2, thick = 0.65;
  createMesh(scene, new THREE.BoxGeometry(5.2, wallH, thick), matWall, cx, wallY, cz - 2.275, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(5.2, wallH, thick), matWall, cx, wallY, cz + 2.275, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(thick, wallH, 3.9), matWall, cx - 2.275, wallY, cz, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(thick, wallH, 3.9), matWall, cx + 2.275, wallY, cz, true, true, true);

  // Orange trim rim cap around the top edge (walkable ledge)
  createMesh(scene, new THREE.BoxGeometry(5.36, 0.14, 0.78), matOrange, cx, 9.45, cz - 2.275, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(5.36, 0.14, 0.78), matOrange, cx, 9.45, cz + 2.275, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(0.78, 0.14, 3.96), matOrange, cx - 2.275, 9.45, cz, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(0.78, 0.14, 3.96), matOrange, cx + 2.275, 9.45, cz, false, true, false);

  // Water surface inside the box tank (y = 8.45)
  const waterMat = new THREE.MeshPhongMaterial({
    color: 0x1a90d9,
    emissive: 0x062d48,
    specular: 0xcceeff,
    shininess: 95,
    transparent: true,
    opacity: 0.78
  });
  const waterMesh = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.18, 3.85), waterMat);
  waterMesh.position.set(cx, 8.36, cz);
  scene.add(waterMesh);

  // Rounded Spiral Staircase wrapping outside the pillars (r=4.15, 1.5 turns, 44 steps from y=0 to y=9.45)
  const stepMat = new THREE.MeshStandardMaterial({ color: 0xbcb3a3, roughness: 0.8 });
  const railWallMat = matWall;
  const totalSteps = 44;
  for (let i = 0; i < totalSteps; i++) {
    const t = i / (totalSteps - 1);
    const angle = t * Math.PI * 3.0; // 1.5 turns starting at east side (angle 0)
    const r = 4.15;
    const sx = cx + Math.cos(angle) * r;
    const sz = cz + Math.sin(angle) * r;
    const sy = t * 9.45; // Reaches all the way to the top rim of the water tank (y=9.45)
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.22, 0.78), stepMat);
    step.position.set(sx, sy - 0.11, sz);
    step.rotation.y = -angle;
    step.receiveShadow = true;
    scene.add(step);

    // Parapet / guardrail walls on BOTH sides (inner & outer) to prevent slipping off
    const rInner = 3.38;
    const rOuter = 4.92;
    const wallIn = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.82), railWallMat);
    wallIn.position.set(cx + Math.cos(angle) * rInner, sy + 0.44, cz + Math.sin(angle) * rInner);
    wallIn.rotation.y = -angle;
    scene.add(wallIn);

    const wallOut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.82), railWallMat);
    wallOut.position.set(cx + Math.cos(angle) * rOuter, sy + 0.44, cz + Math.sin(angle) * rOuter);
    wallOut.rotation.y = -angle;
    scene.add(wallOut);
  }
  // Top landing bridge connecting final spiral step directly onto the tank rim
  createMesh(scene, new THREE.BoxGeometry(2.2, 0.22, 1.5), stepMat, cx - 3.35, 9.34, cz, false, true, false);

  // Water Tank Label Sign
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 256; signCanvas.height = 64;
  const sCtx = signCanvas.getContext("2d");
  sCtx.fillStyle = "#17120c"; sCtx.fillRect(0, 0, 256, 64);
  sCtx.strokeStyle = "#e0a030"; sCtx.lineWidth = 4; sCtx.strokeRect(4, 4, 248, 56);
  sCtx.fillStyle = "#ffd27a"; sCtx.font = "bold 24px sans-serif"; sCtx.textAlign = "center";
  sCtx.fillText("വാട്ടർ ടാങ്ക്", 128, 40);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.encoding = THREE.sRGBEncoding;
  const tankSign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
  tankSign.position.set(cx + 2.65, 8.6, cz);
  tankSign.rotation.y = Math.PI / 2;
  scene.add(tankSign);
}

function buildCampusWorld(scene) {
  buildAllTextures();
  const matLaterite = new THREE.MeshLambertMaterial({ map: TextureCache["laterite"] });
  const matWall = new THREE.MeshLambertMaterial({ map: TextureCache["wall_cream"] });
  const matOrange = new THREE.MeshLambertMaterial({ color: 0xd96b27 });
  const matRoof = new THREE.MeshLambertMaterial({ map: TextureCache["terracotta"] });
  const matFloor = new THREE.MeshLambertMaterial({ map: TextureCache["floor_tiles"] });
  const matPillar = new THREE.MeshLambertMaterial({ color: 0xf7f2e7 });
  const matBrickWall = new THREE.MeshStandardMaterial({ map: TextureCache["perimeter_brick"], bumpMap: TextureCache["perimeter_brick_bump"], bumpScale: 0.075, roughness: 0.92 });
  const matCoping = new THREE.MeshStandardMaterial({ color: 0xc5b9a5, roughness: 0.86 });
  const matWood = new THREE.MeshLambertMaterial({ color: 0x6e4322 });
  const matMetal = new THREE.MeshLambertMaterial({ color: 0x2f353d });
  const matPlinth = new THREE.MeshLambertMaterial({ color: 0x5c5852 });
  const matPath = new THREE.MeshLambertMaterial({
    map: TextureCache["concrete_path"],
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), matLaterite);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const perimeterRuns = [
    { axis:"x", start:-55, end:55, fixed:46 }, { axis:"x", start:-55, end:55, fixed:-48 },
    { axis:"z", start:-48, end:46, fixed:-55 }, { axis:"z", start:-48, end:46, fixed:55 }
  ];
  perimeterRuns.forEach(run => {
    const span=run.end-run.start, horizontal=run.axis==="x", count=Math.ceil(span/5), bay=span/count;
    for(let i=0;i<count;i++){const mid=run.start+bay*(i+.5);const geo=horizontal?new THREE.BoxGeometry(bay-.22,2.65,.42):new THREE.BoxGeometry(.42,2.65,bay-.22);createMesh(scene,geo,matBrickWall,horizontal?mid:run.fixed,1.325,horizontal?run.fixed:mid,false,true,true);}
    for(let i=0;i<=count;i++){const p=run.start+bay*i;const geo=new THREE.BoxGeometry(.66,3.05,.66);createMesh(scene,geo,matBrickWall,horizontal?p:run.fixed,1.525,horizontal?run.fixed:p,true,true,true);createMesh(scene,new THREE.BoxGeometry(.84,.22,.84),matCoping,horizontal?p:run.fixed,3.16,horizontal?run.fixed:p,true,true,false);}
    const cap=horizontal?new THREE.BoxGeometry(span,.18,.66):new THREE.BoxGeometry(.66,.18,span);createMesh(scene,cap,matCoping,horizontal?(run.start+run.end)/2:run.fixed,3.02,horizontal?run.fixed:(run.start+run.end)/2,false,true,false);
  });

  createMesh(scene, new THREE.BoxGeometry(0.45, 3.9, 10), matWall, -29.0, 2.25, -19.0, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.45, 3.9, 10), matWall, 29.0, 2.25, -19.0, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.45, 3.9, 10), matWall, -29.0, 6.35, -19.0, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.45, 3.9, 10), matWall, 29.0, 6.35, -19.0, true, true, true);

  createMesh(scene, new THREE.BoxGeometry(58, 0.3, 10), matFloor, 0, 0.16, -19, false, true, false);
  const northOpeningsGF = [
    { x: -20, w: 2.15, h: 1.35, sillH: 1.75 }, { x: -16, w: 1.45, h: 2.55, sillH: 0 },
    { x: -8.5, w: 1.45, h: 2.55, sillH: 0 }, { x: 0, w: 2.15, h: 1.35, sillH: 1.75 },
    { x: 8.5, w: 1.45, h: 2.55, sillH: 0 }, { x: 16, w: 1.45, h: 2.55, sillH: 0 },
    { x: 22, w: 2.15, h: 1.35, sillH: 1.75 }
  ];
  buildWallWithOpenings(scene, -29, 29, 0.3, 3.9, -24, 0.5, matWall, northOpeningsGF, true);

  const northOpeningsFF = [
    { x: -20, w: 2.15, h: 1.35, sillH: 1.55 }, { x: -16, w: 1.45, h: 2.55, sillH: 0 },
    { x: -8.5, w: 1.45, h: 2.55, sillH: 0 }, { x: 0, w: 2.15, h: 1.35, sillH: 1.55 },
    { x: 8.5, w: 1.45, h: 2.55, sillH: 0 }, { x: 16, w: 1.45, h: 2.55, sillH: 0 },
    { x: 22, w: 2.15, h: 1.35, sillH: 1.55 }
  ];
  buildWallWithOpenings(scene, -29, 29, 4.4, 3.9, -24, 0.5, matWall, northOpeningsFF, true);

  [-13, -4.2, 4.2, 13].forEach((px) => {
    createMesh(scene, new THREE.BoxGeometry(0.24, 3.9, 7.6), matWall, px, 2.25, -19.9, true, true, true);
    createMesh(scene, new THREE.BoxGeometry(0.24, 3.9, 7.6), matWall, px, 6.35, -19.9, true, true, true);
  });
  buildWallWithOpenings(scene, -13, -4.2, 0.3, 3.9, -16.1, 0.24, matWall, [{ x: -8.5, w: 1.5, h: 2.6, sillH: 0 }], true);
  buildWallWithOpenings(scene, 4.2, 13, 0.3, 3.9, -16.1, 0.24, matWall, [{ x: 8.5, w: 1.5, h: 2.6, sillH: 0 }], true);
  buildWallWithOpenings(scene, -13, -4.2, 4.4, 3.9, -16.1, 0.24, matWall, [{ x: -8.5, w: 1.5, h: 2.6, sillH: 0 }], true);
  buildWallWithOpenings(scene, 4.2, 13, 4.4, 3.9, -16.1, 0.24, matWall, [{ x: 8.5, w: 1.5, h: 2.6, sillH: 0 }], true);

  createMesh(scene, new THREE.BoxGeometry(46.4, 0.36, 10), matFloor, -5.8, 4.22, -19, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(7.6, 0.36, 10), matFloor, 25.2, 4.22, -19, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(4.0, 0.36, 3.2), matFloor, 19.4, 4.22, -22.4, false, true, true);
  createMesh(scene, new THREE.BoxGeometry(46.4, 0.95, 0.25), matOrange, -5.8, 4.88, -14.2, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(7.6, 0.95, 0.25), matOrange, 25.2, 4.88, -14.2, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.22, 1.05, 6.8), archMat.wall, 21.45, 4.95, -17.0, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.22, 1.05, 6.8), archMat.wall, 17.35, 4.95, -17.0, true, true, true);

  const northRoof = new THREE.Mesh(new THREE.BoxGeometry(60, 0.4, 12.6), matRoof);
  northRoof.position.set(0, 8.85, -19);
  northRoof.rotation.x = 0.12;
  northRoof.castShadow = true;
  scene.add(northRoof);

  createMesh(scene, new THREE.BoxGeometry(10, 0.34, 7.5), matFloor, 0, 0.18, -10.5, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(10.4, 4.4, 7.8), matOrange, 0, 4.4, -10.5, true, true, true);
  const porticoRoof = new THREE.Mesh(new THREE.ConeGeometry(7.6, 2.4, 4), matRoof);
  porticoRoof.position.set(0, 7.8, -10.5);
  porticoRoof.rotation.y = Math.PI / 4;
  porticoRoof.castShadow = true;
  scene.add(porticoRoof);

  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 2.0),
    new THREE.MeshBasicMaterial({ map: TextureCache["college_sign"], polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  );
  signMesh.position.set(0, 5.2, -6.55);
  scene.add(signMesh);

  createMesh(scene, new THREE.BoxGeometry(10, 0.38, 3.0), matFloor, -15, 4.2, -12.7, true, true, true);
  const balconyRailMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.62 });
  createMesh(scene, new THREE.BoxGeometry(10, 0.95, 0.22), balconyRailMat, -15, 4.85, -11.25, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.22, 0.95, 3.0), balconyRailMat, -20, 4.85, -12.7, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.22, 0.95, 3.0), balconyRailMat, -10, 4.85, -12.7, true, true, true);

  createMesh(scene, new THREE.BoxGeometry(0.24, 0.95, 2.6), balconyRailMat, -29.08, 4.875, -25.1, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.24, 0.95, 2.6), balconyRailMat, 29.08, 4.875, -25.1, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(58.4, 0.36, 5.2), matFloor, 0, 4.22, -26.65, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(58.4, 0.95, 0.22), balconyRailMat, 0, 4.875, -29.12, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.22, 0.95, 5.2), balconyRailMat, -29.08, 4.875, -26.65, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.22, 0.95, 5.2), balconyRailMat, 29.08, 4.875, -26.65, true, true, true);
  [-24, -16, -8, 0, 8, 16, 24].forEach((px) => {
    createMesh(scene, new THREE.BoxGeometry(0.18, 0.95, 0.18), balconyRailMat, px, 4.875, -29.12, true, true, true);
  });
  for (const bx of [-19.5, -15, -10.5]) {
    createMesh(scene, new THREE.BoxGeometry(0.34, 4.0, 0.34), matPillar, bx, 2.0, -12.7, true, true, true);
  }

  createMesh(scene, new THREE.BoxGeometry(0.6, 4.4, 38), matWall, -30, 2.2, 5, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(9, 0.3, 38), matFloor, -25.5, 0.16, 5, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(9.5, 0.45, 38.5), matRoof, -25.5, 4.5, 5, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(0.45, 4.2, 5.0), matWall, -21.2, 2.1, 21.5, true, true, true);

  createMesh(scene, new THREE.BoxGeometry(0.6, 4.4, 38), matWall, 30, 2.2, 5, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(9, 0.3, 25.5), matFloor, 25.5, 0.16, -1.25, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(9.5, 0.45, 38.5), matRoof, 25.5, 4.5, 5, false, true, false);

  // FIXED: Sealed East & West wing rear walls at z=24.0 (removes the unwanted rear openings on both wings)
  [-1, 1].forEach(side => {
    const wx = side * 21.0;
    createMesh(scene, new THREE.BoxGeometry(0.38, 4.4, 38.0), matWall, wx, 2.2, 5.0, true, true, true);
    // Solid continuous rear wall with matching matWall texture (zero gaps)
    createMesh(scene, new THREE.BoxGeometry(9.4, 4.4, 0.42), matWall, side * 25.5, 2.2, 24.0, true, true, true);
  });

  const wingRoofMat = new THREE.MeshStandardMaterial({ color: 0x9b4c2b, roughness: .88 });
  [-25.5, 25.5].forEach(rx => {
    createMesh(scene, new THREE.BoxGeometry(9.0, .24, 38.0), wingRoofMat, rx, 4.76, 5.0, false, true, true);
    createMesh(scene, new THREE.BoxGeometry(9.25, .28, .42), matCoping, rx, 5.02, -14.0, false, true, true);
    createMesh(scene, new THREE.BoxGeometry(9.25, .28, .42), matCoping, rx, 5.02, 24.0, false, true, true);
    [-30.0, -21.0].forEach(px => createMesh(scene, new THREE.BoxGeometry(.28, .9, 38.0), matWall, px, 5.32, 5.0, false, true, true));
    createMesh(scene, new THREE.BoxGeometry(8.6, .22, 2.8), matFloor, rx, 4.88, 25.35, false, true, true);
    createMesh(scene, new THREE.BoxGeometry(8.6, .92, .18), matOrange, rx, 5.43, 26.65, true, true, true);
    [-29.7, -21.3].forEach(px => createMesh(scene, new THREE.BoxGeometry(.18, .92, 2.8), matOrange, px, 5.43, 25.35, true, true, true));
  });

  const canteenWall = new THREE.MeshStandardMaterial({ map: TextureCache["wall_cream"], color: 0xffffff, roughness: 0.9 });
  const canteenTrim = new THREE.MeshStandardMaterial({ color: 0xc65b2d, roughness: 0.72 });
  const canteenWood = new THREE.MeshStandardMaterial({ color: 0x80502e, roughness: 0.78 });
  const canteenMetal = new THREE.MeshStandardMaterial({ color: 0x48535a, roughness: 0.55, metalness: 0.35 });
  const canteenTile = new THREE.MeshStandardMaterial({ map: TextureCache["floor_tiles"], color: 0xffffff, roughness: 0.84 });
  const cx = 25.5, ch = 3.55;

  createMesh(scene, new THREE.BoxGeometry(8.6, 0.12, 12.2), canteenTile, cx, 0.24, 12.2, false, true, false);

  buildWallWithOpenings(scene, 21.35, 29.85, 0.3, ch, 18.5, 0.30, canteenWall,
    [
      { x: 22.55, w: 1.65, h: 2.65, sillH: 0 },
      { x: 25.55, w: 3.7, h: 1.05, sillH: 1.25 }
    ], true);
  addDoor(scene, {
    x: 22.55, y: 1.575, z: 18.5, width: 1.36, height: 2.55,
    label: "Canteen rear entrance", openAngle: -1.28, doorMat: archMat.wood
  });

  createMesh(scene, new THREE.BoxGeometry(0.30, ch, 7.6), canteenWall, 21.5, ch / 2 + 0.3, 14.8, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.30, 0.90, 5.2), canteenWall, 21.5, 3.42, 8.6, false, true, false);

  buildWallWithOpenings(scene, 21.2, 29.8, 0.3, 3.35, 6.0, 0.36, canteenWall,
    [{ x: 25.5, w: 1.75, h: 2.6, sillH: 0 }], true);
  const canteenFrontDoor = addDoor(scene, {
    x: 25.5, y: 1.575, z: 6.0, width: 1.62, height: 2.55,
    label: "Canteen entrance", openAngle: 1.25, doorMat: archMat.wood
  });
  canteenFrontDoor.open = true;
  canteenFrontDoor.target = canteenFrontDoor.openAngle;
  canteenFrontDoor.hinge.rotation.y = canteenFrontDoor.openAngle;
  canteenFrontDoor.collider.minX = canteenFrontDoor.x - canteenFrontDoor.width / 2 - 0.04;
  canteenFrontDoor.collider.maxX = canteenFrontDoor.x - canteenFrontDoor.width / 2 + 0.08;
  canteenFrontDoor.collider.minZ = canteenFrontDoor.z - 0.10;
  canteenFrontDoor.collider.maxZ = canteenFrontDoor.z + 0.10;

  createMesh(scene, new THREE.BoxGeometry(5.5, 0.16, 0.72), canteenWood, 25.65, 1.16, 16.75, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(5.5, 0.95, 0.14), canteenTrim, 25.65, 0.62, 16.42, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(3.85, 0.10, 0.12), canteenWood, 25.55, 2.0, 18.28, false, true, false);

  createMesh(scene, new THREE.BoxGeometry(9.2, 0.22, 1.85), canteenTrim, 25.5, 3.92, 5.45, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(8.6, 0.58, 0.18), canteenTrim, 25.5, 3.30, 5.70, false, true, false);
  [-3.85, 3.85].forEach(dx => {
    createMesh(scene, new THREE.BoxGeometry(0.20, 3.6, 0.20), matPillar, cx + dx, 2.1, 5.75, true, true, true);
  });

  const canteenSignCanvas = document.createElement("canvas");
  canteenSignCanvas.width = 512; canteenSignCanvas.height = 128;
  const signCtx = canteenSignCanvas.getContext("2d");
  signCtx.fillStyle = "#78391f"; signCtx.fillRect(0, 0, 512, 128);
  signCtx.strokeStyle = "#e7bd78"; signCtx.lineWidth = 8; signCtx.strokeRect(7, 7, 498, 114);
  signCtx.fillStyle = "#fff1d6"; signCtx.font = "bold 48px sans-serif"; signCtx.textAlign = "center";
  signCtx.textBaseline = "middle"; signCtx.fillText("GPTC CANTEEN", 256, 66);
  const canteenSignTexture = new THREE.CanvasTexture(canteenSignCanvas);
  canteenSignTexture.encoding = THREE.sRGBEncoding;
  const canteenSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.15),
    new THREE.MeshBasicMaterial({ map: canteenSignTexture, side: THREE.DoubleSide }));
  canteenSign.position.set(25.5, 3.28, 5.56);
  canteenSign.rotation.y = Math.PI;
  scene.add(canteenSign);

  const addCanteenTable = (x, z) => {
    createMesh(scene, new THREE.BoxGeometry(1.45, 0.12, 0.78), canteenWood, x, 0.88, z, true, true, true);
    [-0.55, 0.55].forEach(dx => [-0.25, 0.25].forEach(dz =>
      createMesh(scene, new THREE.BoxGeometry(0.07, 0.82, 0.07), canteenMetal, x + dx, 0.43, z + dz, false, true, true)));
    [-0.95, 0.95].forEach(dx => {
      createMesh(scene, new THREE.BoxGeometry(0.42, 0.12, 0.38), canteenWood, x + dx, 0.58, z, true, true, true);
      createMesh(scene, new THREE.BoxGeometry(0.07, 0.54, 0.07), canteenMetal, x + dx, 0.30, z, false, true, true);
    });
  };
  addCanteenTable(27.75, 11.15);
  addCanteenTable(27.75, 14.45);

  const canteenLight = new THREE.PointLight(0xffd6a0, 1.15, 12, 1.65);
  canteenLight.position.set(25.7, 3.05, 13.4);
  scene.add(canteenLight);
  createMesh(scene, new THREE.BoxGeometry(1.9, 0.07, 0.16),
    new THREE.MeshBasicMaterial({ color: 0xffe7bd }), 25.7, 3.62, 13.4, false, false, false);
  createMesh(scene, new THREE.BoxGeometry(1.05, 0.78, 0.07), canteenWood, 28.55, 2.55, 18.30, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(0.78, 0.08, 0.28), canteenWood, 22.55, 1.55, 17.55, false, true, false);

  const pillarPositions = [
    [-26, -14.3], [-18, -14.3], [-10, -14.3], [-4.6, -6.8], [4.6, -6.8],
    [10, -14.3], [16.5, -14.3], [26, -14.3],
    [-21.3, -8], [-21.3, 0], [-21.3, 8], [-21.3, 22],
    [21.3, -8], [21.3, 0], [21.3, 8], [21.3, 16], [21.3, 22]
  ];
  const pillarGeo = new THREE.CylinderGeometry(0.32, 0.36, 4.2, 14);
  const instPillars = new THREE.InstancedMesh(pillarGeo, matPillar, pillarPositions.length);
  instPillars.castShadow = true;
  instPillars.receiveShadow = true;
  const dummy = new THREE.Object3D();
  pillarPositions.forEach((pos, idx) => {
    dummy.position.set(pos[0], 2.1, pos[1]);
    dummy.updateMatrix();
    instPillars.setMatrixAt(idx, dummy.matrix);
    addBoxCollider(pos[0], 2.1, pos[1], 0.65, 4.2, 0.65);
  });
  scene.add(instPillars);

  createMesh(scene, new THREE.BoxGeometry(1.18, 3.95, 0.42), archMat.wall, 18.02, 2.275, -14.2, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(1.18, 3.95, 0.42), archMat.wall, 20.78, 2.275, -14.2, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(2.35, 1.32, 0.42), archMat.wall, 19.4, 3.59, -14.2, true, true, true);
  const stairDoor = addDoor(scene, {
    x: 19.4, y: 1.575, z: -14.2, width: 1.55, height: 2.55,
    label: "Stair landing door", openAngle: -1.30, doorMat: archMat.wood
  });
  stairDoor.open = true;
  stairDoor.target = stairDoor.openAngle;
  stairDoor.hinge.rotation.y = stairDoor.openAngle;
  stairDoor.collider.minX = stairDoor.x - stairDoor.width / 2 - 0.04;
  stairDoor.collider.maxX = stairDoor.x - stairDoor.width / 2 + 0.08;
  stairDoor.collider.minZ = stairDoor.z - 0.10;
  stairDoor.collider.maxZ = stairDoor.z + 0.10;

  const stepCount = 16;
  for (let s = 0; s < stepCount; s++) {
    const progress = (s + 1) / stepCount;
    const stepY = progress * 4.4;
    const stepZ = -13.6 - progress * 7.2;
    const stepThick = Math.min(0.28, Math.max(0.12, stepY));
    createMesh(scene, new THREE.BoxGeometry(3.4, stepThick, 0.52), matFloor, 19.4, stepY - stepThick / 2, stepZ, false, true, false);
  }
  createMesh(scene, new THREE.BoxGeometry(3.6, 0.24, 2.6), matFloor, 19.4, 4.28, -22.1, false, true, false);

  const stairSlopeAngle = Math.atan2(4.4, 7.2);
  const stairSlopeLen = Math.hypot(4.4, 7.2);
  const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, stairSlopeLen), matOrange);
  railLeft.position.set(17.65, 3.12, -17.2);
  railLeft.rotation.x = stairSlopeAngle;
  scene.add(railLeft);
  const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, stairSlopeLen), matOrange);
  railRight.position.set(21.15, 3.12, -17.2);
  railRight.rotation.x = stairSlopeAngle;
  scene.add(railRight);

  // Stepped under-stair side walls (matching matWall) covering the FULL blocked span from physics.js
  // Matches sMinX=17.55, sMaxX=21.25, sMinZ=-20.8, sMaxZ=-13.5 so the wall ends exactly where the physics block ends.
  for (let s = 0; s < stepCount; s++) {
    const progress = (s + 1) / stepCount;
    const stepY = progress * 4.4;
    const stepZ = -13.6 - progress * 7.2;
    const h = Math.max(0.35, stepY - 0.14);
    createMesh(scene, new THREE.BoxGeometry(0.24, h, 0.50), matWall, 17.65, h / 2 + 0.16, stepZ, true, true, true);
    createMesh(scene, new THREE.BoxGeometry(0.24, h, 0.50), matWall, 21.15, h / 2 + 0.16, stepZ, true, true, true);
  }

  addBoxCollider(17.55, 2.8, -17.2, 0.25, 5.6, 7.4);
  addBoxCollider(21.25, 2.8, -17.2, 0.25, 5.6, 7.4);

  // Directional Signboards: Canteen (East) & Lab (West) with separate front/back arrow textures
  const makeSignTex = (label) => {
    const sc = document.createElement("canvas");
    sc.width = 512; sc.height = 128;
    const ctx = sc.getContext("2d");
    ctx.fillStyle = "#17120c"; ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = "#e0a030"; ctx.lineWidth = 8; ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = "#ffd27a"; ctx.font = "bold 34px sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, 256, 66);
    const tex = new THREE.CanvasTexture(sc);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  };
  const makeDirSign = (frontText, backText, x, z, rotY) => {
    const frontTex = makeSignTex(frontText);
    const backTex = makeSignTex(backText);
    // Post
    createMesh(scene, new THREE.BoxGeometry(0.14, 2.5, 0.14), matMetal, x, 1.25, z, true, true, true);
    // Board: face 4 is +Z (front), face 5 is -Z (back)
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.8, 0.1),
      [
        matWood, matWood, matWood, matWood,
        new THREE.MeshBasicMaterial({ map: frontTex }),
        new THREE.MeshBasicMaterial({ map: backTex })
      ]
    );
    board.position.set(x, 2.55, z);
    board.rotation.y = rotY;
    scene.add(board);
  };
  makeDirSign("കാന്റീനിലേക്കുള്ള വഴി →", "← കാന്റീനിലേക്കുള്ള വഴി", 16.5, 6.2, 0);
  makeDirSign("← ലാബിലേക്കുള്ള വഴി", "ലാബിലേക്കുള്ള വഴി →", -16.5, 6.2, 0);

  [[-6, 3.9, -15.5], [6, 3.9, -15.5], [-25.5, 4.1, 17]].forEach((fc) => {
    const fanGroup = new THREE.Group();
    fanGroup.position.set(fc[0], fc[1], fc[2]);
    fanGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 0.18), matMetal));
    fanGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 2.2), matMetal));
    scene.add(fanGroup);
    ceilingFans.push(fanGroup);
  });

  const bbMat = new THREE.MeshBasicMaterial({ map: TextureCache["blackboard"], polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const bb1 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.7), bbMat);
  bb1.position.set(0, 2.2, -23.72);
  scene.add(bb1);
  const bb2 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.7), bbMat);
  bb2.position.set(0, 6.4, -23.72);
  scene.add(bb2);

  // Build Upgraded Open Box Water Tank with Spiral Steps & Water Interior
  buildWaterTank(scene, matPillar, matOrange, matPlinth, matWall);

  createMesh(scene, new THREE.BoxGeometry(58.4, 0.24, 10.4), matPlinth, 0, 0.10, -19, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(9.4, 0.24, 38.4), matPlinth, -25.5, 0.10, 5, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(9.4, 0.24, 38.4), matPlinth, 25.5, 0.10, 5, false, true, false);

  const mainWalkway = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 46), matPath);
  mainWalkway.rotation.x = -Math.PI / 2; mainWalkway.position.set(0, 0.04, 16); mainWalkway.receiveShadow = true; scene.add(mainWalkway);
  const crossWalkway = new THREE.Mesh(new THREE.PlaneGeometry(44, 3.4), matPath);
  crossWalkway.rotation.x = -Math.PI / 2; crossWalkway.position.set(0, 0.065, 8); crossWalkway.receiveShadow = true; scene.add(crossWalkway);

  [-20, 0, 22].forEach((wx) => {
    createMesh(scene, new THREE.BoxGeometry(2.6, 0.14, 0.55), matOrange, wx, 3.35, -24.45, true, true, false);
    createMesh(scene, new THREE.BoxGeometry(2.6, 0.14, 0.55), matOrange, wx, 7.45, -24.45, true, true, false);
  });

  const capGeo = new THREE.BoxGeometry(0.84, 0.24, 0.84);
  const instBaseCaps = new THREE.InstancedMesh(capGeo, matPlinth, pillarPositions.length);
  const instTopCaps = new THREE.InstancedMesh(capGeo, matOrange, pillarPositions.length);
  pillarPositions.forEach((pos, idx) => {
    dummy.position.set(pos[0], 0.28, pos[1]); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); instBaseCaps.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(pos[0], 4.05, pos[1]); dummy.updateMatrix(); instTopCaps.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(instBaseCaps, instTopCaps);

  buildInteriorDetails(scene);
  buildFoliage(scene, matWood);
  buildRainPuddlesAndHills(scene);
}

function initRainSystem(scene) {
  const count = 520, positions = new Float32Array(count * 6), speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - .5) * 92, y = Math.random() * 28, z = (Math.random() - .5) * 92;
    const k = i * 6; positions[k] = x; positions[k + 1] = y; positions[k + 2] = z;
    positions[k + 3] = x - .22; positions[k + 4] = y - .95; positions[k + 5] = z + .08;
    speeds[i] = 15 + Math.random() * 13;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  rainParticles = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xc9e6f5, transparent: true, opacity: .48, depthWrite: false }));
  rainParticles.userData.speeds = speeds; rainParticles.visible = false; rainParticles.frustumCulled = false; scene.add(rainParticles);
}

function batchStaticWorldMeshes(scene, dynamicRoots) {
  if (!THREE.BufferGeometryUtils || !THREE.BufferGeometryUtils.mergeBufferGeometries) return;
  function isDynamic(obj) {
    let curr = obj;
    while (curr) {
      if (dynamicRoots.has(curr)) return true;
      curr = curr.parent;
    }
    return false;
  }
  const buckets = new Map();
  const toRemove = [];
  scene.updateMatrixWorld(true);
  scene.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || isDynamic(obj)) return;
    if (!obj.geometry || !obj.geometry.attributes || !obj.geometry.attributes.position) return;
    const mat = obj.material;
    if (!mat || Array.isArray(mat) || mat.transparent) return;
    const key = mat.uuid + "_" + (obj.castShadow ? 1 : 0) + "_" + (obj.receiveShadow ? 1 : 0);
    if (!buckets.has(key)) buckets.set(key, { mat, cast: obj.castShadow, receive: obj.receiveShadow, geos: [] });
    const cloned = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    if (!cloned.attributes.uv) cloned.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(cloned.attributes.position.count * 2), 2));
    cloned.applyMatrix4(obj.matrixWorld);
    buckets.get(key).geos.push(cloned);
    toRemove.push(obj);
  });
  buckets.forEach((b) => {
    if (b.geos.length < 2) { b.geos.forEach((g) => g.dispose()); return; }
    const merged = THREE.BufferGeometryUtils.mergeBufferGeometries(b.geos, false);
    b.geos.forEach((g) => g.dispose());
    if (merged) {
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, b.mat);
      mesh.castShadow = b.cast; mesh.receiveShadow = b.receive; mesh.matrixAutoUpdate = false;
      scene.add(mesh);
    }
  });
  toRemove.forEach((obj) => {
    if (!obj.material || Array.isArray(obj.material)) return;
    const key = obj.material.uuid + "_" + (obj.castShadow ? 1 : 0) + "_" + (obj.receiveShadow ? 1 : 0);
    if (buckets.get(key) && buckets.get(key).geos.length >= 2 && obj.parent) {
      obj.parent.remove(obj); obj.geometry.dispose();
    }
  });
}
