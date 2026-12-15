import * as THREE from 'three';
import { getTerrainHeight, getTrailFactor, fbm, clamp } from '../utils/math.js';

export class FrontierTerrain {
  constructor() {
    const size = 340;
    const segments = 170;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI * 0.5);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const colTrail = new THREE.Color(0x9e7b52);
    const colRedEarth = new THREE.Color(0x9e5333);
    const colSageGrass = new THREE.Color(0x6e733e);
    const colCreekBed = new THREE.Color(0x5d574f);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      const trail = getTrailFactor(x, z);
      const patch = clamp(fbm(x * 0.05, z * 0.05, 2) * 0.5 + 0.5, 0, 1);

      tmp.copy(colRedEarth).lerp(colSageGrass, patch * 0.72);
      if (y < -0.9) {
        tmp.lerp(colCreekBed, clamp((-y - 0.9) * 0.7, 0, 1));
      }
      tmp.lerp(colTrail, trail * 0.88);

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.02
    });

    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.receiveShadow = true;
  }
}
