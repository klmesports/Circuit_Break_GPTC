/**
 * CIRCUIT BREAK: GPTC PUNALUR - FBX Player + Smooth Low-Poly Faculty/NPCs
 * KLM Esports | Version 2.3.7 (Low-Poly Articulated Faculty + Proximity LOD)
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
const fallbackTargets = [];
const lodCharacters = [];
const lowPolyAnimated = [];

const FBX_DETAIL_DIST_SQ = 18 * 18;
const MIXER_UPDATE_DIST_SQ = 26 * 26;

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
    const bustUrl = url + (url.includes("?") ? "&" : "?") + "v=237";
    loader.load(
      bustUrl,
      (obj) => {
        obj.traverse((ch) => {
          if (ch.isMesh) ch.frustumCulled = false;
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

// ഒരുപാട് ബോക്സി അല്ലാത്ത സ്മൂത്ത് ലോ-പോളി മനുഷ്യരൂപം (Capsule / Rounded shapes)
function createSmoothLowPolyCharacter(shirtColor = 0xe0a030, isFaculty = false, isMadam = false) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xc9926b });
  const shirtMat = new THREE.MeshLambertMaterial({ color: shirtColor });
  const pantMat = new THREE.MeshLambertMaterial({ color: isMadam ? 0x5c2c48 : (isFaculty ? 0x2a2f3a : 0x2c3e50) });
  const hairMat = new THREE.MeshLambertMaterial({ color: 0x1e1a18 });

  // Torso (smooth cylinder)
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.88;

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(isMadam ? 0.19 : 0.21, isMadam ? 0.23 : 0.18, 0.56, 10),
    shirtMat
  );
  torso.position.y = 0.28;
  upperBody.add(torso);

  // Shoulders (rounded)
  const shoulders = new THREE.Mesh(
    new THREE.SphereGeometry(isMadam ? 0.20 : 0.22, 10, 8),
    shirtMat
  );
  shoulders.scale.set(1.1, 0.45, 0.72);
  shoulders.position.y = 0.54;
  upperBody.add(shoulders);

  // Neck & Head
  const head = new THREE.Group();
  head.position.y = 0.74;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), skinMat);
  head.add(skull);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.152, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hair.position.y = 0.01;
  head.add(hair);
  upperBody.add(head);

  // Arms
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 0.50, 0);
    const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.46, 8), skinMat);
    armMesh.position.y = -0.22;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.058, 0.18, 8), shirtMat);
    sleeve.position.y = -0.07;
    pivot.add(armMesh, sleeve);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  upperBody.add(leftArm, rightArm);

  g.add(upperBody);

  // Legs
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.105, 0.84, 0);
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.76, 8), pantMat);
    legMesh.position.y = -0.38;
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), hairMat);
    shoe.scale.set(0.95, 0.55, 1.45);
    shoe.position.set(0, -0.78, 0.03);
    pivot.add(legMesh, shoe);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  g.add(leftLeg, rightLeg);

  return { group: g, upperBody, head, leftArm, rightArm, leftLeg, rightLeg };
}

async function preloadFBXAssets() {
  if (FBX_ASSETS.loaded) return FBX_ASSETS;
  if (typeof THREE.FBXLoader === "undefined") return FBX_ASSETS;

  const loader = new THREE.FBXLoader();
  // സാറന്മാർക്ക് FBX വേണ്ടാത്തതിനാൽ student + animations മാത്രം ലോഡ് ചെയ്യുന്നു (ലാഗ് & ഡാറ്റ കുറയും)
  const [student, idle, walk, run] = await Promise.all([
    loadFBXFile(loader, "./models/student.fbx"),
    loadFBXFile(loader, "./models/Unarmed%20Idle%2001.fbx"),
    loadFBXFile(loader, "./models/Walking.fbx"),
    loadFBXFile(loader, "./models/Running%20%281%29.fbx")
  ]);

  FBX_ASSETS.models.student = student;
  FBX_ASSETS.models.sir = null;
  FBX_ASSETS.models.madam = null;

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
  const rate = state === "run" ? 11.5 : state === "walk" ? 6.8 : 2.2;
  const amp = state === "run" ? 0.75 : state === "walk" ? 0.42 : 0.06;
  const t = nowSec * rate;

  const restore = (bone, rotX, rotZ) => {
    if (!bone) return;
    const base = baseQuats.get(bone.uuid);
    if (base) bone.quaternion.copy(base);
    if (rotX) bone.rotateX(rotX);
    if (rotZ) bone.rotateZ(rotZ);
  };

  restore(refs.leftArm, Math.sin(t) * amp * 0.45, 0.95 + Math.sin(t * 0.5) * 0.04);
  restore(refs.rightArm, -Math.sin(t) * amp * 0.45, -0.95 - Math.sin(t * 0.5) * 0.04);
  restore(refs.leftForeArm, -Math.max(0.25, 0.65 + Math.sin(t) * amp * 0.35), 0);
  restore(refs.rightForeArm, -Math.max(0.25, 0.65 - Math.sin(t) * amp * 0.35), 0);
  restore(refs.leftUpLeg, -Math.sin(t) * amp, 0);
  restore(refs.rightUpLeg, Math.sin(t) * amp, 0);
  restore(refs.leftLeg, -Math.max(0, Math.cos(t) * amp * 0.6), 0);
  restore(refs.rightLeg, -Math.max(0, -Math.cos(t) * amp * 0.6), 0);
  if (refs.spine) {
    const base = baseQuats.get(refs.spine.uuid);
    if (base) refs.spine.quaternion.copy(base);
    refs.spine.rotateX(state === "idle" ? Math.sin(t * 0.7) * 0.03 : 0.12);
  }
}

function attachFBXCharacter(scene, modelKey, options = {}) {
  const { isFaculty = false, shirtColor = null, alwaysHighDetail = false, skipFBX = false } = options;
  const isMadam = modelKey === "madam";
  const root = new THREE.Group();

  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 12),
    new THREE.MeshBasicMaterial({
      color: 0x0a0705,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.08;
  root.add(contactShadow);

  const defaultColor = isMadam ? 0x9b2c5a : (isFaculty ? 0x3b5998 : 0xe0a030);
  const lowPoly = createSmoothLowPolyCharacter(shirtColor || defaultColor, isFaculty, isMadam);
  root.add(lowPoly.group);

  const src = (skipFBX || isFaculty) ? null : FBX_ASSETS.models[modelKey];
  let mixer = null;
  const actions = {};
  let meshGroup = null;
  let hasRealMesh = false;

  if (src) {
    meshGroup = safeCloneFBX(src);
    meshGroup.traverse((child) => {
      if (child.isMesh) {
        hasRealMesh = true;
        child.castShadow = alwaysHighDetail;
        child.receiveShadow = false;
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
      ["idle", "walk", "run"].forEach((k) => {
        const rawClip = FBX_ASSETS.anims[k];
        if (rawClip) {
          const clip = normalizeMixamoClip(rawClip, boneMap);
          const act = mixer.clipAction(clip);
          act.enabled = true;
          act.paused = false;
          act.setLoop(THREE.LoopRepeat, Infinity);
          act.setEffectiveTimeScale(1);
          actions[k] = act;
        }
      });
      if (actions.idle) actions.idle.reset().setEffectiveWeight(1).play();
      else if (actions.walk) actions.walk.reset().setEffectiveWeight(1).play();
      allMixers.push(mixer);
    }
  }

  if (hasRealMesh && !alwaysHighDetail) {
    meshGroup.visible = false;
    lowPoly.group.visible = true;
  } else if (hasRealMesh) {
    meshGroup.visible = true;
    lowPoly.group.visible = false;
  }

  scene.add(root);

  const refs = indexBones(meshGroup);
  const baseQuats = new Map();
  if (meshGroup) {
    meshGroup.traverse((d) => {
      if (d.isBone) baseQuats.set(d.uuid, d.quaternion.clone());
    });
  }

  const ch = {
    root,
    meshGroup,
    lowPolyGroup: lowPoly.group,
    hasRealMesh,
    alwaysHighDetail,
    mixer,
    actions,
    activeState: "idle",
    setAnimState(state) {
      const nextAct = this.actions[state] || this.actions.idle;
      const prevAct = this.actions[this.activeState];
      if (nextAct && (!nextAct.isRunning() || this.activeState !== state)) {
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
    upperBody: lowPoly.upperBody,
    head: lowPoly.head,
    leftArm: lowPoly.leftArm,
    rightArm: lowPoly.rightArm,
    leftLeg: lowPoly.leftLeg,
    rightLeg: lowPoly.rightLeg,
    isFaculty
  };

  if (hasRealMesh && refs.hips) {
    fallbackTargets.push({ ch, refs, baseQuats, hips: refs.hips });
  } else {
    lowPolyAnimated.push(ch);
  }
  lodCharacters.push(ch);
  return ch;
}

function updateCharacterMixers(dt, camera = null) {
  const nowSec = performance.now() * 0.001;
  const clampedDt = Math.min(dt, 0.05);
  const camPos = camera ? camera.position : (playerChar && playerChar.root ? playerChar.root.position : null);

  for (let i = 0; i < lodCharacters.length; i++) {
    const ch = lodCharacters[i];
    if (!ch || !ch.root || !ch.root.visible) {
      if (ch && ch.mixer) {
        Object.values(ch.actions).forEach((a) => { a.paused = true; });
      }
      continue;
    }

    const distSq = camPos ? ch.root.position.distanceToSquared(camPos) : 0;
    const useFBX = ch.hasRealMesh && (ch.alwaysHighDetail || distSq <= FBX_DETAIL_DIST_SQ);

    if (ch.hasRealMesh && ch.meshGroup && ch.lowPolyGroup) {
      ch.meshGroup.visible = useFBX;
      ch.lowPolyGroup.visible = !useFBX;
    }

    const shouldAnimate = useFBX && (!camPos || ch.alwaysHighDetail || distSq <= MIXER_UPDATE_DIST_SQ);
    if (ch.mixer) {
      Object.values(ch.actions).forEach((a) => { a.paused = !shouldAnimate; });
      if (shouldAnimate) ch.mixer.update(clampedDt);
    }
  }

  // സ്മൂത്ത് ലോ-പോളി സാറന്മാർക്ക് ലളിതമായ നടപ്പ് / ഇളക്കം
  for (let i = 0; i < lowPolyAnimated.length; i++) {
    const ch = lowPolyAnimated[i];
    if (!ch.root || !ch.root.visible) continue;
    const state = ch.activeState || "idle";
    const speed = state === "run" ? 10 : (state === "walk" ? 5.5 : 1.8);
    const amp = state === "run" ? 0.65 : (state === "walk" ? 0.42 : 0.04);
    const t = nowSec * speed + i;
    ch.leftLeg.rotation.x = Math.sin(t) * amp;
    ch.rightLeg.rotation.x = -Math.sin(t) * amp;
    ch.leftArm.rotation.x = -Math.sin(t) * amp * 0.7;
    ch.rightArm.rotation.x = Math.sin(t) * amp * 0.7;
  }

  for (let i = 0; i < fallbackTargets.length; i++) {
    const entry = fallbackTargets[i];
    const ch = entry.ch;
    if (!ch || !ch.root || !ch.root.visible || !ch.hasRealMesh) continue;
    if (ch.meshGroup && !ch.meshGroup.visible) continue;

    const distSq = camPos ? ch.root.position.distanceToSquared(camPos) : 0;
    if (!ch.alwaysHighDetail && camPos && distSq > MIXER_UPDATE_DIST_SQ) continue;

    const hasActions = ch.actions && Object.keys(ch.actions).length > 0;
    const base = entry.baseQuats.get(entry.hips.uuid);
    const mixerMoved = base ? entry.hips.quaternion.angleTo(base) > 0.015 : false;
    if (!hasActions || !mixerMoved) {
      applyBoneFallback(entry, nowSec);
    }
  }
}

function initCharactersAndNPCs(scene) {
  playerChar = attachFBXCharacter(scene, "student", { label: getDisplayName(), isFaculty: false, alwaysHighDetail: true });

  ghostChar = attachFBXCharacter(scene, "student", { label: "ടോപ്പ് 1 റെക്കോർഡ്", isFaculty: false, skipFBX: true });
  ghostChar.root.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      obj.material = new THREE.MeshBasicMaterial({ color: 0x2ec4b6, transparent: true, opacity: 0.35, depthWrite: false });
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

  // സാറന്മാർക്ക് എല്ലാം സ്മൂത്ത് ലോ-പോളി (FBX ഒഴിവാക്കി)
  rafeekSirNPC = attachFBXCharacter(scene, "sir", { label: "Rafeek Sirajudeen", isFaculty: true, skipFBX: true, shirtColor: 0x2c5282 });
  rafeekSirNPC.root.position.set(-2.0, 0.3, -20.5);
  rafeekSirNPC.teaching = true;

  const patrolList = [
    { name: "Bini B Tr", key: "madam", x1: -12, z1: -15.2, x2: 12, z2: -15.2, y: 4.4, speed: 2.6, range: 9.5, color: 0x9b2c5a },
    { name: "Jayan P Vijayam", key: "sir", x1: -16, z1: -3, x2: 16, z2: -3, y: 0, speed: 2.3, range: 8.5, color: 0x3b6e8c },
    { name: "Lijo", key: "sir", x1: 23, z1: -8, x2: 23, z2: 10, y: 0, speed: 2.2, range: 8.0, color: 0x4a5568 },
    { name: "Namya", key: "madam", x1: -19, z1: -10, x2: -19, z2: 8, y: 0, speed: 2.1, range: 8.0, color: 0x2f855a },
    { name: "Viswajith S", key: "sir", x1: -10, z1: 16, x2: 14, z2: 16, y: 0, speed: 2.5, range: 9.0, color: 0x744210 }
  ];
  patrolList.forEach((p) => {
    const npc = attachFBXCharacter(scene, p.key, { label: p.name, isFaculty: true, skipFBX: true, shirtColor: p.color });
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
    const npc = attachFBXCharacter(scene, "student", { label: name, isFaculty: false, shirtColor: color, skipFBX: true });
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
