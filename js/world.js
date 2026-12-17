/**
 * CIRCUIT BREAK: GPTC PUNALUR - 3D World, Varenga-Style Campus & Foliage
 * KLM Esports | Version 2.0.0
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
    g.fillStyle = "#6e6548";
    g.fillRect(0, 0, s, s);
    speckle(g, s, 110, () => `rgba(${rnd(55,95)|0},${rnd(85,120)|0},42,.38)`, 28, 85);
    speckle(g, s, 3200, () => `hsl(${rnd(18,38)},${rnd(28,48)}%,${rnd(22,46)}%)`, 1, 4);
    for (let i = 0; i < 2200; i++) {
      const x = rnd(0, s), y = rnd(0, s);
      g.strokeStyle = `hsla(${rnd(72,112)},45%,${rnd(22,42)}%,.82)`;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-6, 6), y - rnd(4, 14)); g.stroke();
    }
  }, 28);

  createProceduralTexture("concrete_path", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#9e988e";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#787269";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }, 4, 18);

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

  createProceduralTexture("wall_cream", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#e6dfd2";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(155,142,120,0.15)" : "rgba(255,255,255,0.18)";
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    ctx.fillStyle = "rgba(110,98,80,0.14)";
    ctx.fillRect(0, h - 26, w, 26);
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
    ctx.fillStyle = "#ffd27a";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("GPTC PUNALUR - S6 ELECTRONICS", 20, 32);
    ctx.fillStyle = "#ffffff";
    ctx.font = "12px monospace";
    ctx.fillText("ESP32 -> 3.3V | TX/RX CROSS | PWM", 20, 56);
    ctx.strokeStyle = "rgba(240,248,255,0.88)";
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 72, 92, 64);
    ctx.fillText("ESP32", 52, 108);
    ctx.beginPath();
    ctx.moveTo(120, 94); ctx.lineTo(190, 94);
    ctx.moveTo(120, 116); ctx.lineTo(190, 116);
    ctx.stroke();
    ctx.strokeRect(190, 72, 110, 64);
    ctx.fillText("GRID RELAY", 208, 108);
  });

  createProceduralTexture("college_sign", 1024, 256, (ctx, w, h) => {
    ctx.fillStyle = "#15110d";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#e0a030";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#ffd27a";
    ctx.font = "bold 46px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GOVERNMENT POLYTECHNIC COLLEGE", w / 2, 108);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText("PUNALUR  |  DEPT. OF ELECTRONICS", w / 2, 186);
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
  const d = { hinge, leaf, collider: col, x, y, z, width, open: false, target: 0, openAngle, label };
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
      lightSet.on = !lightSet.on;
      lightSet.lights.forEach((l) => l.visible = lightSet.on);
      lightSet.tubes.forEach((t) => t.material = lightSet.on ? archMat.tubeOn : archMat.tubeOff);
      lightSet.rockers.forEach((r) => r.rotation.x = lightSet.on ? -0.22 : 0.22);
      sfx.tone(lightSet.on ? 780 : 330, "sine", 0.07, 0.055);
    }
  });
  return sw;
}

function openGround(x, z) {
  const ax = Math.abs(x);
  return !((z < -13 && ax < 30) || (ax > 20 && ax < 31 && z > -15 && z < 25) ||
    (ax < 3 && z > -8 && z < 40) || (ax < 22.5 && z > 6 && z < 10));
}

function buildCoconutTrees(scene) {
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b4c35 });
  const frondMat = new THREE.MeshLambertMaterial({ color: 0x2f6b2c, side: THREE.DoubleSide });
  const treeSpots = [
    [-12, 6], [12, 8], [-15, 25], [14, 26], [-38, 12], [38, -8], [38, 18],
    [-42, -25], [42, -25], [-42, 32], [42, 32]
  ];
  treeSpots.forEach(([x, z]) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 6.2, 8), trunkMat);
    trunk.position.y = 3.1;
    trunk.rotation.z = rnd(-0.08, 0.08);
    g.add(trunk);
    for (let i = 0; i < 8; i++) {
      const frond = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 3.8), frondMat);
      frond.position.set(0, 6.1, 0);
      frond.rotation.y = (i / 8) * Math.PI * 2;
      frond.rotation.x = 1.15;
      frond.translateY(1.6);
      g.add(frond);
    }
    scene.add(g);
    addBoxCollider(x, 2.0, z, 0.85, 4.0, 0.85);
  });
}

function buildRainPuddlesAndHills(scene) {
  const d = new THREE.Object3D();
  const puddles = new THREE.InstancedMesh(
    new THREE.CircleGeometry(1, 20),
    new THREE.MeshPhongMaterial({ color: 0x4d5c68, specular: 0xdde6ee, shininess: 110, transparent: true, opacity: 0.48, depthWrite: false }),
    70
  );
  let n = 0;
  for (let i = 1; n < 70 && i < 600; i++) {
    const x = Math.sin(i * 12.9898) * 34, z = Math.sin(i * 78.233) * 30;
    if (!openGround(x, z)) continue;
    d.position.set(x, 0.07, z);
    d.rotation.set(-Math.PI / 2, 0, i);
    d.scale.set(0.5 + (i % 5) * 0.3, 0.3 + (i % 3) * 0.25, 1);
    d.updateMatrix();
    puddles.setMatrixAt(n++, d.matrix);
  }
  puddles.count = n;
  scene.add(puddles);

  const hills = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 8), new THREE.MeshLambertMaterial({ color: 0x35543e }), 24);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, r = 148 + (i % 3) * 14;
    d.position.set(Math.cos(a) * r, -4, Math.sin(a) * r);
    d.rotation.set(0, 0, 0);
    d.scale.set(32, 16 + ((i * 7) % 18), 32);
    d.updateMatrix();
    hills.setMatrixAt(i, d.matrix);
  }
  scene.add(hills);
}

function buildCampusWorld(scene) {
  buildAllTextures();
  const matLaterite = new THREE.MeshLambertMaterial({ map: TextureCache["laterite"] });
  const matWall = new THREE.MeshLambertMaterial({ map: TextureCache["wall_cream"] });
  const matOrange = new THREE.MeshLambertMaterial({ color: 0xd96b27 });
  const matRoof = new THREE.MeshLambertMaterial({ map: TextureCache["terracotta"] });
  const matFloor = new THREE.MeshLambertMaterial({ map: TextureCache["floor_tiles"] });
  const matPillar = new THREE.MeshLambertMaterial({ color: 0xf7f2e7 });
  const matGreenWall = new THREE.MeshLambertMaterial({ color: 0x2a593a });
  const matPath = new THREE.MeshLambertMaterial({ map: TextureCache["concrete_path"], polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), matLaterite);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  createMesh(scene, new THREE.BoxGeometry(110, 3.2, 0.8), matGreenWall, 0, 1.6, 46, false, true, true);
  createMesh(scene, new THREE.BoxGeometry(110, 3.2, 0.8), matGreenWall, 0, 1.6, -48, false, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.8, 3.2, 94), matGreenWall, -55, 1.6, -1, false, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.8, 3.2, 94), matGreenWall, 55, 1.6, -1, false, true, true);

  createMesh(scene, new THREE.BoxGeometry(58, 0.3, 10), matFloor, 0, 0.16, -19, false, true, false);
  const northOpeningsGF = [
    { x: -20, w: 2.15, h: 1.35, sillH: 1.75 }, { x: -16, w: 1.45, h: 2.55, sillH: 0 },
    { x: -8.5, w: 1.45, h: 2.55, sillH: 0 }, { x: 0, w: 2.15, h: 1.35, sillH: 1.75 },
    { x: 8.5, w: 1.45, h: 2.55, sillH: 0 }, { x: 16, w: 1.45, h: 2.55, sillH: 0 },
    { x: 22, w: 2.15, h: 1.35, sillH: 1.75 }
  ];
  buildWallWithOpenings(scene, -29, 29, 0.3, 3.9, -24, 0.5, matWall, northOpeningsGF, true);
  buildWallWithOpenings(scene, -29, 29, 4.4, 3.9, -24, 0.5, matWall, northOpeningsGF, true);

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

  const signFrame = createMesh(scene, new THREE.BoxGeometry(9.0, 2.3, 0.26), new THREE.MeshLambertMaterial({ color: 0x261f18 }), 0, 5.2, -6.58, true, true, false);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.0), new THREE.MeshBasicMaterial({ map: TextureCache["college_sign"] }));
  signFace.position.set(0, 0, 0.14);
  signFrame.add(signFace);

  createMesh(scene, new THREE.BoxGeometry(0.6, 4.4, 38), matWall, -30, 2.2, 5, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(9, 0.3, 38), matFloor, -25.5, 0.16, 5, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(9.5, 0.45, 38.5), matRoof, -25.5, 4.5, 5, false, true, false);
  buildWallWithOpenings(scene, -30, -21, 0.3, 4.1, 10, 0.45, matWall, [{ x: -25.5, w: 1.6, h: 2.7, sillH: 0 }], true);
  createMesh(scene, new THREE.BoxGeometry(0.45, 4.2, 14), matWall, -21.2, 2.1, 17, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(0.6, 4.4, 38), matWall, 30, 2.2, 5, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(9, 0.3, 38), matFloor, 25.5, 0.16, 5, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(9.5, 0.45, 38.5), matRoof, 25.5, 4.5, 5, false, true, false);
  createMesh(scene, new THREE.BoxGeometry(8.5, 4.2, 0.5), matWall, 25.5, 2.1, 6, true, true, true);

  createMesh(scene, new THREE.BoxGeometry(10, 0.38, 3.0), matFloor, -15, 4.2, -12.7, true, true, true);
  createMesh(scene, new THREE.BoxGeometry(10, 0.95, 0.22), matOrange, -15, 4.85, -11.25, true, true, true);
  for (let s = 0; s < 16; s++) {
    const progress = (s + 1) / 16;
    const stepY = progress * 4.4;
    const stepZ = -13.6 - progress * 7.2;
    const stepThick = Math.min(0.28, Math.max(0.12, stepY));
    createMesh(scene, new THREE.BoxGeometry(3.4, stepThick, 0.52), matFloor, 19.4, stepY - stepThick / 2, stepZ, false, true, false);
  }
  addBoxCollider(17.55, 2.8, -17.2, 0.25, 5.6, 7.4);
  addBoxCollider(21.25, 2.8, -17.2, 0.25, 5.6, 7.4);

  const mainWalkway = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 46), matPath);
  mainWalkway.rotation.x = -Math.PI / 2; mainWalkway.position.set(0, 0.04, 16); mainWalkway.receiveShadow = true; scene.add(mainWalkway);
  const crossWalkway = new THREE.Mesh(new THREE.PlaneGeometry(44, 3.4), matPath);
  crossWalkway.rotation.x = -Math.PI / 2; crossWalkway.position.set(0, 0.065, 8); crossWalkway.receiveShadow = true; scene.add(crossWalkway);
  createMesh(scene, new THREE.BoxGeometry(4.2, 1.1, 1.6), matOrange, 25.5, 0.55, 14, false, true, true);
  createMesh(scene, new THREE.BoxGeometry(3.2, 7.5, 3.2), matPillar, -36, 3.75, -28, false, true, true);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2.6, 16), matOrange);
  tank.position.set(-36, 8.8, -28); scene.add(tank);

  labEntranceDoor = addDoor(scene, { x: -25.5, y: 1.65, z: 10.0, width: 1.55, height: 2.65, label: "Electronics Lab", openAngle: -1.35 });
  for (const wx of [-20, 0, 22]) {
    addWindow(scene, { x: wx, y: 2.72, z: -24.0 });
    addWindow(scene, { x: wx, y: 6.62, z: -24.0 });
  }
  const labSet = { on: true, lights: [], tubes: [], rockers: [] };
  const lLight = new THREE.PointLight(0xffe5b2, 1.3, 14, 1.7);
  lLight.position.set(-25.5, 3.6, 17);
  scene.add(lLight);
  labSet.lights.push(lLight);
  labSet.tubes.push(addArchBox(scene, new THREE.BoxGeometry(1.8, 0.07, 0.12), archMat.tubeOn, -25.5, 3.92, 17, false, false));
  roomLights.push(labSet);
  addLightSwitch(scene, -26.55, 1.45, 10.28, labSet, "Electronics Lab Lights");

  [[-6, 3.9, -15.5], [6, 3.9, -15.5], [-25.5, 4.1, 17]].forEach((fc) => {
    const fg = new THREE.Group();
    fg.position.set(fc[0], fc[1], fc[2]);
    fg.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 0.18), archMat.metal));
    fg.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 2.2), archMat.metal));
    scene.add(fg);
    ceilingFans.push(fg);
  });

  buildCoconutTrees(scene);
  buildRainPuddlesAndHills(scene);
}

function initRainSystem(scene) {
  const count = 300;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 90;
    positions[i * 3 + 1] = Math.random() * 24;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  rainParticles = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xcce6ff, size: 0.16, transparent: true, opacity: 0.65 }));
  rainParticles.visible = false;
  scene.add(rainParticles);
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
    const key = obj.material.uuid + "_" + (obj.castShadow ? 1 : 0) + "_" + (obj.receiveShadow ? 1 : 0);
    if (buckets.get(key) && buckets.get(key).geos.length >= 2 && obj.parent) {
      obj.parent.remove(obj); obj.geometry.dispose();
    }
  });
}
