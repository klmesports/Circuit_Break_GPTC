/**
 * CIRCUIT BREAK: GPTC PUNALUR - Collision, Staircase, Water Tank & Roof Physics
 * KLM Esports | Version 2.3.40
 */

const colliders = [];

function addBoxCollider(x, y, z, w, h, d) {
  colliders.push({
    minX: x - w / 2, maxX: x + w / 2,
    minY: y - h / 2, maxY: y + h / 2,
    minZ: z - d / 2, maxZ: z + d / 2
  });
}

function resolveHorizontalCollisions(nx, nz, py) {
  const radius = 0.38;
  let finalX = nx, finalZ = nz;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (py + 1.65 <= c.minY || py + 0.45 >= c.maxY) continue;
    if (finalX + radius > c.minX && finalX - radius < c.maxX && finalZ + radius > c.minZ && finalZ - radius < c.maxZ) {
      const left=(finalX+radius)-c.minX, right=c.maxX-(finalX-radius);
      const front=(finalZ+radius)-c.minZ, back=c.maxZ-(finalZ-radius);
      const min=Math.min(left,right,front,back);
      if(min===left) finalX=c.minX-radius; else if(min===right) finalX=c.maxX+radius;
      else if(min===front) finalZ=c.minZ-radius; else finalZ=c.maxZ+radius;
    }
  }
  return { x: finalX, z: finalZ };
}

function getWaterTankFloorY(x, z, currentY) {
  // Water tank center: (-36, -28)
  const cx = -36, cz = -28;
  const dx = x - cx, dz = z - cz;
  const dist = Math.hypot(dx, dz);

  // 1. Spiral / rounded staircase around the tank tower (from y=0 up to y=7.6)
  // Radius between 2.25 and 4.35
  if (dist >= 2.25 && dist <= 4.35) {
    let angle = Math.atan2(dz, dx); // -PI to PI
    if (angle < 0) angle += Math.PI * 2; // 0 to 2*PI
    // Ramp starts at angle 0 (east side, facing building) and spirals counter-clockwise 1.5 turns (3*PI)
    // We check both the first turn (0..2PI) and the upper overlapping turn (2PI..3PI)
    const turns = [angle, angle + Math.PI * 2];
    for (let i = 0; i < turns.length; i++) {
      const a = turns[i];
      if (a <= Math.PI * 3.05) {
        const progress = Math.max(0, Math.min(1, a / (Math.PI * 3)));
        const stepH = progress * 7.6;
        if (currentY >= stepH - 0.95 && currentY <= stepH + 1.25) {
          return stepH;
        }
      }
    }
  }

  // 2. Top of the Open Box Water Tank (outer box: 5.0m x 5.0m, centered at -36, -28)
  // Outer rim ledge top is at y = 9.45; inner water surface is at y = 8.45
  if (Math.abs(dx) <= 2.75 && Math.abs(dz) <= 2.75) {
    const inWaterInterior = Math.abs(dx) < 1.85 && Math.abs(dz) < 1.85;
    if (!inWaterInterior && currentY >= 8.35) {
      return 9.45; // Stand on the outer rim ledge
    }
    if (inWaterInterior && currentY >= 7.2) {
      return 8.45; // Float/stand on the water surface inside the tank so player can jump back out
    }
  }

  // 3. Tank support deck / platform under the box (y = 7.6)
  if (Math.abs(dx) <= 3.1 && Math.abs(dz) <= 3.1 && currentY >= 6.8 && currentY < 8.4) {
    return 7.6;
  }

  return -1;
}

function getFloorHeightAt(x, z, currentY) {
  // Check Water Tank (spiral stairs, rim, water surface) first
  const wtY = getWaterTankFloorY(x, z, currentY);
  if (wtY >= 0) return wtY;

  // Main North Building Roof (sloped terracotta roof centered at x=0, y=8.85, z=-19, size 60 x 12.6, rotX=0.12)
  if (x >= -30.2 && x <= 30.2 && z >= -25.4 && z <= -12.6 && currentY >= 7.2) {
    const roofY = 9.05 - (z - (-19)) * Math.tan(0.12);
    if (currentY >= roofY - 1.15) return roofY;
  }

  // Stair run and upper corridor.
  if (x >= 17.65 && x <= 21.15 && z <= -13.2 && z >= -21.4) {
    const progress = Math.max(0, Math.min(1, (-13.6 - z) / 7.2));
    const stairH = progress * 4.4;
    if (currentY >= stairH - 0.85) return stairH;
  }
  const inMainUpper = x >= -29.2 && x <= 29.2 && z >= -24.2 && z <= -13.8;
  // Rear balcony landing, continuous with the first-floor corridor and door thresholds.
  const inRearLanding = x >= -29.35 && x <= 29.35 && z >= -29.35 && z <= -23.75;
  const inRectBalcony = x >= -20.2 && x <= -9.8 && z >= -14.3 && z <= -11.1;
  if ((inMainUpper || inRectBalcony || inRearLanding) && currentY >= 3.75) return 4.4;

  // Roof decks on the two side wings. Generous tolerance prevents slipping off edges.
  const inWestRoof = x >= -30.5 && x <= -20.6 && z >= -14.5 && z <= 27.2;
  const inEastRoof = x >= 20.6 && x <= 30.5 && z >= -14.5 && z <= 27.2;
  if ((inWestRoof || inEastRoof) && currentY >= 3.55) return (z > 24.0 ? 4.99 : 4.88);

  // Main ground-floor slab and side-wing ground floors.
  if ((x >= -29.0 && x <= 29.0 && z >= -24.0 && z <= -14.0) ||
      (x >= -30.0 && x <= -21.0 && z >= -14.0 && z <= 24.0) ||
      (x >= 21.0 && x <= 30.0 && z >= -14.0 && z <= 24.0)) return 0.3;
  return 0;
}

function getCeilingHeightAt(x, z, playerY) {
  if (playerY < 3.5) {
    if (x >= 17.5 && x <= 21.3 && z >= -21.5 && z <= -13.5) return 99;
    if (x >= -29.5 && x <= 29.5 && z >= -24.5 && z <= -13.5) return 3.95;
    if (x >= -5.5 && x <= 5.5 && z >= -14.5 && z <= -6.2) return 4.05;
    if (x >= -30.5 && x <= -20.8 && z >= -14.5 && z <= 24.5) return 4.15;
    if (x >= 20.8 && x <= 30.5 && z >= -14.5 && z <= 24.5) return 4.15;
  } else if (playerY < 7.5) {
    if (x >= -29.5 && x <= 29.5 && z >= -24.5 && z <= -13.5) return 8.2;
  }
  return 99;
}

function isPointInsideCollider(px, py, pz, margin = 0.36) {
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (px > c.minX - margin && px < c.maxX + margin &&
        py > c.minY - margin && py < c.maxY + margin &&
        pz > c.minZ - margin && pz < c.maxZ + margin) return true;
  }
  return false;
}

function resolveCameraCollision(pivotX, pivotY, pivotZ, desiredX, desiredY, desiredZ, playerY) {
  const dx = desiredX - pivotX, dy = desiredY - pivotY, dz = desiredZ - pivotZ;
  if (Math.hypot(dx, dy, dz) < 0.01) return { x: desiredX, y: desiredY, z: desiredZ };
  let safeT = 1.0;
  for (let s = 1; s <= 16; s++) {
    const t = s / 16;
    const tx = pivotX + dx * t, ty = pivotY + dy * t, tz = pivotZ + dz * t;
    if (isPointInsideCollider(tx, ty, tz, 0.38) || ty > getCeilingHeightAt(tx, tz, playerY) - 0.35 || ty < 0.35) {
      safeT = Math.max(0.14, (s - 1) / 16);
      break;
    }
  }
  let fx = pivotX + dx * safeT, fy = pivotY + dy * safeT, fz = pivotZ + dz * safeT;
  const fc = getCeilingHeightAt(fx, fz, playerY);
  if (fy > fc - 0.35) fy = Math.max(playerY + 0.85, fc - 0.35);
  if (fy < playerY + 0.45) fy = playerY + 0.45;
  return { x: fx, y: fy, z: fz };
}
