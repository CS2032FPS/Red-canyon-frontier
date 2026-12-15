export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function damp(a, b, lambda, dt) {
  return lerp(a, b, 1 - Math.exp(-lambda * dt));
}

// Deterministic pseudo-noise for terrain undulation
function hash2D(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function valueNoise(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);

  return lerp(lerp(a, b, ux), lerp(c, d, ux), uz);
}

export function fbm(x, z, octaves = 4) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * (valueNoise(x * freq, z * freq) * 2 - 1);
    freq *= 2.03;
    amp *= 0.5;
  }
  return value;
}

// Returns [0..1] where 1 means directly on the dusty wagon trail
export function getTrailFactor(x, z) {
  const mainRoadZ = Math.sin(x * 0.035) * 8;
  const dMain = Math.abs(z - mainRoadZ);

  const northTrailX = 26 + Math.sin(z * 0.04) * 10;
  const dNorth = z < 4 ? Math.abs(x - northTrailX) : 999;

  const dMin = Math.min(dMain, dNorth);
  return 1 - smoothstep(2.2, 5.6, dMin);
}

// Shared ground elevation across terrain mesh, buildings, props, player & horse
export function getTerrainHeight(x, z) {
  const distFromTown = Math.hypot(x, z);
  const townFlatness = smoothstep(24, 46, distFromTown);

  const hills = fbm(x * 0.014, z * 0.014, 4) * 7.5 + fbm(x * 0.045, z * 0.045, 2) * 1.3;

  const ridgeDist = Math.hypot(x + 65, z + 72);
  const ridgeBoost = (1 - smoothstep(14, 52, ridgeDist)) * 12.5;

  const radial = Math.max(Math.abs(x), Math.abs(z));
  const rimBoost = smoothstep(115, 165, radial) * 26.0;

  const creekX = 68 + Math.sin(z * 0.04) * 12;
  const creekDip = (1 - smoothstep(3, 14, Math.abs(x - creekX))) * -2.2;

  return (hills + ridgeBoost + creekDip) * townFlatness + rimBoost;
}
