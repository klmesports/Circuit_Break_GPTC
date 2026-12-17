/**
 * CIRCUIT BREAK: GPTC PUNALUR - Detailed Human Characters, NPCs & Lobby Swap
 * KLM Esports | Version 2.0.0
 */

let playerChar = null;
let ghostChar = null;
let rafeekSirNPC = null;
let missionBeacon = null;
const squadNPCs = [];
const facultyNPCs = [];
const cast = {};

function createNameSprite(text, bgColor = "rgba(23,18,12,0.9)", textColor = "#ffd27a") {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(10, 10, 300, 44, 10);
  ctx.fill();
  ctx.strokeStyle = textColor;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, 160, 40);
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(2.4, 0.46, 1);
  sprite.position.y = 2.38;
  return sprite;
}

function createHumanCharacter(scene, options) {
  const { shirtColor, pantColor, skinColor = 0xc9926b, label = "", isFaculty = false, hasBackpack = false } = options;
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

  if (!isFaculty) {
    const idCard = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.015), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
    idCard.position.set(0.08, 0.32, 0.165);
    upperBody.add(idCard);
    const lanyardMat = new THREE.MeshLambertMaterial({ color: 0x1d4e9e });
    [-1, 1].forEach((s) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.26, 0.008), lanyardMat);
      l.position.set(0.08 + s * 0.035, 0.49, 0.182);
      l.rotation.z = -s * 0.28;
      upperBody.add(l);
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

  const tagSprite = label ? createNameSprite(label, isFaculty ? "rgba(120,24,24,0.92)" : "rgba(23,18,12,0.9)", isFaculty ? "#ffffff" : "#ffd27a") : null;
  if (tagSprite) root.add(tagSprite);
  scene.add(root);
  return { root, pelvis, belt, upperBody, torso, head: headGroup, leftArm, rightArm, leftLeg, rightLeg, tagSprite };
}

function initCharactersAndNPCs(scene) {
  playerChar = createHumanCharacter(scene, { shirtColor: 0xf2ebd9, pantColor: 0x1e2229, label: getDisplayName(), isFaculty: false, hasBackpack: true });
  ghostChar = createHumanCharacter(scene, { shirtColor: 0x2ec4b6, pantColor: 0x2ec4b6, label: "ടോപ്പ് 1 റെക്കോർഡ്", isFaculty: false });
  ghostChar.root.traverse((obj) => {
    if (obj.material) { obj.material = obj.material.clone(); obj.material.transparent = true; obj.material.opacity = 0.35; }
  });
  ghostChar.root.visible = false;

  const friendsData = [
    { name: "Abin", x: -3.2, z: -6.5 },
    { name: "Bibin Raj", x: 3.4, z: -6.5 },
    { name: "Muhammed Ishaque", x: 22.5, z: 12.5 },
    { name: "Akshay", x: -18.5, z: 4.5 }
  ];
  friendsData.forEach((f) => {
    const npc = createHumanCharacter(scene, { shirtColor: 0xe8dfc8, pantColor: 0x1a1e24, label: f.name, isFaculty: false });
    npc.root.position.set(f.x, 0, f.z);
    squadNPCs.push({ ...npc, name: f.name, homeX: f.x, homeZ: f.z, busyTimer: 0 });
  });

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

  CAST.forEach(([name, , color], i) => {
    cast[name] = createHumanCharacter(scene, { shirtColor: color, pantColor: 0x1a1e24, label: name, hasBackpack: true });
    cast[name].root.position.set(-7 + i * 2.8, 0, -3);
    cast[name].root.visible = false;
  });

  missionBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 3.6, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  scene.add(missionBeacon);
}

function paintCharacter(ch, [shirt, pant, skin, h]) {
  if (!ch) return;
  ch.torso.material.color.setHex(shirt);
  ch.pelvis.material.color.setHex(pant);
  ch.head.children[0].material.color.setHex(skin);
  ch.head.children[1].scale.set(0.93 * h, 1.06 * h, 0.99 * h);
}
