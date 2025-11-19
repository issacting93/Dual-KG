/**
 * Perlin Noise Implementation
 * Simplified 3D Perlin noise for organic animations
 */

// Simple hash function
function hash(x: number, y: number, z: number): number {
  let h = x * 374761393 + y * 668265263 + z * 2246822511;
  h = (h ^ (h >> 13)) * 1274126177;
  return (h ^ (h >> 16)) / 2147483648.0;
}

// Smooth interpolation
function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

// Fade function for smooth interpolation
function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// Gradient function
function grad(hash: number, x: number, y: number, z: number): number {
  const h = hash & 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
}

/**
 * 3D Perlin Noise
 * Returns value between -1 and 1
 */
export function perlin3(x: number, y: number, z: number): number {
  // Find unit cube that contains the point
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const Z = Math.floor(z) & 255;

  // Find relative x, y, z of point in cube
  x -= Math.floor(x);
  y -= Math.floor(y);
  z -= Math.floor(z);

  // Compute fade curves for each of x, y, z
  const u = fade(x);
  const v = fade(y);
  const w = fade(z);

  // Hash coordinates of the 8 cube corners
  const A = hash(X, Y, Z) & 255;
  const AA = hash(X, Y, Z + 1) & 255;
  const AB = hash(X, Y + 1, Z) & 255;
  const BA = hash(X, Y + 1, Z + 1) & 255;
  const B = hash(X + 1, Y, Z) & 255;
  const BB = hash(X + 1, Y, Z + 1) & 255;
  const BC = hash(X + 1, Y + 1, Z) & 255;
  const BD = hash(X + 1, Y + 1, Z + 1) & 255;

  // And add blended results from 8 corners of the cube
  return lerp(
    lerp(
      lerp(grad(A, x, y, z), grad(B, x - 1, y, z), u),
      lerp(grad(AB, x, y - 1, z), grad(BC, x - 1, y - 1, z), u),
      v
    ),
    lerp(
      lerp(grad(AA, x, y, z - 1), grad(BB, x - 1, y, z - 1), u),
      lerp(grad(BA, x, y - 1, z - 1), grad(BD, x - 1, y - 1, z - 1), u),
      v
    ),
    w
  );
}

