/**
 * CIRCUIT BREAK: GPTC PUNALUR - FBX 3D Characters, NPCs & Animation Mixer
 * KLM Esports | Version 2.3.1 (Safe Clone + Auto-Scale + Fallback Mesh)
 */

let playerChar = null;
let ghostChar = null;
let rafeekSirNPC = null;
let missionBeacon = null;
const squadNPCs = [];
const facultyNPCs = [];
const cast = {};

const FBX_ASSETS = {
  models: { student: null, sir: null, madam: null },
  anims: { idle: null, walk: null, run: null },
  loaded: false
};

const allMixers = [];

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

function loadFBXFile(loader, url) {
  return new Promise((resolve) => {
    loader.load(
      url,
      (obj) => resolve(obj),
      undefined,
      (err) => {
        console.error("[FBX FAIL]", url, err);
        resolve(null);
      }
    );
  });
}

function safeCloneFBX(src) {
  if (!src) return null;
  if (THREE.SkeletonUtils && typeof THREE.SkeletonUtils.clone === "function") {
    return THREE.SkeletonUtils.clone(src);
  }
  const cloned = src.clone(true);
  const bones = {};
  cloned.traverse((d) => { if (d.isBone) bones[d.name] = d; });
  cloned.traverse((d) => {
    if (d.isSkinnedMesh && d.skeleton) {
      const newBones = d.skeleton.bones.map((b) => bones[b.name] || b);
      d.bind(new THREE.Skeleton(newBones, d.skeleton.boneInverses));
    }
  });
  return cloned;
}

function createFallbackMesh(shirtColor = 0xe0a030) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.26, 0.9, 4, 8) : new THREE.CylinderGeometry(0.26, 0.28, 1.35, 12),
    new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.7 })
  );
  body.position.y = 0.92;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xc9926b, roughness: 0.6 })
  );
  head.position.y = 1.72;
  g.add(body, head);
  return g;
}

async function preloadFBXAssets() {
  if (FBX_ASSETS.loaded) return FBX_ASSETS;
  if (typeof THREE.FBXLoader === "undefined") {
    console.error("[FBX] THREE.FBXLoader missing! Check index.html script URL.");
    return FBX_ASSETS;
  }
  const loader = new THREE.FBXLoader();
  const [student, sir, madam, idle, walk, run] = await Promise.all([
    loadFBXFile(loader, "./models/student.fbx"),
    loadFBXFile(loader, "./models/sir.fbx"),
    loadFBXFile(loader, "./models/madam.fbx"),
    loadFBXFile(loader, "./models/idle.fbx"),
    loadFBXFile(loader, "./models/walk.fbx"),
    loadFBXFile(loader, "./models/run.fbx")
  ]);

  FBX_ASSETS.models.student = student;
  FBX_ASSETS.models.sir = sir || student;
  FBX_ASSETS.models.madam = madam || student;

  if (idle && idle.animations && idle.animations[0]) FBX_ASSETS.anims.idle = idle.animations[0];
  if (walk && walk.animations && walk.animations[0]) FBX_ASSETS.anims.walk = walk.animations[0];
  if (run && run.animations && run.animations[0]) FBX_ASSETS.anims.run = run.animations[0];

  console.log("[FBX] Loaded:", {
    student: !!student,
    sir: !!sir,
    madam: !!madam,
    idle: !!FBX_ASSETS.anims.idle,
    walk: !!FBX_ASSETS.anims.walk,
    run: !!FBX_ASSETS.anims.run
  });

  FBX_ASSETS.loaded = true;
  return FBX_ASSETS;
}

function attachFBXCharacter(scene, modelKey, options = {}) {
  const { label = "", isFaculty = false, shirtColor = null } = options;
  const root = new THREE.Group();

  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 16),
    new THREE.MeshBasicMaterial({
      color: 0x0a0705,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.08;
  root.add(contactShadow);

  const src = FBX_ASSETS.models[modelKey] || FBX_ASSETS.models.student;
  let mixer = null;
  let actions = {};
  let meshGroup = null;

  if (src) {
    meshGroup = safeCloneFBX(src);
    const box = new THREE.Box3().setFromObject(meshGroup);
    const height = box.max.y - box.min.y;
    const s = height > 20 ? 0.01 : 1.0;
    meshGroup.scale.setScalar(s);

    box.setFromObject(meshGroup);
    if (isFinite(box.min.y)) meshGroup.position.y -= box.min.y;

    meshGroup.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (shirtColor && child.material && child.material.color) {
          child.material = child.material.clone();
          child.material.color.multiply(new THREE.Color(shirtColor));
        }
      }
    });
    root.add(meshGroup);

    mixer = new THREE.AnimationMixer(meshGroup);
    ["idle", "walk", "run"].forEach((k) => {
      if (FBX_ASSETS.anims[k]) {
        const act = mixer.clipAction(FBX_ASSETS.anims[k]);
        act.play();
        act.setEffectiveWeight(k === "idle" ? 1 : 0);
        actions[k] = act;
      }
    });
    allMixers.push(mixer);
  } else {
    meshGroup = createFallbackMesh(shirtColor || (isFaculty ? 0x8b2635 : 0xe0a030));
    root.add(meshGroup);
  }

  const tagSprite = label
    ? createNameSprite(label, isFaculty ? "rgba(120,24,24,0.92)" : "rgba(23,18,12,0.9)", isFaculty ? "#ffffff" : "#ffd27a")
    : null;
  if (tagSprite) root.add(tagSprite);

  scene.add(root);

  const dummyJoint = { rotation: { x: 0, y: 0, z: 0 }, position: { y: 0 }, knee: { rotation: { x: 0 } }, elbow: { rotation: { x: 0 } } };
  return {
    root,
    meshGroup,
    mixer,
    actions,
    activeState: "idle",
    setAnimState(state) {
      if (this.activeState === state || !this.actions[state]) return;
      const nextAct = this.actions[state];
      const prevAct = this.actions[this.activeState];
      if (prevAct) prevAct.crossFadeTo(nextAct, 0.2, false);
      nextAct.setEffectiveWeight(1).play();
      this.activeState = state;
    },
    upperBody: { position: { y: 0.9 }, rotation: { x: 0 } },
    head: dummyJoint,
    leftArm: dummyJoint,
    rightArm: dummyJoint,
    leftLeg: dummyJoint,
    rightLeg: dummyJoint,
    tagSprite,
    isFaculty
  };
}

function updateCharacterMixers(dt) {
  for (let i = 0; i < allMixers.length; i++) {
    allMixers[i].update(dt);
  }
}

function initCharactersAndNPCs(scene) {
  playerChar = attachFBXCharacter(scene, "student", { label: getDisplayName(), isFaculty: false });

  ghostChar = attachFBXCharacter(scene, "student", { label: "ടോപ്പ് 1 റെക്കോർഡ്", isFaculty: false });
  ghostChar.root.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      obj.material = new THREE.MeshLambertMaterial({ color: 0x2ec4b6, transparent: true, opacity: 0.35, depthWrite: false });
    }
  });
  ghostChar.root.visible = false;

  const friendsData = [
    { name: "Abin", x: -3.2, z: -6.5, color: 0xd9c3a5 },
    { name: "Bibin Raj", x: 3.4, z: -6.5, color: 0xcbe2f0 },
    { name: "Muhammed Ishaque", x: 22.5, z: 12.5, color: 0xf0e4cf },
    { name: "Akshay", x: -18.5, z: 4.5, color: 0xe6e4de }
  ];
  friendsData.forEach((f) => {
    const npc = attachFBXCharacter(scene, "student", { label: f.name, isFaculty: false, shirtColor: f.color });
    npc.root.position.set(f.x, 0, f.z);
    squadNPCs.push({ ...npc, name: f.name, homeX: f.x, homeZ: f.z, busyTimer: 0 });
  });

  rafeekSirNPC = attachFBXCharacter(scene, "sir", { label: "Rafeek Sirajudeen", isFaculty: true });
  rafeekSirNPC.root.position.set(-2.0, 0.3, -20.5);
  rafeekSirNPC.teaching = true;

  const patrolList = [
    { name: "Bini B Tr", key: "madam", x1: -12, z1: -15.2, x2: 12, z2: -15.2, y: 4.4, speed: 2.6, range: 9.5 },
    { name: "Jayan P Vijayam", key: "sir", x1: -16, z1: -3, x2: 16, z2: -3, y: 0, speed: 2.3, range: 8.5 },
    { name: "Lijo", key: "sir", x1: 23, z1: -8, x2: 23, z2: 10, y: 0, speed: 2.2, range: 8.0 },
    { name: "Namya", key: "madam", x1: -19, z1: -10, x2: -19, z2: 8, y: 0, speed: 2.1, range: 8.0 },
    { name: "Viswajith S", key: "sir", x1: -10, z1: 16, x2: 14, z2: 16, y: 0, speed: 2.5, range: 9.0 }
  ];
  patrolList.forEach((p) => {
    const npc = attachFBXCharacter(scene, p.key, { label: p.name, isFaculty: true });
    npc.root.position.set(p.x1, p.y, p.z1);
    const cone = new THREE.Mesh(
      new THREE.RingGeometry(0.4, p.range, 20, 1, -Math.PI / 6, Math.PI / 3),
      new THREE.MeshBasicMaterial({ color: 0xe63946, transparent: true, opacity: 0.24, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
    );
    cone.rotation.x = -Math.PI / 2;
    cone.rotation.z = -Math.PI / 2;
    cone.position.y = 0.095;
    npc.root.add(cone);
    facultyNPCs.push({ ...npc, ...p, baseSpeed: p.speed, targetEnd: true, distractedTimer: 0 });
  });

  CAST.forEach(([name, , color], i) => {
    const npc = attachFBXCharacter(scene, "student", { label: name, isFaculty: false, shirtColor: color });
    npc.root.position.set(-7 + i * 2.8, 0, -3);
    npc.root.visible = false;
    cast[name] = npc;
  });

  missionBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 3.6, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  scene.add(missionBeacon);
}

function paintCharacter(ch, look) {
  if (!ch || !look || !ch.meshGroup) return;
  const bScale = look.buildScale || 1.0;
  const hScale = look.heightScale || 1.0;
  ch.root.scale.set(bScale, hScale, bScale);
}
