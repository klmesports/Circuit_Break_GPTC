/**
 * CIRCUIT BREAK: GPTC PUNALUR - Collision, Staircase, Water Tank & Roof Physics
 * KLM Esports | Version 2.3.43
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

  // Water tank spiral staircase radial guardrail physics
  // Keeps the player inside the two parapet walls (rInner=3.38, rOuter=4.92) while climbing.
  // Opens at the bottom entrance (y < 0.75) and at the top landing bridge (y >= 8.95) so they can enter/exit.
  const wtCx = -36, wtCz = -28;
  const wdx = finalX - wtCx, wdz = finalZ - wtCz;
  const wDist = Math.hypot(wdx, wdz);
  if (py >= 0.75 && py < 8.95 && wDist >= 3.0 && wDist <= 5.3) {
    const minR = 3.60; // inner guardrail face + player clearance
    const maxR = 4.68; // outer guardrail face - player clearance
    if (wDist < minR) {
      const s = minR / Math.max(wDist, 0.001);
      finalX = wtCx + wdx * s;
      finalZ = wtCz + wdz * s;
    } else if (wDist > maxR) {
      const s = maxR / Math.max(wDist, 0.001);
      finalX = wtCx + wdx * s;
      finalZ = wtCz + wdz * s;
    }
  }

  // Solid block under the main staircase so players cannot squeeze/crawl underneath the steps
  // Covers x: 17.55..21.25, z: -20.8..-13.5, y: 0..3.0
  if (py < 2.2) {
    const sMinX = 17.55, sMaxX = 21.25, sMinZ = -20.8, sMaxZ = -13.5;
    if (finalX + radius > sMinX && finalX - radius < sMaxX && finalZ + radius > sMinZ && finalZ - radius < sMaxZ) {
      const progress = Math.max(0, Math.min(1, (-13.6 - finalZ) / 7.2));
      const stepSurface = progress * 4.4;
      // Only block if player is actually BELOW the step surface (trying to go under the stairs)
      if (py + 0.55 < stepSurface - 0.15) {
        const left = (finalX + radius) - sMinX, right = sMaxX - (finalX - radius);
        const front = (finalZ + radius) - sMinZ, back = sMaxZ - (finalZ - radius);
        const min = Math.min(left, right, front, back);
        if (min === left) finalX = sMinX - radius;
        else if (min === right) finalX = sMaxX + radius;
        else if (min === front) finalZ = sMinZ - radius;
        else finalZ = sMaxZ + radius;
      }
    }
  }

  return { x: finalX, z: finalZ };
}

function getWaterTankFloorY(x, z, currentY) {
  // Water tank center: (-36, -28)
  const cx = -36, cz = -28;
  const dx = x - cx, dz = z - cz;
  const dist = Math.hypot(dx, dz);

  // 1. Spiral / rounded staircase around the tank tower (r = 4.15, walkable 3.30..5.05)
  // Climbs all the way from y = 0 up to y = 9.45 (top rim of the tank)
  if (dist >= 3.30 && dist <= 5.05) {
    let angle = Math.atan2(dz, dx); // -PI to PI
    if (angle < 0) angle += Math.PI * 2; // 0 to 2*PI
    const turns = [angle, angle + Math.PI * 2];
    for (let i = 0; i < turns.length; i++) {
      const a = turns[i];
      if (a <= Math.PI * 3.08) {
        const progress = Math.max(0, Math.min(1, a / (Math.PI * 3)));
        const stepH = progress * 9.45;
        if (currentY >= stepH - 1.0 && currentY <= stepH + 1.3) {
          return stepH;
        }
      }
    }
  }

  // 2. Top of the Open Box Water Tank (outer box: 5.2m x 5.2m, centered at -36, -28)
  // Outer rim ledge top is at y = 9.45; inner water surface is at y = 8.45
  if (Math.abs(dx) <= 2.95 && Math.abs(dz) <= 2.95) {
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

  // Middle Building / Portico Roof (center x=0, z=-10.5)
  // Orange portico box top is at y=6.6 (width 10.4, depth 7.8 -> x: -5.2..5.2, z: -14.4..-6.6)
  // Pyramid cone roof sits on top from y=6.6 to y=9.0 (radius ~5.37 in axis-aligned box)
  if (Math.abs(x) <= 5.5 && z >= -14.6 && z <= -6.4 && currentY >= 5.5) {
    const normDist = Math.max(Math.abs(x) / 5.4, Math.abs(z - (-10.5)) / 5.4);
    const pyramidY = normDist <= 1 ? (6.6 + (1 - normDist) * 2.4) : 6.6;
    if (currentY >= pyramidY - 1.15) return pyramidY;
  }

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
