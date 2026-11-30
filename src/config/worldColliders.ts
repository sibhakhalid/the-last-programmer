export interface AabbCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CircleCollider {
  id: string;
  x: number;
  z: number;
  radius: number;
}

export const PLAYABLE_BOUNDS = {
  minX: -41.5,
  maxX: 41.5,
  minZ: -41.5,
  maxZ: 41.5,
} as const;

export const PLAYER_SPAWN: [number, number, number] = [0, 0.05, 19.5];

/**
 * Dynamic Security Gate collider blocking the Northern Avenue (z = -14.5)
 * until Chapter 3 ("The Security Gate") Python challenge is solved.
 */
export const SECURITY_GATE_COLLIDER: AabbCollider = {
  id: 'security-gate-barrier',
  minX: -5.4,
  maxX: 5.4,
  minZ: -15.2,
  maxZ: -13.8,
};

/**
 * Dynamic Laser Barrier collider sealing the Northwest Hidden Supply Alcove
 * until Chapter 4 ("The Loop Conduit") extends the catwalk bridge and drops the lasers.
 */
export const CONDUIT_BARRIER_COLLIDER: AabbCollider = {
  id: 'nw-conduit-laser-barrier',
  minX: -19.2,
  maxX: -14.2,
  minZ: -29.4,
  maxZ: -28.6,
};

export const STATIC_BOX_COLLIDERS: AabbCollider[] = [
  // Damaged Towers (with plinth padding)
  { id: 'tower-nw', minX: -21.8, maxX: -10.2, minZ: -21.2, maxZ: -10.8 },
  { id: 'tower-ne', minX: 10.8, maxX: 23.2, minZ: -20.8, maxZ: -9.2 },
  { id: 'tower-sw', minX: -19.2, maxX: -8.8, minZ: 13.3, maxZ: 22.7 },
  { id: 'tower-se', minX: 9.3, maxX: 20.7, minZ: 11.8, maxZ: 22.2 },
  { id: 'tower-mid-e', minX: 21.0, maxX: 31.0, minZ: 9.2, maxZ: 18.8 },
  { id: 'tower-far-n', minX: -32.7, maxX: -19.3, minZ: -34.2, maxZ: -21.8 },
  { id: 'tower-far-ne', minX: 24.8, maxX: 37.2, minZ: -35.2, maxZ: -22.8 },

  // Power Station Transformers & Silos (West Sector: -24, 6)
  { id: 'power-transformer', minX: -29.1, maxX: -23.7, minZ: 5.2, maxZ: 9.2 },
  { id: 'power-silo-north', minX: -22.5, maxX: -19.9, minZ: 2.5, maxZ: 5.1 },
  { id: 'power-silo-south', minX: -22.5, maxX: -19.9, minZ: 6.8, maxZ: 9.4 },

  // Broken Comm Tower Anchor Bunker (Northeast Sector Plaza: 29, -17.5)
  { id: 'comm-tower-base', minX: 26.1, maxX: 31.9, minZ: -20.4, maxZ: -14.6 },

  // Overpass Pillars (North end: z = -34)
  { id: 'overpass-pillar-w', minX: -6.1, maxX: -4.3, minZ: -34.9, maxZ: -33.1 },
  { id: 'overpass-pillar-e', minX: 4.3, maxX: 6.1, minZ: -34.4, maxZ: -32.6 },

  // Abandoned Vehicles
  { id: 'veh-1', minX: -3.5, maxX: -0.7, minZ: 13.1, maxZ: 17.9 },
  { id: 'veh-2', minX: 0.8, maxX: 4.0, minZ: 2.5, maxZ: 7.9 },
  { id: 'veh-3', minX: -3.2, maxX: -0.4, minZ: -11.9, maxZ: -7.1 },
  { id: 'veh-4', minX: 9.8, maxX: 15.2, minZ: -3.0, maxZ: 0.0 },
  { id: 'veh-5', minX: -13.9, maxX: -9.1, minZ: 0.7, maxZ: 3.5 },

  // Northern Sector Security Perimeter Wing Walls (flanking the Security Gate so player uses the Gate!)
  { id: 'gate-wall-west', minX: -10.5, maxX: -5.4, minZ: -15.3, maxZ: -13.7 },
  { id: 'gate-wall-east', minX: 5.4, maxX: 10.8, minZ: -15.3, maxZ: -13.7 },

  // Northwest Hidden Supply Alcove enclosure walls (open on +Z through the Laser Gate at z = -29)
  { id: 'nw-vault-wall-e', minX: -14.3, maxX: -13.7, minZ: -34.0, maxZ: -28.8 },
  { id: 'nw-vault-wall-n', minX: -19.3, maxX: -13.7, minZ: -34.2, maxZ: -33.5 },
];

export const STATIC_CIRCLE_COLLIDERS: CircleCollider[] = [
  // Streetlight bases
  { id: 'lamp-0', x: -5.6, z: 20, radius: 0.55 },
  { id: 'lamp-1', x: 5.6, z: 12, radius: 0.55 },
  { id: 'lamp-2', x: -5.6, z: 4, radius: 0.55 },
  { id: 'lamp-3', x: 5.6, z: -4, radius: 0.55 },
  { id: 'lamp-4', x: -5.6, z: -14, radius: 0.55 },
  { id: 'lamp-5', x: 5.6, z: -22, radius: 0.55 },
  { id: 'lamp-6', x: 16, z: -5.2, radius: 0.55 },
  { id: 'lamp-7', x: -16, z: -5.2, radius: 0.55 },

  // Trees
  { id: 'tree-0', x: -8.2, z: 12, radius: 0.65 },
  { id: 'tree-1', x: 8.4, z: 14, radius: 0.65 },
  { id: 'tree-2', x: -9.2, z: -6.5, radius: 0.7 },
  { id: 'tree-3', x: 9.0, z: -8.5, radius: 0.65 },
  { id: 'tree-4', x: -17.5, z: 9.2, radius: 0.7 },
  { id: 'tree-5', x: 17.8, z: 8.4, radius: 0.6 },
  { id: 'tree-6', x: -19.2, z: -8.5, radius: 0.68 },
  { id: 'tree-7', x: 21.2, z: -7.2, radius: 0.68 },
  { id: 'tree-8', x: 11.5, z: -25.0, radius: 0.75 },
  { id: 'tree-9', x: -11.5, z: -26.5, radius: 0.65 },
  { id: 'tree-10', x: 6.8, z: 26.5, radius: 0.65 },
  { id: 'tree-11', x: -7.2, z: 25.0, radius: 0.6 },

  // Road concrete barriers
  { id: 'bar-0', x: -5.4, z: 22, radius: 1.1 },
  { id: 'bar-1', x: -5.6, z: 16, radius: 1.1 },
  { id: 'bar-2', x: -5.3, z: 9, radius: 1.1 },
  { id: 'bar-3', x: 5.4, z: 20, radius: 1.1 },
  { id: 'bar-4', x: 5.7, z: 11, radius: 1.1 },
  { id: 'bar-5', x: 5.4, z: -8, radius: 1.1 },
  { id: 'bar-6', x: -5.5, z: -12, radius: 1.1 },
  { id: 'bar-7', x: -5.8, z: -22, radius: 1.1 },
  { id: 'bar-8', x: 12, z: 5.2, radius: 1.1 },
  { id: 'bar-9', x: 18, z: 5.4, radius: 1.1 },
  { id: 'bar-10', x: -14, z: 5.3, radius: 1.1 },
  { id: 'bar-11', x: -22, z: 5.6, radius: 1.1 },
];

export function getGroundHeightAt(x: number, z: number): number {
  if (x >= -30.75 && x <= -17.25 && z >= 0.25 && z <= 11.75) {
    return 0.59;
  }

  if (Math.abs(x) <= 5.3 || Math.abs(z) <= 4.8) {
    return 0.045;
  }

  if (Math.abs(x) <= 42 && Math.abs(z) <= 42) {
    return 0.2;
  }

  return 0.0;
}

function pushOutBox(
  x: number,
  z: number,
  box: AabbCollider,
  playerRadius: number,
): [number, number] {
  const closestX = Math.max(box.minX, Math.min(x, box.maxX));
  const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
  const dx = x - closestX;
  const dz = z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq < playerRadius * playerRadius) {
    if (distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const overlap = playerRadius - dist;
      return [x + (dx / dist) * overlap, z + (dz / dist) * overlap];
    }
    const leftPen = Math.abs(x - box.minX);
    const rightPen = Math.abs(box.maxX - x);
    const topPen = Math.abs(z - box.minZ);
    const bottomPen = Math.abs(box.maxZ - z);
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
    if (minPen === leftPen) return [box.minX - playerRadius, z];
    if (minPen === rightPen) return [box.maxX + playerRadius, z];
    if (minPen === topPen) return [x, box.minZ - playerRadius];
    return [x, box.maxZ + playerRadius];
  }
  return [x, z];
}

export function resolvePlayerCollisions(
  nextX: number,
  nextZ: number,
  playerRadius = 0.45,
  securityGateUnlocked = false,
  conduitBridgeUnlocked = false,
): { x: number; z: number; hitBoundary: boolean } {
  let x = nextX;
  let z = nextZ;

  for (let i = 0; i < STATIC_BOX_COLLIDERS.length; i++) {
    [x, z] = pushOutBox(x, z, STATIC_BOX_COLLIDERS[i], playerRadius);
  }

  if (!securityGateUnlocked) {
    [x, z] = pushOutBox(x, z, SECURITY_GATE_COLLIDER, playerRadius);
  }

  if (!conduitBridgeUnlocked) {
    [x, z] = pushOutBox(x, z, CONDUIT_BARRIER_COLLIDER, playerRadius);
  }

  for (let i = 0; i < STATIC_CIRCLE_COLLIDERS.length; i++) {
    const c = STATIC_CIRCLE_COLLIDERS[i];
    const minDist = playerRadius + c.radius;
    const dx = x - c.x;
    const dz = z - c.z;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const overlap = minDist - dist;
      x += (dx / dist) * overlap;
      z += (dz / dist) * overlap;
    }
  }

  const clampedX = Math.max(PLAYABLE_BOUNDS.minX, Math.min(PLAYABLE_BOUNDS.maxX, x));
  const clampedZ = Math.max(PLAYABLE_BOUNDS.minZ, Math.min(PLAYABLE_BOUNDS.maxZ, z));
  const hitBoundary = clampedX !== x || clampedZ !== z;

  return { x: clampedX, z: clampedZ, hitBoundary };
}
