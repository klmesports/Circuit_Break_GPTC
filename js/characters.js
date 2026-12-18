/**
 * CIRCUIT BREAK: GPTC PUNALUR - Anatomical NPCs & FBX/Human Player Controller
 * KLM Esports | Version 2.3.11 (game_2.html Anatomical Design + Jump/Crouch + Low Lag)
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

const NPC_LOOKS = {
  "Abin": { shirt: 0x9e3b47, pant: 0x243b55, skin: 0xc88d64, hairScale: 1.04, hairColor: 0x14110f, hasBackpack: true, lanyardColor: 0xffd27a },
  "Bibin Raj": { shirt: 0x3b6998, pant: 0x1d2939, skin: 0xad724d, hairScale: 0.98, hairColor: 0x1a1512, hasBackpack: true, lanyardColor: 0x2ec4b6 },
  "Muhammed Ishaque": { shirt: 0x2b7a6b, pant: 0x1f2428, skin: 0xcb9572, hairScale: 1.06, hairColor: 0x12100e, hasBackpack: true, lanyardColor: 0xe0a030 },
  "Akshay": { shirt: 0xd4a238, pant: 0x2c3038, skin: 0xb47952, hairScale: 1.01, hairColor: 0x1c1714, hasBackpack: true, lanyardColor: 0xf4efe6 },
  "Rafeek Sirajudeen": { shirt: 0x24477a, pant: 0x141820, skin: 0xc68c65, hairScale: 1.0, hairColor: 0x23201e, isFaculty: true, hasGlasses: true, tieColor: 0xd96b27, blazerColor: 0x1a2636 },
  "Bini B Tr": { shirt: 0x7b2cbf, pant: 0x1f1d26, skin: 0xc9926b, hairScale: 1.05, hairColor: 0x1b1518, isFaculty: true, blazerColor: 0x3c1642 },
  "Jayan P Vijayam": { shirt: 0x6e2b2b, pant: 0x191a1e, skin: 0xba805a, hairScale: 0.96, hairColor: 0x292624, isFaculty: true, hasGlasses: true, tieColor: 0xe0a030, blazerColor: 0x2b211e },
  "Lijo": { shirt: 0x1d4e89, pant: 0x171b21, skin: 0xc38961, hairScale: 1.0, hairColor: 0x181513, isFaculty: true, tieColor: 0x2ec4b6, blazerColor: 0x162230 },
  "Namya": { shirt: 0x9b2c5b, pant: 0x1e1d24, skin: 0xc8916a, hairScale: 1.06, hairColor: 0x151113, isFaculty: true, blazerColor: 0x43182b },
  "Viswajith S": { shirt: 0x355c7d, pant: 0x191d22, skin: 0xbe845d, hairScale: 0.99, hairColor: 0x1c1917, isFaculty: true, hasGlasses: true, tieColor: 0xe63946, blazerColor: 0x1f2833 }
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
    const bustUrl = safeUrl + (safeUrl.includes("?") ? "&" : "?") + "v=2311";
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

// Anatomical Human Builder extracted from game_2.html (with detail pass + low-lag Lambert mats)
function createAnatomicalNPC(options = {}) {
  const {
    shirtColor = 0xe8dfc8,
    pantColor = 0x1e2229,
    skinColor = 0xc68a62,
    hairScale = 1.0,
    hairColor = 0x161310,
    isFaculty = false,
    isGhost = false,
    hasBackpack = false,
    hasGlasses = false,
    tieColor = null,
    blazerColor = null,
    lanyardColor = 0xffd27a
  } = options;

  const root = new THREE.Group();
  const matOpts = isGhost
    ? { color: 0x2ec4b6, transparent: true, opacity: 0.35, depthWrite: false }
    : null;

  const matShirt = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshLambertMaterial({ color: shirtColor });
  const matPant = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshLambertMaterial({ color: pantColor });
  const matSkin = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshLambertMaterial({ color: skinColor });
  const matHair = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshLambertMaterial({ color: hairColor });
  const matShoe = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshLambertMaterial({ color: 0x181a1f });
  const matGear = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshLambertMaterial({ color: 0x26292e });
  const matPack = matOpts ? new THREE.MeshBasicMaterial(matOpts) : new THREE.MeshLambertMaterial({ color: 0x3b4238 });

  // Contact shadow
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 12),
    new THREE.MeshBasicMaterial({
      color: 0x0a0705,
      transparent: true,
      opacity: isGhost ? 0.14 : 0.36,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.08;
  root.add(contactShadow);

  // Pelvis & belt
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.16, 10), matPant);
  pelvis.scale.set(1.16, 1.0, 0.76);
  pelvis.position.y = 0.86;
  root.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.196, 0.196, 0.055, 10), matGear);
  belt.scale.set(1.17, 1.0, 0.78);
  belt.position.y = 0.92;
  root.add(belt);

  // Upper body
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.90;
  root.add(upperBody);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.188, 0.58, 12), matShirt);
  torso.scale.set(1.22, 1.0, 0.74);
  torso.position.y = 0.29;
  upperBody.add(torso);

  if (!isGhost && blazerColor) {
    const matBlazer = new THREE.MeshLambertMaterial({ color: blazerColor });
    const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.54, 0.20), matBlazer);
    leftPanel.position.set(-0.175, 0.29, 0.01);
    const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.54, 0.20), matBlazer);
    rightPanel.position.set(0.175, 0.29, 0.01);
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.07), matBlazer);
    backPanel.position.set(0, 0.29, -0.105);
    upperBody.add(leftPanel, rightPanel, backPanel);
  }

  if (!isGhost && isFaculty && tieColor) {
    const matTie = new THREE.MeshLambertMaterial({ color: tieColor });
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.025), matTie);
    tie.position.set(0, 0.38, 0.178);
    upperBody.add(tie);
  }

  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.255, 12, 10), matShirt);
  shoulders.scale.set(1.25, 0.52, 0.76);
  shoulders.position.y = 0.56;
  upperBody.add(shoulders);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.06, 10), matShirt);
  collar.position.y = 0.60;
  upperBody.add(collar);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.084, 0.12, 10), matSkin);
  neck.position.y = 0.66;
  upperBody.add(neck);

  if (hasBackpack && !isGhost) {
    const packMain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.16), matPack);
    packMain.position.set(0, 0.34, -0.20);
    const packTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.14), matGear);
    packTop.position.set(0, 0.56, -0.19);
    upperBody.add(packMain, packTop);
    [-0.17, 0.17].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.4, 0.02), matGear);
      strap.position.set(sx, 0.37, 0.175);
      upperBody.add(strap);
    });
  }

  if (!isFaculty && !isGhost) {
    const matLanyard = new THREE.MeshBasicMaterial({ color: lanyardColor });
    const lanyardL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.26, 0.012), matLanyard);
    lanyardL.position.set(0.04, 0.46, 0.175);
    lanyardL.rotation.z = -0.22;
    const lanyardR = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.26, 0.012), matLanyard);
    lanyardR.position.set(0.12, 0.46, 0.175);
    lanyardR.rotation.z = 0.22;
    const idCard = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.135, 0.018), new THREE.MeshBasicMaterial({ color: 0xf4efe6 }));
    idCard.position.set(0.08, 0.31, 0.178);
    upperBody.add(lanyardL, lanyardR, idCard);
  }

  // Head + features from game_2.html detail pass
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.83;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.168, 12, 12), matSkin);
  head.scale.set(0.90, 1.10, 0.96);
  headGroup.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.178, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
  hair.scale.set(0.93 * hairScale, 1.06 * hairScale, 0.99 * hairScale);
  hair.position.set(0, 0.025, -0.012);
  headGroup.add(hair);

  if (!isGhost) {
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.06, 6), matSkin);
    nose.position.set(0, -0.015, 0.165);
    headGroup.add(nose);

    const eyeGeo = new THREE.SphereGeometry(0.019, 6, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(s * 0.055, 0.018, 0.152);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), matSkin);
      ear.scale.set(0.5, 1, 0.7);
      ear.position.set(s * 0.152, 0, 0);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), matHair);
      brow.position.set(s * 0.055, 0.052, 0.154);
      headGroup.add(eye, ear, brow);
      if (hasGlasses) {
        const frameMat = new THREE.MeshBasicMaterial({ color: 0x1b1d21 });
        const rim = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.036, 0.014), frameMat);
        rim.position.set(s * 0.055, 0.018, 0.162);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.14), frameMat);
        arm.position.set(s * 0.092, 0.022, 0.095);
        headGroup.add(rim, arm);
      }
    });
    if (hasGlasses) {
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.012, 0.014), new THREE.MeshBasicMaterial({ color: 0x1b1d21 }));
      bridge.position.set(0, 0.024, 0.164);
      headGroup.add(bridge);
    }
  }
  upperBody.add(headGroup);

  function buildArm(sideX) {
    const armGroup = new THREE.Group();
    armGroup.position.set(sideX, 0.53, 0);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.26, 8), matShirt);
    upperArm.position.y = -0.13;
    armGroup.add(upperArm);

    const elbowGroup = new THREE.Group();
    elbowGroup.position.y = -0.26;
    armGroup.add(elbowGroup);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.25, 8), matSkin);
    forearm.position.y = -0.125;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), matSkin);
    hand.scale.set(0.85, 1.15, 0.75);
    hand.position.y = -0.26;
    elbowGroup.add(forearm, hand);

    upperBody.add(armGroup);
    armGroup.elbow = elbowGroup;
    return armGroup;
  }
  const leftArm = buildArm(-0.33);
  const rightArm = buildArm(0.33);

  function buildLeg(sideX) {
    const legGroup = new THREE.Group();
    legGroup.position.set(sideX, 0.86, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.082, 0.40, 8), matPant);
    thigh.position.y = -0.20;
    legGroup.add(thigh);

    const kneeGroup = new THREE.Group();
    kneeGroup.position.y = -0.40;
    legGroup.add(kneeGroup);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.080, 0.066, 0.38, 8), matPant);
    shin.position.y = -0.19;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.085, 0.26), matShoe);
    shoe.position.set(0, -0.40, 0.045);

    kneeGroup.add(shin, shoe);
    root.add(legGroup);
    legGroup.knee = kneeGroup;
    return legGroup;
  }
  const leftLeg = buildLeg(-0.125);
  const rightLeg = buildLeg(0.125);

  const ch = {
    root,
    pelvis,
    belt,
    upperBody,
    torso,
    head: headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    isFaculty,
    activeState: "idle",
    setAnimState(state) { this.activeState = state; }
  };
  return ch;
}

function animateAnatomicalNPC(ch, nowSec) {
  if (!ch || !ch.root || !ch.root.visible) return;
  const st = ch.activeState || "idle";
  const moving = st === "walk" || st === "run" || st === "crouchWalk";
  const rate = st === "run" ? 12.0 : st === "crouchWalk" ? 5.2 : 7.5;
  const amp = st === "run" ? 0.72 : st === "crouchWalk" ? 0.34 : 0.48;
  const t = nowSec * rate;

  if (moving) {
    ch.leftLeg.rotation.x = Math.sin(t) * amp;
    ch.rightLeg.rotation.x = -Math.sin(t) * amp;
    if (ch.leftLeg.knee) ch.leftLeg.knee.rotation.x = Math.max(0, -Math.cos(t) * amp * 0.65);
    if (ch.rightLeg.knee) ch.rightLeg.knee.rotation.x = Math.max(0, Math.cos(t) * amp * 0.65);
    ch.leftArm.rotation.x = -Math.sin(t) * amp * 0.7;
    ch.rightArm.rotation.x = Math.sin(t) * amp * 0.7;
  } else {
    ch.leftLeg.rotation.x = 0;
    ch.rightLeg.rotation.x = 0;
    if (ch.leftLeg.knee) ch.leftLeg.knee.rotation.x = 0;
    if (ch.rightLeg.knee) ch.rightLeg.knee.rotation.x = 0;
    ch.leftArm.rotation.x = Math.sin(nowSec * 2.0) * 0.04;
    ch.rightArm.rotation.x = -Math.sin(nowSec * 2.0) * 0.04;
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
  const rate =
    state === "run" ? 11.5 :
    state === "walk" ? 6.8 :
    state === "crouchWalk" ? 5.2 :
    state === "jump" ? 8.0 : 2.2;
  const amp =
    state === "run" ? 0.75 :
    state === "walk" ? 0.42 :
    state === "crouchWalk" ? 0.32 :
    state === "jump" ? 0.55 : 0.06;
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
  if (refs.spine) {
    const base = baseQuats.get(refs.spine.uuid);
    if (base) refs.spine.quaternion.copy(base);
    refs.spine.rotateX(
      state === "idle" ? Math.sin(t * 0.7) * 0.03 :
      (state === "crouchIdle" || state === "crouchWalk") ? 0.25 : 0.12
    );
  }
}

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
    return createAnatomicalNPC({ shirtColor: 0xd8d3c4, pantColor: 0x1e2229, skinColor: 0xb97a55, hasBackpack: true });
  }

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
  friendsData.forEach((f) => {
    const look = NPC_LOOKS[f.name] || {};
    const npc = createAnatomicalNPC({
      shirtColor: look.shirt || 0xe8dfc8,
      pantColor: look.pant || 0x1a1e24,
      skinColor: look.skin || 0xc68a62,
      hairScale: look.hairScale || 1.0,
      hairColor: look.hairColor || 0x161310,
      lanyardColor: look.lanyardColor || 0xffd27a,
      hasBackpack: true
    });
    npc.root.position.set(f.x, 0, f.z);
    scene.add(npc.root);
    animatedHumanNPCs.push(npc);
    squadNPCs.push({ ...npc, name: f.name, homeX: f.x, homeZ: f.z, busyTimer: 0 });
  });

  const sirLook = NPC_LOOKS["Rafeek Sirajudeen"];
  rafeekSirNPC = createAnatomicalNPC({
    shirtColor: sirLook.shirt,
    pantColor: sirLook.pant,
    skinColor: sirLook.skin,
    hairScale: sirLook.hairScale,
    hairColor: sirLook.hairColor || 0x23201e,
    hasGlasses: sirLook.hasGlasses,
    tieColor: sirLook.tieColor,
    blazerColor: sirLook.blazerColor,
    isFaculty: true
  });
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
  patrolList.forEach((p) => {
    const look = NPC_LOOKS[p.name] || {};
    const npc = createAnatomicalNPC({
      shirtColor: look.shirt || 0x5c2a2a,
      pantColor: look.pant || 0x1c1c1c,
      skinColor: look.skin || 0xc68a62,
      hairScale: look.hairScale || 1.0,
      hairColor: look.hairColor || 0x161310,
      hasGlasses: look.hasGlasses,
      tieColor: look.tieColor,
      blazerColor: look.blazerColor,
      isFaculty: true
    });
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
      const npc = createAnatomicalNPC({
        shirtColor: color || 0x457b9d,
        pantColor: 0x1a1e24,
        skinColor: [0xc18760, 0xa66c49, 0xcf9a74][i % 3],
        hairScale: 0.98 + (i % 3) * 0.03,
        hasBackpack: true
      });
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
}
