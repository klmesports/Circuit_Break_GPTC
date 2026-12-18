/**
 * CIRCUIT BREAK: GPTC PUNALUR - FBX 3D Characters, NPCs & Animation Mixer
 * KLM Esports | Version 2.3.6 (Bone Remap + Safe CrossFade + Jump/Crouch Anims)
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
  if (!clip || !Array.isArray(clip.tracks)) return clip;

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

  return tracks.length > 0 ? new THREE.AnimationClip(clip.name, clip.duration, tracks) : clip;
}

function loadFBXFile(loader, url) {
  return new Promise((resolve) => {
    const safeUrl = encodeURI(url);
    const bustUrl = safeUrl + (safeUrl.includes("?") ? "&" : "?") + "v=236";
    loader.load(
      bustUrl,
      (obj) => {
        let meshCount = 0;
        obj.traverse((ch) => {
          if (ch.isMesh) {
            meshCount++;
            ch.frustumCulled = false;
          }
        });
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

function createFallbackMesh(shirtColor = 0xe0a030) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 1.32, 12),
    new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.7 })
  );
  body.position.y = 0.88;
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
  if (typeof THREE.FBXLoader === "undefined") return FBX_ASSETS;

  const loader = new THREE.FBXLoader();
  const [
    student,
    sir,
    madam,
    idle,
    walk,
    run,
    jump,
    crouchIdle,
    crouchWalk
  ] = await Promise.all([
    loadFBXFile(loader, "./models/student.fbx"),
    loadFBXFile(loader, "./models/sir.fbx"),
    loadFBXFile(loader, "./models/madam.fbx"),
    loadFBXFile(loader, "./models/idle.fbx"),
    loadFBXFile(loader, "./models/walk.fbx"),
    loadFBXFile(loader, "./models/run.fbx"),
    loadFBXFile(loader, "./models/Jumping.fbx"),
    loadFBXFile(loader, "./models/Crouching Idle.fbx"),
    loadFBXFile(loader, "./models/Crouched Walking (1).fbx")
  ]);

  FBX_ASSETS.models.student = student;
  FBX_ASSETS.models.sir = sir || student;
  FBX_ASSETS.models.madam = madam || student;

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
  FBX_ASSETS.anims.jump = pickClip(jump) || FBX_ASSETS.anims.idle;
  FBX_ASSETS.anims.crouchIdle = pickClip(crouchIdle) || FBX_ASSETS.anims.idle;
  FBX_ASSETS.anims.crouchWalk = pickClip(crouchWalk) || FBX_ASSETS.anims.crouchIdle || FBX_ASSETS.anims.walk;

  FBX_ASSETS.loaded = true;
  return FBX_ASSETS;
}

function indexBones(meshGroup) {
  const bones = [];
  if (!meshGroup) return bones;
  meshGroup.traverse((d) => {
    if (d.isBone && d.name) bones.push(d);
  });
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
    state === "jump" ? 0.65 : 0.06;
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
        if (shirtColor && child.material && child.material.color) {
          child.material = child.material.clone();
          child.material.color.multiply(new THREE.Color(shirtColor));
        }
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
      });
      if (actions.idle) actions.idle.reset().setEffectiveWeight(1).play();
      else if (actions.walk) actions.walk.reset().setEffectiveWeight(1).play();
      allMixers.push(mixer);
    }
  }

  if (!hasRealMesh) {
    meshGroup = createFallbackMesh(shirtColor || (isFaculty ? 0x8b2635 : 0xe0a030));
    root.add(meshGroup);
  }

  scene.add(root);

  const refs = indexBones(meshGroup);
  const baseQuats = new Map();
  if (meshGroup) {
    meshGroup.traverse((d) => {
      if (d.isBone) baseQuats.set(d.uuid, d.quaternion.clone());
    });
  }

  const dummyJoint = { rotation: { x: 0, y: 0, z: 0 }, position: { y: 0 }, knee: { rotation: { x: 0 } }, elbow: { rotation: { x: 0 } } };
  const ch = {
    root,
    meshGroup,
    mixer,
    actions,
    activeState: "idle",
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
          prevAct.crossFadeTo(nextAct, 0.18, false);
        } else {
          nextAct.reset().setEffectiveWeight(1).play();
        }
      }
      this.activeState = state;
    },
    upperBody: { position: { y: 0.9 }, rotation: { x: 0 } },
    head: dummyJoint,
    leftArm: dummyJoint,
    rightArm: dummyJoint,
    leftLeg: dummyJoint,
    rightLeg: dummyJoint,
    isFaculty
  };

  if (hasRealMesh && refs.hips) {
    fallbackTargets.push({ ch, refs, baseQuats, hips: refs.hips });
  }
  return ch;
}

function updateCharacterMixers(dt) {
  const nowSec = performance.now() * 0.001;
  for (let i = 0; i < allMixers.length; i++) {
    allMixers[i].update(dt);
  }
  for (let i = 0; i < fallbackTargets.length; i++) {
    const entry = fallbackTargets[i];
    const hasActions = entry.ch.actions && Object.keys(entry.ch.actions).length > 0;
    const base = entry.baseQuats.get(entry.hips.uuid);
    const mixerMoved = base ? entry.hips.quaternion.angleTo(base) > 0.015 : false;
    if (!hasActions || !mixerMoved) {
      applyBoneFallback(entry, nowSec);
    }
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
  if (!ch || !look || !ch.root) return;
  const bScale = look.buildScale || 1.0;
  const hScale = look.heightScale || 1.0;
  ch.root.scale.set(bScale, hScale, bScale);
}
