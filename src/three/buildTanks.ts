import * as THREE from 'three';
import {
  TANKS,
  TANK_CEIL_Y,
  TANK_FLOOR_Y,
  TANK_SLAB_BOT_Y,
  TANK_TOP_Y,
  TankSpec,
} from '../data/wwtpData';
import { MaterialLibrary } from './materials';

export interface WaterSurfaceHandle {
  tankId: string;
  mesh: THREE.Mesh;
  volumeMesh: THREE.Mesh;
  rimMesh: THREE.LineSegments;
  uniforms: {
    uTime: { value: number };
    uWaveAmp: { value: number };
    uWaveMode: { value: number };
    uCrestTint: { value: number };
    uSimActive: { value: number };
    uAerationGlow: { value: number };
    uAerationBoost: { value: number };
    uHotspotA: { value: THREE.Vector2 };
    uHotspotB: { value: THREE.Vector2 };
  };
  baseH: number;
  baseY: number;
  currentY: number;
  levelAmp: number;
  levelFreq: number;
  secondaryAmp: number;
  phase: number;
}

export interface TankBuildResult {
  structureGroup: THREE.Group;
  coverSlabGroup: THREE.Group;
  waterGroup: THREE.Group;
  internalsGroup: THREE.Group;
  waterSurfaces: WaterSurfaceHandle[];
  waterLevelMap: Map<string, number>;
  hitProxies: THREE.Mesh[];
  highlightBoxes: Map<string, THREE.LineSegments>;
  labelAnchors: { id: string; code: string; subLabel: string; pos: THREE.Vector3 }[];
  dispose: () => void;
}

/**
 * Builds an extruded 3D 90° V-notch sawtooth weir plate (Tấm máng răng cưa Inox 304).
 * Local X spans [-length/2, +length/2]; Y=0 is plate bottom, Y=baseH is V-notch valley,
 * Y=baseH+toothDepth is serrated tooth crest; centered along local Z.
 */
function createSawtoothWeirPlateGeometry(
  length: number,
  baseH: number,
  toothPitch: number,
  toothDepth: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const count = Math.max(4, Math.round(length / toothPitch));
  const actualPitch = length / count;
  const crestHalf = actualPitch * 0.075;
  const topY = baseH + toothDepth;
  const halfLen = length / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-halfLen, 0);
  shape.lineTo(halfLen, 0);
  shape.lineTo(halfLen, topY);

  for (let i = count - 1; i >= 0; i--) {
    const x0 = -halfLen + i * actualPitch;
    const x1 = x0 + actualPitch;
    const xMid = (x0 + x1) * 0.5;
    shape.lineTo(x1 - crestHalf, topY);
    shape.lineTo(xMid, baseH);
    shape.lineTo(x0 + crestHalf, topY);
  }

  shape.lineTo(-halfLen, topY);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 1,
  });
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return geo;
}

function addBoxWithEdges(
  parent: THREE.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial,
  castShadow = true,
  receiveShadow = true
) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);

  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
  edges.position.set(x, y, z);
  parent.add(edges);
  return mesh;
}

function buildSlopedHopper(
  parent: THREE.Group,
  tank: TankSpec,
  mat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial
) {
  // Inverted concrete fillet wedges around bottom perimeter to form a pyramid sump
  // Matches Drawing 10 (T05: 700-600-700 mm; T01-A: sloped sludge pit)
  const w = tank.xMax - tank.xMin;
  const d = tank.zMax - tank.zMin;
  const cx = (tank.xMin + tank.xMax) / 2;
  const cz = (tank.zMin + tank.zMax) / 2;
  const hopperH = tank.hasHopper === 'T05' ? 0.65 : 0.45;
  const sumpW = tank.hasHopper === 'T05' ? 0.62 : 0.72;
  const sumpD = tank.hasHopper === 'T05' ? 0.62 : 0.85;

  const sideX = (w - sumpW) / 2;
  const sideZ = (d - sumpD) / 2;

  const buildWedge = (len: number, run: number, height: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(run, 0);
    shape.lineTo(0, height);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
    geo.translate(0, 0, -len / 2);
    return geo;
  };

  // West slope
  const wGeo = buildWedge(d, sideX, hopperH);
  const wMesh = new THREE.Mesh(wGeo, mat);
  wMesh.position.set(tank.xMin, TANK_FLOOR_Y, cz);
  wMesh.receiveShadow = true;
  parent.add(wMesh);

  // East slope
  const eGeo = buildWedge(d, sideX, hopperH);
  const eMesh = new THREE.Mesh(eGeo, mat);
  eMesh.rotation.y = Math.PI;
  eMesh.position.set(tank.xMax, TANK_FLOOR_Y, cz);
  eMesh.receiveShadow = true;
  parent.add(eMesh);

  // North slope
  const nGeo = buildWedge(w, sideZ, hopperH);
  const nMesh = new THREE.Mesh(nGeo, mat);
  nMesh.rotation.y = -Math.PI / 2;
  nMesh.position.set(cx, TANK_FLOOR_Y, tank.zMin);
  nMesh.receiveShadow = true;
  parent.add(nMesh);

  // South slope
  const sGeo = buildWedge(w, sideZ, hopperH);
  const sMesh = new THREE.Mesh(sGeo, mat);
  sMesh.rotation.y = Math.PI / 2;
  sMesh.position.set(cx, TANK_FLOOR_Y, tank.zMax);
  sMesh.receiveShadow = true;
  parent.add(sMesh);

  // Subtle sump outline
  const sumpLine = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(sumpW, 0.03, sumpD)),
    edgeMat
  );
  sumpLine.position.set(cx, TANK_FLOOR_Y + 0.02, cz);
  parent.add(sumpLine);
}

interface TankHydraulicProfile {
  levelAmp: number;
  levelFreq: number;
  secondaryAmp: number;
  phase: number;
  waveMode: number;
  waveAmp: number;
  crestTint: number;
  hotspotAX: number;
  hotspotAZ: number;
  hotspotBX: number;
  hotspotBZ: number;
}

const TANK_HYDRAULIC_PROFILES: Record<string, TankHydraulicProfile> = {
  'T01-A': {
    levelAmp: 0.14,
    levelFreq: 0.55,
    secondaryAmp: 0.05,
    phase: 0.0,
    waveMode: 0,
    waveAmp: 0.036,
    crestTint: 0.25,
    hotspotAX: -5.15,
    hotspotAZ: 1.65,
    hotspotBX: -4.6,
    hotspotBZ: 1.1,
  },
  'T01-B': {
    levelAmp: 0.16,
    levelFreq: 0.55,
    secondaryAmp: 0.06,
    phase: 1.35,
    waveMode: 1,
    waveAmp: 0.032,
    crestTint: 0.24,
    hotspotAX: -4.1,
    hotspotAZ: -1.25,
    hotspotBX: -4.6,
    hotspotBZ: -1.25,
  },
  T02: {
    levelAmp: 0.22,
    levelFreq: 0.48,
    secondaryAmp: 0.06,
    phase: 2.5,
    waveMode: 2,
    waveAmp: 0.048,
    crestTint: 0.85,
    hotspotAX: 0.2,
    hotspotAZ: -1.1,
    hotspotBX: 2.72,
    hotspotBZ: -1.55,
  },
  T03: {
    levelAmp: 0.07,
    levelFreq: 0.48,
    secondaryAmp: 0.025,
    phase: 3.15,
    waveMode: 3,
    waveAmp: 0.034,
    crestTint: 0.35,
    hotspotAX: 5.15,
    hotspotAZ: -1.65,
    hotspotBX: 3.85,
    hotspotBZ: 1.65,
  },
  T04: {
    levelAmp: 0.075,
    levelFreq: 0.48,
    secondaryAmp: 0.025,
    phase: 3.7,
    waveMode: 2,
    waveAmp: 0.052,
    crestTint: 0.9,
    hotspotAX: 2.1,
    hotspotAZ: 1.35,
    hotspotBX: 1.12,
    hotspotBZ: 1.1,
  },
  T05: {
    levelAmp: 0.03,
    levelFreq: 0.48,
    secondaryAmp: 0.01,
    phase: 4.3,
    waveMode: 4,
    waveAmp: 0.015,
    crestTint: 0.28,
    hotspotAX: -0.3,
    hotspotAZ: 1.1,
    hotspotBX: -1.18,
    hotspotBZ: 0.28,
  },
  T06: {
    levelAmp: 0.065,
    levelFreq: 0.38,
    secondaryAmp: 0.02,
    phase: 0.8,
    waveMode: 5,
    waveAmp: 0.028,
    crestTint: 0.42,
    hotspotAX: -2.5,
    hotspotAZ: 1.1,
    hotspotBX: -2.8,
    hotspotBZ: 0.45,
  },
  T07A: {
    levelAmp: 0.16,
    levelFreq: 0.62,
    secondaryAmp: 0.05,
    phase: 1.9,
    waveMode: 1,
    waveAmp: 0.026,
    crestTint: 0.38,
    hotspotAX: -2.85,
    hotspotAZ: -0.55,
    hotspotBX: -3.05,
    hotspotBZ: -1.2,
  },
  T07B: {
    levelAmp: 0.15,
    levelFreq: 0.62,
    secondaryAmp: 0.05,
    phase: 4.95,
    waveMode: 1,
    waveAmp: 0.03,
    crestTint: 0.45,
    hotspotAX: -1.92,
    hotspotAZ: -1.2,
    hotspotBX: -1.92,
    hotspotBZ: -1.35,
  },
};

const WAVE_GLSL_HELPERS = /* glsl */ `
uniform float uTime;
uniform float uWaveAmp;
uniform float uWaveMode;
uniform float uCrestTint;
uniform float uSimActive;
uniform float uAerationBoost;
uniform vec2 uHotspotA;
uniform vec2 uHotspotB;
varying float vWaveCrest;
varying vec2 vWaterXZ;

float wwtpWaveHeight(vec2 p, float t) {
  float h = 0.0;
  if (uWaveMode < 0.5) {
    // 0: Raw inlet splash + rolling surge
    float dA = length(p - uHotspotA);
    h += sin(dA * 8.5 - t * 6.2) * exp(-dA * 0.85) * 0.65;
    h += sin(p.x * 2.6 + t * 2.1) * cos(p.y * 2.2 - t * 1.6) * 0.35;
  } else if (uWaveMode < 1.5) {
    // 1: Pump drawdown slosh + localized inlet/bypass jet ripple
    float dA = length(p - uHotspotA);
    h += sin(dA * 9.5 - t * 5.8) * exp(-dA * 1.1) * 0.5;
    h += sin(p.x * 2.4 + p.y * 1.7 + t * 2.3) * 0.35;
    h += cos(p.y * 3.8 - t * 3.1) * 0.2;
  } else if (uWaveMode < 2.5) {
    // 2: Vigorous fine-bubble aeration boil & choppy MBBR turbulence (amplified during Turbo Aeration Boost)
    float bt = t * (1.0 + uAerationBoost * 0.75);
    h += sin(p.x * 5.2 + bt * 5.4) * cos(p.y * 4.9 - bt * 4.7) * 0.45;
    h += sin(p.x * 8.7 - p.y * 6.3 + bt * 7.6) * 0.3;
    h += cos(p.x * 11.5 + p.y * 9.2 - bt * 8.9) * 0.2;
    float dB = length(p - uHotspotB);
    h += sin(dB * 8.0 - bt * 5.5) * exp(-dB * 1.1) * 0.2;
    h *= (1.0 + uAerationBoost * 0.85);
  } else if (uWaveMode < 3.5) {
    // 3: Anoxic twin-mixer vortex swirl & drift toward T04 overflow
    float dA = length(p - uHotspotA);
    float dB = length(p - uHotspotB);
    float angleA = atan(p.y - uHotspotA.y, p.x - uHotspotA.x);
    float angleB = atan(p.y - uHotspotB.y, p.x - uHotspotB.x);
    h += sin(angleA * 2.0 + dA * 4.5 - t * 4.8) * exp(-dA * 0.45) * 0.45;
    h += sin(angleB * 2.0 + dB * 4.5 - t * 4.8) * exp(-dB * 0.45) * 0.45;
    h += sin(p.y * 2.8 - p.x * 1.8 - t * 2.9) * 0.3;
  } else if (uWaveMode < 4.5) {
    // 4: Calm clarifier radial ripples from central D500 stilling well
    float dA = length(p - uHotspotA);
    h += sin(dA * 10.5 - t * 3.6) * exp(-dA * 0.75) * 0.7;
    h += sin(p.x * 2.2 + t * 1.4) * cos(p.y * 2.2 + t * 1.2) * 0.25;
  } else {
    // 5: Viscous sludge center aeration plume
    float dA = length(p - uHotspotA);
    h += sin(dA * 7.5 - t * 4.4) * exp(-dA * 0.95) * 0.72;
    h += cos(p.x * 3.6 + p.y * 3.1 - t * 3.0) * 0.28;
  }
  return h * uWaveAmp * mix(0.16, 1.0, uSimActive);
}
`;

export function buildTanks(mats: MaterialLibrary): TankBuildResult {
  const structureGroup = new THREE.Group();
  structureGroup.name = 'TankConcreteStructure';

  const coverSlabGroup = new THREE.Group();
  coverSlabGroup.name = 'TankCoverSlab';

  const waterGroup = new THREE.Group();
  waterGroup.name = 'TankWaterVolumes';

  const internalsGroup = new THREE.Group();
  internalsGroup.name = 'TankInternals';

  const waterSurfaces: WaterSurfaceHandle[] = [];
  const waterLevelMap = new Map<string, number>();
  const hitProxies: THREE.Mesh[] = [];
  const highlightBoxes = new Map<string, THREE.LineSegments>();
  const labelAnchors: { id: string; code: string; subLabel: string; pos: THREE.Vector3 }[] = [];
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const wallH = TANK_CEIL_Y - TANK_FLOOR_Y; // 3.50m
  const wallMidY = (TANK_CEIL_Y + TANK_FLOOR_Y) / 2; // -2.00m

  // 1. Bottom foundation slab (11.40 x 0.25 x 4.60, Y = -4.00 to -3.75)
  addBoxWithEdges(
    structureGroup,
    11.4,
    0.25,
    4.6,
    0,
    (TANK_SLAB_BOT_Y + TANK_FLOOR_Y) / 2,
    0,
    mats.concreteFloor,
    mats.concreteEdgeLine,
    true,
    true
  );

  // 2. Outer Perimeter Walls
  // North outer wall (Z = -2.30 to -2.10)
  addBoxWithEdges(structureGroup, 11.4, wallH, 0.2, 0, wallMidY, -2.2, mats.concreteWall, mats.concreteEdgeLine);
  // South outer wall (Z = +2.10 to +2.30) — uses concreteFrontWall so Cutaway 7-7 hides it cleanly!
  addBoxWithEdges(
    structureGroup,
    11.4,
    wallH,
    0.2,
    0,
    wallMidY,
    2.2,
    mats.concreteFrontWall,
    mats.concreteEdgeLine,
    false,
    true
  );
  // West outer wall (X = -5.70 to -5.50)
  addBoxWithEdges(structureGroup, 0.2, wallH, 4.2, -5.6, wallMidY, 0, mats.concreteWall, mats.concreteEdgeLine);
  // East outer wall (X = +5.50 to +5.70)
  addBoxWithEdges(structureGroup, 0.2, wallH, 4.2, 5.6, wallMidY, 0, mats.concreteWall, mats.concreteEdgeLine);

  // 3. Longitudinal Center Partition Wall (Z = -0.10 to +0.10, X = -5.50 to +3.50)
  addBoxWithEdges(structureGroup, 9.0, wallH, 0.2, -1.0, wallMidY, 0, mats.concreteWall, mats.concreteEdgeLine);

  // 4. Transverse Partition Walls — South Row (Z = +0.10 to +2.10)
  // Between T01-A & T06 (X = -3.70 to -3.50)
  addBoxWithEdges(structureGroup, 0.2, wallH, 2.0, -3.6, wallMidY, 1.1, mats.concreteWall, mats.concreteEdgeLine);
  // Between T06 & T05 (X = -1.50 to -1.30)
  addBoxWithEdges(structureGroup, 0.2, wallH, 2.0, -1.4, wallMidY, 1.1, mats.concreteWall, mats.concreteEdgeLine);
  // Between T05 & T04 (X = +0.70 to +0.90)
  addBoxWithEdges(structureGroup, 0.2, wallH, 2.0, 0.8, wallMidY, 1.1, mats.concreteWall, mats.concreteEdgeLine);

  // 5. Transverse Partition Walls — North Row (Z = -2.10 to -0.10)
  // Between T01-B & T07A (X = -3.70 to -3.50)
  addBoxWithEdges(structureGroup, 0.2, wallH, 2.0, -3.6, wallMidY, -1.1, mats.concreteWall, mats.concreteEdgeLine);
  // Between T07A & T07B (X = -2.558 to -2.408, thickness 150 mm)
  addBoxWithEdges(structureGroup, 0.15, wallH, 2.0, -2.483, wallMidY, -1.1, mats.concreteWall, mats.concreteEdgeLine);
  // Between T07B & T02 (X = -1.434 to -1.244, thickness 190 mm)
  addBoxWithEdges(structureGroup, 0.19, wallH, 2.0, -1.339, wallMidY, -1.1, mats.concreteWall, mats.concreteEdgeLine);

  // 6. Full-Width Partition Wall separating T02/T04 from T03 (X = +3.30 to +3.50, Z = -2.10 to +2.10)
  addBoxWithEdges(structureGroup, 0.2, wallH, 4.2, 3.4, wallMidY, 0, mats.concreteWall, mats.concreteEdgeLine);

  // 7. Top Cover Slab (+0.000 to -0.250) with Stainless Steel Maintenance Manhole Covers
  addBoxWithEdges(
    coverSlabGroup,
    11.4,
    0.25,
    4.6,
    0,
    (TANK_CEIL_Y + TANK_TOP_Y) / 2,
    0,
    mats.concreteSlabTop,
    mats.concreteEdgeLine,
    false,
    true
  );

  // Manhole covers matching Drawing 4 & Drawing 13
  const manholePositions: [number, number, number][] = [
    [-4.95, 1.45, 0.34], // T01-A
    [-4.1, -1.45, 0.34], // T01-B
    [-3.03, -1.45, 0.3], // T07A
    [-1.92, -1.45, 0.3], // T07B
    [-2.5, 1.45, 0.34], // T06
    [-0.3, 1.1, 0.42], // T05 center access
    [1.6, 1.45, 0.36], // T04
    [2.75, -1.45, 0.36], // T02 pumps
    [-0.75, -1.45, 0.34], // T02 west
    [4.95, 1.45, 0.34], // T03 south mixer
    [4.95, -1.45, 0.34], // T03 north mixer
  ];

  // Flush traffic-rated recessed manhole covers (Nắp thăm âm sàn chịu tải xe — bằng cốt +0.000)
  manholePositions.forEach(([mx, mz, mr]) => {
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(mr + 0.04, mr + 0.05, 0.024, 20),
      mats.inox304
    );
    rim.position.set(mx, TANK_TOP_Y + 0.004, mz);
    coverSlabGroup.add(rim);

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(mr, mr, 0.018, 20),
      mats.gratingMetal
    );
    lid.position.set(mx, TANK_TOP_Y + 0.009, mz);
    coverSlabGroup.add(lid);
  });

  // 8. Per-Tank Hoppers, Water Volumes, Special Internals, Hit Proxies & Highlights
  TANKS.forEach((tank, idx) => {
    const w = tank.xMax - tank.xMin;
    const d = tank.zMax - tank.zMin;
    const cx = (tank.xMin + tank.xMax) / 2;
    const cz = (tank.zMin + tank.zMax) / 2;

    if (tank.hasHopper) {
      buildSlopedHopper(structureGroup, tank, mats.concreteFloor, mats.concreteEdgeLine);
    }

    const profile = TANK_HYDRAULIC_PROFILES[tank.id] ?? {
      levelAmp: 0.08,
      levelFreq: 0.5,
      secondaryAmp: 0.02,
      phase: idx * 0.9,
      waveMode: 1,
      waveAmp: 0.025,
      crestTint: 0.35,
      hotspotAX: cx,
      hotspotAZ: cz,
      hotspotBX: cx,
      hotspotBZ: cz,
    };

    const aerationGlow =
      tank.id === 'T02' || tank.id === 'T04' ? 1.0 : tank.id === 'T03' ? 0.65 : tank.id === 'T06' ? 0.4 : 0.12;

    const uniforms = {
      uTime: { value: 0 },
      uWaveAmp: { value: profile.waveAmp },
      uWaveMode: { value: profile.waveMode },
      uCrestTint: { value: profile.crestTint },
      uSimActive: { value: 1.0 },
      uAerationGlow: { value: aerationGlow },
      uAerationBoost: { value: 0.0 },
      uHotspotA: { value: new THREE.Vector2(profile.hotspotAX - cx, profile.hotspotAZ - cz) },
      uHotspotB: { value: new THREE.Vector2(profile.hotspotBX - cx, profile.hotspotBZ - cz) },
    };

    // Bottom-pivoted water volume inside tank so scaling Y keeps bottom pinned to floor
    const waterH = tank.wlM;
    const waterTopY = TANK_FLOOR_Y + waterH;
    const waterGeo = new THREE.BoxGeometry(w - 0.04, waterH, d - 0.04);
    waterGeo.translate(0, waterH / 2, 0);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: tank.waterColor,
      roughness: 0.14,
      metalness: 0.05,
      transparent: true,
      opacity: tank.waterOpacity,
      depthWrite: false,
    });
    waterMat.customProgramCacheKey = () => 'wwtp-water-volume-v1';
    waterMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uSimActive = uniforms.uSimActive;
      shader.uniforms.uAerationGlow = uniforms.uAerationGlow;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          /* glsl */ `
          #include <common>
          varying vec3 vWaterLocalPos;
          `
        )
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `
          #include <begin_vertex>
          vWaterLocalPos = position;
          `
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          /* glsl */ `
          #include <common>
          uniform float uTime;
          uniform float uSimActive;
          uniform float uAerationGlow;
          varying vec3 vWaterLocalPos;
          `
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `
          #include <color_fragment>
          float hNorm = clamp(vWaterLocalPos.y / ${waterH.toFixed(2)}, 0.0, 1.0);
          // Rising underwater caustic shafts & depth gradient
          float shaftA = sin(vWaterLocalPos.x * 5.8 + vWaterLocalPos.z * 4.4 - uTime * 2.1);
          float shaftB = cos(vWaterLocalPos.y * 4.2 - uTime * 3.6 + vWaterLocalPos.x * 3.1);
          float underwaterShimmer = pow(clamp(0.5 + 0.5 * shaftA * shaftB, 0.0, 1.0), 2.5);
          float aerationTint = underwaterShimmer * uAerationGlow * uSimActive;
          diffuseColor.rgb = mix(diffuseColor.rgb * (0.85 + hNorm * 0.22), vec3(0.75, 0.95, 1.0), aerationTint * 0.34);
          `
        );
    };

    // For T05 (vertical clarifier with perimeter hollow U-channel sawtooth launder),
    // omit the top cap of the volume box so the recessed hollow launder stays crystal-clear
    // while surfMesh renders the wavy water surface bounded right at the V-notch weir plates.
    const isT05Clarifier = tank.id === 'T05';
    let waterVolumeMat: THREE.Material | THREE.Material[] = waterMat;
    if (isT05Clarifier) {
      const hiddenTopMat = new THREE.MeshBasicMaterial({ visible: false });
      disposableMats.push(hiddenTopMat);
      waterVolumeMat = [waterMat, waterMat, hiddenTopMat, waterMat, waterMat, waterMat];
    }

    const waterMesh = new THREE.Mesh(waterGeo, waterVolumeMat);
    waterMesh.position.set(cx, TANK_FLOOR_Y + 0.02, cz);
    waterMesh.renderOrder = 2;
    waterGroup.add(waterMesh);
    disposableGeos.push(waterGeo);
    disposableMats.push(waterMat);

    // Subdivided PBR water surface with GPU vertex waves + dynamic normal perturbation + caustics
    // In T05, trim water surface cleanly to the North/West/South sawtooth weir inner faces
    // (North Z=+0.305, West X=-1.095, South Z=+1.895, East tank wall X=+0.675)
    const surfW = isT05Clarifier ? w - 0.23 : w - 0.05;
    const surfD = isT05Clarifier ? d - 0.41 : d - 0.05;
    const surfCenterX = isT05Clarifier ? cx + 0.09 : cx;
    const surfCenterZ = cz;
    const segX = Math.max(14, Math.round(surfW * 7));
    const segZ = Math.max(14, Math.round(surfD * 7));
    const surfGeo = new THREE.PlaneGeometry(surfW, surfD, segX, segZ);
    surfGeo.rotateX(-Math.PI / 2);

    const surfMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(tank.waterColor).lerp(new THREE.Color(0xffffff), 0.14),
      roughness: 0.09,
      metalness: 0.2,
      transparent: true,
      opacity: Math.min(0.92, tank.waterOpacity + 0.16),
      depthWrite: false,
    });
    surfMat.customProgramCacheKey = () => 'wwtp-water-wave-v2';
    surfMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uWaveAmp = uniforms.uWaveAmp;
      shader.uniforms.uWaveMode = uniforms.uWaveMode;
      shader.uniforms.uCrestTint = uniforms.uCrestTint;
      shader.uniforms.uSimActive = uniforms.uSimActive;
      shader.uniforms.uAerationGlow = uniforms.uAerationGlow;
      shader.uniforms.uAerationBoost = uniforms.uAerationBoost;
      shader.uniforms.uHotspotA = uniforms.uHotspotA;
      shader.uniforms.uHotspotB = uniforms.uHotspotB;

      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${WAVE_GLSL_HELPERS}`)
        .replace(
          '#include <beginnormal_vertex>',
          /* glsl */ `
          #include <beginnormal_vertex>
          float _wH = wwtpWaveHeight(position.xz, uTime);
          float _wHx = wwtpWaveHeight(position.xz + vec2(0.06, 0.0), uTime);
          float _wHz = wwtpWaveHeight(position.xz + vec2(0.0, 0.06), uTime);
          objectNormal = normalize(vec3((_wH - _wHx) / 0.06, 1.0, (_wH - _wHz) / 0.06));
          `
        )
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `
          #include <begin_vertex>
          transformed.y += _wH;
          vWaveCrest = _wH / max(uWaveAmp, 0.001);
          vWaterXZ = position.xz;
          `
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          /* glsl */ `
          #include <common>
          uniform float uTime;
          uniform float uCrestTint;
          uniform float uSimActive;
          uniform float uAerationGlow;
          uniform float uAerationBoost;
          varying float vWaveCrest;
          varying vec2 vWaterXZ;

          float wwtpCaustic(vec2 p, float t) {
            vec2 uv1 = p * 3.8 + vec2(t * 0.45, -t * 0.38);
            vec2 uv2 = p * 5.2 - vec2(t * 0.34, t * 0.52);
            float c1 = sin(uv1.x + sin(uv1.y * 1.4)) * cos(uv1.y + cos(uv1.x * 1.3));
            float c2 = sin(uv2.x * 1.2 - cos(uv2.y)) * cos(uv2.y * 1.1 + sin(uv2.x));
            return pow(clamp(0.5 + 0.5 * (c1 * 0.55 + c2 * 0.45), 0.0, 1.0), 3.0);
          }
          `
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `
          #include <color_fragment>
          float crestMix = clamp(vWaveCrest * 0.36 + 0.06, 0.0, 0.42) * uCrestTint;
          float caustic = wwtpCaustic(vWaterXZ, uTime * (1.0 + uAerationBoost * 0.9)) * uSimActive;
          float fizzWave = sin(vWaterXZ.x * 27.0 + uTime * (7.2 + uAerationBoost * 9.0)) * cos(vWaterXZ.y * 29.0 - uTime * (6.4 + uAerationBoost * 8.5));
          float fizz = pow(clamp(fizzWave, 0.0, 1.0), 3.2 - uAerationBoost * 0.9) * uAerationGlow * (1.0 + uAerationBoost * 1.45) * uSimActive;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.94, 0.98, 1.0), clamp(crestMix * 0.72 + caustic * 0.18 + fizz * 0.42, 0.0, 0.85));
          diffuseColor.a = clamp(diffuseColor.a + caustic * 0.05 + fizz * 0.15, 0.0, 0.97);
          `
        );
    };

    const surfMesh = new THREE.Mesh(surfGeo, surfMat);
    surfMesh.position.set(surfCenterX, waterTopY, surfCenterZ);
    surfMesh.renderOrder = 3;
    waterGroup.add(surfMesh);
    disposableGeos.push(surfGeo);
    disposableMats.push(surfMat);

    // Crisp waterline meniscus rim tracking water height against concrete walls (or T05 weir plates)
    const rimPlaneGeo = new THREE.PlaneGeometry(surfW + 0.008, surfD + 0.008);
    rimPlaneGeo.rotateX(-Math.PI / 2);
    const rimGeo = new THREE.EdgesGeometry(rimPlaneGeo);
    rimPlaneGeo.dispose();
    const rimHex =
      tank.id === 'T01-A' || tank.id === 'T01-B' || tank.id === 'T06'
        ? 0xfde68a
        : tank.id === 'T03' || tank.id === 'T04'
          ? 0xfef08a
          : 0xe0f2fe;
    const rimMat = new THREE.LineBasicMaterial({
      color: rimHex,
      transparent: true,
      opacity: 0.78,
    });
    const rimMesh = new THREE.LineSegments(rimGeo, rimMat);
    rimMesh.position.set(surfCenterX, waterTopY + 0.008, surfCenterZ);
    rimMesh.renderOrder = 4;
    waterGroup.add(rimMesh);
    disposableGeos.push(rimGeo);
    disposableMats.push(rimMat);

    waterLevelMap.set(tank.id, waterTopY);
    waterSurfaces.push({
      tankId: tank.id,
      mesh: surfMesh,
      volumeMesh: waterMesh,
      rimMesh,
      uniforms,
      baseH: waterH,
      baseY: waterTopY,
      currentY: waterTopY,
      levelAmp: profile.levelAmp,
      levelFreq: profile.levelFreq,
      secondaryAmp: profile.secondaryAmp,
      phase: profile.phase,
    });

    // Special Internals per tank
    if (tank.id === 'T01-A') {
      // Trash basket SC01 suspended beneath inlet pipe
      const basketGroup = new THREE.Group();
      const basketMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.55, 0.45),
        mats.inoxMeshCage
      );
      basketMesh.position.set(tank.xMin + 0.35, TANK_FLOOR_Y + 2.15, tank.zMax - 0.35);
      basketGroup.add(basketMesh);
      const frame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.46, 0.56, 0.46)),
        new THREE.LineBasicMaterial({ color: 0xe2e8f0 })
      );
      frame.position.copy(basketMesh.position);
      basketGroup.add(frame);
      internalsGroup.add(basketGroup);
    }

    if (tank.id === 'T05') {
      // Central Stilling Well Inox 304 (D500 x H1200 mm) + Support Brackets + Sawtooth Weir
      const wellGroup = new THREE.Group();
      const wellTopY = waterTopY + 0.12;
      const wellTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.25, 1.2, 24, 1, true),
        mats.inox304
      );
      wellTube.material = mats.inox304.clone();
      (wellTube.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
      wellTube.position.set(cx, wellTopY - 0.6, cz);
      wellGroup.add(wellTube);

      // 4 radial 45° diagonal Inox 304 support struts anchoring outer wall of D500 stilling well (r = 0.25)
      // strictly clear of PIPE_T04_T05 (Z = +1.10), PIPE_RAS (X = -0.30, Z = +0.56), and PIPE_T05_T07A (Y = -0.96)
      const diagLen = 0.72;
      const diagMidR = 0.25 + diagLen * 0.5;
      const strutY = wellTopY - 0.02;
      [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((ang) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(diagLen, 0.036, 0.042), mats.inox304);
        strut.position.set(cx + Math.cos(ang) * diagMidR, strutY, cz + Math.sin(ang) * diagMidR);
        strut.rotation.y = -ang;
        wellGroup.add(strut);
      });

      // Welded Inox 304 flanged inlet nozzle collar on East wall of D500 stilling well receiving PIPE_T04_T05 (D114)
      const inletCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.078, 0.078, 0.045, 16),
        mats.inox304
      );
      inletCollar.rotation.z = Math.PI / 2;
      inletCollar.position.set(cx + 0.25, -0.87, cz);
      wellGroup.add(inletCollar);

      // =========================================================================
      // 3-SIDED HOLLOW U-CHANNEL PERIMETER COLLECTION LAUNDER + EXTRUDED 90° V-NOTCH
      // SAWTOOTH WEIR PLATES (Máng thu nước răng cưa chữ V 90° Inox 304)
      // Runs continuously along North, West, and South walls draining to NW outlet
      // (PIPE_T05_T07A at [-1.18, -0.96, 0.28]), strictly clear of East feed pipe
      // PIPE_T04_T05 (Z=1.10), 4 diagonal stilling-well struts, PIPE_RAS, and PIPE_ODOR.
      // =========================================================================
      const wallGap = 0.015;
      const launderW = 0.18;
      const wallT = 0.012;
      const floorT = 0.014;

      const xWestOuter = tank.xMin + wallGap + wallT * 0.5;          // -1.279 (outer face -1.285)
      const xWestInner = tank.xMin + wallGap + launderW - wallT * 0.5; // -1.111 (inner face -1.105)
      const zNorthOuter = tank.zMin + wallGap + wallT * 0.5;         // +0.121 (outer face +0.115)
      const zNorthInner = tank.zMin + wallGap + launderW - wallT * 0.5; // +0.289 (inner face +0.295)
      const zSouthOuter = tank.zMax - wallGap - wallT * 0.5;         // +2.079 (outer face +2.085)
      const zSouthInner = tank.zMax - wallGap - launderW + wallT * 0.5; // +1.911 (inner face +1.905)
      const xEastEnd = tank.xMax - 0.04;                             // +0.660

      const troughFloorY = waterTopY - 0.148;                        // -1.098
      const troughBotY = troughFloorY - floorT * 0.5;                // -1.105
      const outerWallTopY = waterTopY + 0.072;                       // -0.878 (+72mm above water)
      const outerWallH = outerWallTopY - troughBotY;
      const outerWallMidY = (troughBotY + outerWallTopY) * 0.5;

      const innerWallTopY = waterTopY + 0.006;                       // -0.944 (flush with V-notch valleys)
      const innerWallH = innerWallTopY - troughBotY;
      const innerWallMidY = (troughBotY + innerWallTopY) * 0.5;

      // Dedicated high-contrast brushed Inox 304 materials & crisp CAD edge lines
      const troughInoxMat = new THREE.MeshStandardMaterial({
        color: 0xdbe4ee,
        roughness: 0.28,
        metalness: 0.68,
      });
      const weirPlateInoxMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.22,
        metalness: 0.78,
      });
      const clampBarMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.35,
        metalness: 0.72,
      });
      const troughWaterMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.1,
        metalness: 0.16,
        transparent: true,
        opacity: 0.8,
      });
      const weirCascadeMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        roughness: 0.08,
        metalness: 0.12,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const weirEdgeMat = new THREE.LineBasicMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.9,
      });
      const troughEdgeMat = new THREE.LineBasicMaterial({
        color: 0x334155,
        transparent: true,
        opacity: 0.58,
      });
      disposableMats.push(
        troughInoxMat,
        weirPlateInoxMat,
        clampBarMat,
        troughWaterMat,
        weirCascadeMat,
        weirEdgeMat,
        troughEdgeMat
      );

      const addTrackedBox = (
        bw: number,
        bh: number,
        bd: number,
        bx: number,
        by: number,
        bz: number,
        mat: THREE.Material,
        withEdges = false,
        edgeMatToUse = troughEdgeMat
      ) => {
        const g = new THREE.BoxGeometry(bw, bh, bd);
        disposableGeos.push(g);
        const m = new THREE.Mesh(g, mat);
        m.position.set(bx, by, bz);
        wellGroup.add(m);
        if (withEdges) {
          const eg = new THREE.EdgesGeometry(g);
          disposableGeos.push(eg);
          const el = new THREE.LineSegments(eg, edgeMatToUse);
          el.position.set(bx, by, bz);
          el.renderOrder = 5;
          wellGroup.add(el);
        }
        return m;
      };

      // Span dimensions for North, South, and West hollow U-trough channels
      const xOuterLeft = xWestOuter - wallT * 0.5;                   // -1.285
      const nsTotalLen = xEastEnd - xOuterLeft;                      // 1.945 m (includes NW/SW corners)
      const nsTotalCx = (xOuterLeft + xEastEnd) * 0.5;
      const nsInnerLen = xEastEnd - (xWestInner + wallT * 0.5);      // 1.765 m
      const nsInnerCx = (xWestInner + wallT * 0.5 + xEastEnd) * 0.5;

      const zOuterNorth = zNorthOuter - wallT * 0.5;                 // +0.115
      const zOuterSouth = zSouthOuter + wallT * 0.5;                 // +2.085
      const westFullLen = zOuterSouth - zOuterNorth;                 // 1.970 m
      const westInnerLen = (zSouthInner - wallT * 0.5) - (zNorthInner + wallT * 0.5); // 1.610 m
      const westCenterX = (xOuterLeft + xWestInner + wallT * 0.5) * 0.5; // -1.195
      const northCenterZ = (zOuterNorth + zNorthInner + wallT * 0.5) * 0.5; // +0.205
      const southCenterZ = (zSouthInner - wallT * 0.5 + zOuterSouth) * 0.5; // +1.995

      // 1. Hollow U-channel floors (North, South, and connecting West trough)
      addTrackedBox(nsTotalLen, floorT, launderW, nsTotalCx, troughFloorY, northCenterZ, troughInoxMat, true);
      addTrackedBox(nsTotalLen, floorT, launderW, nsTotalCx, troughFloorY, southCenterZ, troughInoxMat, true);
      addTrackedBox(launderW, floorT, westInnerLen, westCenterX, troughFloorY, cz, troughInoxMat, true);

      // 2. Outer back walls (tall splash-guard walls near concrete perimeter)
      addTrackedBox(nsTotalLen, outerWallH, wallT, nsTotalCx, outerWallMidY, zNorthOuter, troughInoxMat, true);
      addTrackedBox(nsTotalLen, outerWallH, wallT, nsTotalCx, outerWallMidY, zSouthOuter, troughInoxMat, true);
      addTrackedBox(wallT, outerWallH, westFullLen, xWestOuter, outerWallMidY, cz, troughInoxMat, true);

      // East end-cap plates sealing the hollow North & South launder ends cleanly
      addTrackedBox(wallT, outerWallH, launderW, xEastEnd - wallT * 0.5, outerWallMidY, northCenterZ, troughInoxMat, true);
      addTrackedBox(wallT, outerWallH, launderW, xEastEnd - wallT * 0.5, outerWallMidY, southCenterZ, troughInoxMat, true);

      // 3. Inner weir-backing trough walls (top flush with V-notch valleys at waterTopY + 0.006)
      addTrackedBox(nsInnerLen, innerWallH, wallT, nsInnerCx, innerWallMidY, zNorthInner, troughInoxMat);
      addTrackedBox(nsInnerLen, innerWallH, wallT, nsInnerCx, innerWallMidY, zSouthInner, troughInoxMat);
      addTrackedBox(wallT, innerWallH, westInnerLen, xWestInner, innerWallMidY, cz, troughInoxMat);

      // Inner corner stainless angle posts joining North/West and West/South inner walls
      const cornerPostH = (waterTopY + 0.064) - troughBotY;
      const cornerPostMidY = troughBotY + cornerPostH * 0.5;
      addTrackedBox(0.018, cornerPostH, 0.018, xWestInner, cornerPostMidY, zNorthInner, weirPlateInoxMat, true, weirEdgeMat);
      addTrackedBox(0.018, cornerPostH, 0.018, xWestInner, cornerPostMidY, zSouthInner, weirPlateInoxMat, true, weirEdgeMat);

      // 4. Recessed collected clear-effluent water stream flowing inside the hollow U-trough
      //    (76 mm below basin waterline to clearly show hydraulic drop over V-notches!)
      const troughWaterH = 0.065;
      const troughWaterY = troughFloorY + floorT * 0.5 + troughWaterH * 0.5;
      const innerCavityW = launderW - wallT * 2 - 0.004;
      const nsWaterLen = xEastEnd - wallT - (xWestOuter + wallT * 0.5) - 0.004;
      const nsWaterCx = (xWestOuter + wallT * 0.5 + xEastEnd - wallT) * 0.5;
      const westWaterLen = (zSouthInner - wallT * 0.5) - (zNorthInner + wallT * 0.5) + 0.01;
      const nWater = addTrackedBox(nsWaterLen, troughWaterH, innerCavityW, nsWaterCx, troughWaterY, northCenterZ, troughWaterMat);
      const sWater = addTrackedBox(nsWaterLen, troughWaterH, innerCavityW, nsWaterCx, troughWaterY, southCenterZ, troughWaterMat);
      const wWater = addTrackedBox(innerCavityW, troughWaterH, westWaterLen, westCenterX, troughWaterY, cz, troughWaterMat);
      nWater.renderOrder = 3;
      sWater.renderOrder = 3;
      wWater.renderOrder = 3;

      // 5. Extruded 90° V-notch Sawtooth Weir Plates (49 crisp V-notches protruding +62mm above water!)
      const weirBaseH = 0.075;
      const weirPitch = 0.105;
      const weirDepth = 0.056;
      const weirPlateT = 0.01;
      const weirBottomY = innerWallTopY - weirBaseH; // valleys at innerWallTopY, peaks at waterTopY + 0.062

      const addSawtoothWeirSegment = (
        len: number,
        px: number,
        pz: number,
        rotY: number,
        cascadeOffsetX: number,
        cascadeOffsetZ: number,
        cascadeTiltLocalX: number
      ) => {
        const weirGeo = createSawtoothWeirPlateGeometry(len, weirBaseH, weirPitch, weirDepth, weirPlateT);
        disposableGeos.push(weirGeo);
        const weirMesh = new THREE.Mesh(weirGeo, weirPlateInoxMat);
        weirMesh.position.set(px, weirBottomY, pz);
        weirMesh.rotation.y = rotY;
        weirMesh.renderOrder = 4;
        wellGroup.add(weirMesh);

        // Razor-sharp dark-slate CAD outline tracing every 90° V-notch silhouette
        const weirEdgesGeo = new THREE.EdgesGeometry(weirGeo, 15);
        disposableGeos.push(weirEdgesGeo);
        const weirEdges = new THREE.LineSegments(weirEdgesGeo, weirEdgeMat);
        weirEdges.position.copy(weirMesh.position);
        weirEdges.rotation.copy(weirMesh.rotation);
        weirEdges.renderOrder = 5;
        wellGroup.add(weirEdges);

        // Bolted stainless clamping bar + hex fastener heads along lower weir plate
        const barGeo = new THREE.BoxGeometry(len - 0.02, 0.016, 0.008);
        disposableGeos.push(barGeo);
        const barMesh = new THREE.Mesh(barGeo, clampBarMat);
        const isAlongZ = Math.abs(rotY) > 0.5;
        barMesh.position.set(
          px + (isAlongZ ? (px < cx ? 0.006 : -0.006) : 0),
          waterTopY - 0.028,
          pz + (isAlongZ ? 0 : (pz < cz ? 0.006 : -0.006))
        );
        barMesh.rotation.y = rotY;
        wellGroup.add(barMesh);

        const boltCount = Math.max(4, Math.floor(len / 0.24));
        const boltGeo = new THREE.BoxGeometry(0.012, 0.012, 0.012);
        disposableGeos.push(boltGeo);
        for (let b = 0; b < boltCount; b++) {
          const offset = -len * 0.44 + (len * 0.88 * b) / Math.max(1, boltCount - 1);
          const bolt = new THREE.Mesh(boltGeo, weirPlateInoxMat);
          bolt.position.set(
            barMesh.position.x + (isAlongZ ? 0 : offset),
            barMesh.position.y,
            barMesh.position.z + (isAlongZ ? offset : 0)
          );
          wellGroup.add(bolt);
        }

        // Translucent cascading water sheet spilling from V-notch valleys into recessed U-trough
        const cascGeo = new THREE.PlaneGeometry(len - 0.03, 0.072);
        disposableGeos.push(cascGeo);
        const cascMesh = new THREE.Mesh(cascGeo, weirCascadeMat);
        cascMesh.position.set(px + cascadeOffsetX, waterTopY - 0.032, pz + cascadeOffsetZ);
        cascMesh.rotation.order = 'YXZ';
        cascMesh.rotation.set(cascadeTiltLocalX, rotY, 0);
        cascMesh.renderOrder = 4;
        wellGroup.add(cascMesh);
      };

      // North V-notch weir plate (17 teeth)
      addSawtoothWeirSegment(
        nsInnerLen,
        nsInnerCx,
        zNorthInner + wallT * 0.5 + weirPlateT * 0.5,
        0,
        0,
        -0.028,
        +0.38
      );
      // South V-notch weir plate (17 teeth)
      addSawtoothWeirSegment(
        nsInnerLen,
        nsInnerCx,
        zSouthInner - wallT * 0.5 - weirPlateT * 0.5,
        0,
        0,
        +0.028,
        -0.38
      );
      // West V-notch weir plate (15 teeth)
      addSawtoothWeirSegment(
        westInnerLen,
        xWestInner + wallT * 0.5 + weirPlateT * 0.5,
        cz,
        Math.PI / 2,
        -0.028,
        0,
        +0.38
      );

      // 6. NW Corner Effluent Outlet Nozzle Flange connecting hollow U-trough to PIPE_T05_T07A ([-1.18, -0.96, 0.28])
      const outletFlangeGeo = new THREE.CylinderGeometry(0.076, 0.076, 0.024, 18);
      disposableGeos.push(outletFlangeGeo);
      const outletFlange = new THREE.Mesh(outletFlangeGeo, clampBarMat);
      outletFlange.rotation.x = Math.PI / 2;
      outletFlange.position.set(-1.18, -0.96, zNorthOuter);
      wellGroup.add(outletFlange);

      // 7. Wall-mounted Inox 304 L-brackets supporting the suspended hollow U-trough under floor
      const bracketY = troughBotY - 0.055;
      [-0.85, -0.22, 0.42].forEach((bx) => {
        addTrackedBox(0.024, 0.11, 0.15, bx, bracketY, northCenterZ - 0.015, clampBarMat);
        addTrackedBox(0.024, 0.11, 0.15, bx, bracketY, southCenterZ + 0.015, clampBarMat);
      });
      [0.58, 1.10, 1.62].forEach((bz) => {
        addTrackedBox(0.15, 0.11, 0.024, westCenterX - 0.015, bracketY, bz, clampBarMat);
      });

      // 8. Low-profile Semi-Submerged Inox 304 Scum Baffle (Tấm chắn váng bùn nổi)
      //    Offset 56mm inward from sawtooth weir; top sits at waterTopY + 0.020 (42mm BELOW sawtooth peaks!)
      //    so it never obscures the 90° V-notch teeth while staying 54mm clear of diagonal well struts.
      const baffleOffset = 0.056;
      const baffleH = 0.105;
      const baffleMidY = waterTopY - 0.032; // spans waterTopY - 0.085 .. waterTopY + 0.020
      const baffleT = 0.007;
      const zNorthBaffle = zNorthInner + wallT * 0.5 + weirPlateT + baffleOffset;
      const zSouthBaffle = zSouthInner - wallT * 0.5 - weirPlateT - baffleOffset;
      const xWestBaffle = xWestInner + wallT * 0.5 + weirPlateT + baffleOffset;
      const nsBaffleLen = xEastEnd - xWestBaffle;
      const nsBaffleCx = (xWestBaffle + xEastEnd) * 0.5;
      const westBaffleLen = zSouthBaffle - zNorthBaffle;

      addTrackedBox(nsBaffleLen, baffleH, baffleT, nsBaffleCx, baffleMidY, zNorthBaffle, troughInoxMat, true);
      addTrackedBox(nsBaffleLen, baffleH, baffleT, nsBaffleCx, baffleMidY, zSouthBaffle, troughInoxMat, true);
      addTrackedBox(baffleT, baffleH, westBaffleLen, xWestBaffle, baffleMidY, cz, troughInoxMat, true);

      // Slender horizontal stainless spacer straps anchoring scum baffle below the V-notch valleys
      const strapY = waterTopY - 0.036;
      [-0.75, -0.10, 0.50].forEach((sx) => {
        addTrackedBox(0.018, 0.016, baffleOffset + 0.015, sx, strapY, zNorthBaffle - baffleOffset * 0.5, clampBarMat);
        addTrackedBox(0.018, 0.016, baffleOffset + 0.015, sx, strapY, zSouthBaffle + baffleOffset * 0.5, clampBarMat);
      });
      [0.62, 1.10, 1.58].forEach((sz) => {
        addTrackedBox(baffleOffset + 0.015, 0.016, 0.018, xWestBaffle - baffleOffset * 0.5, strapY, sz, clampBarMat);
      });

      internalsGroup.add(wellGroup);
    }

    if (tank.id === 'T02') {
      // Inox 304 8x8mm protective screen cage around WP02-A/B pumps (East corner of T02)
      const cage = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), mats.inoxMeshCage);
      cage.position.set(tank.xMax - 0.6, TANK_FLOOR_Y + 0.48, tank.zMin + 0.6);
      internalsGroup.add(cage);
      const cageFrame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.96, 0.96, 0.96)),
        new THREE.LineBasicMaterial({ color: 0x94a3b8 })
      );
      cageFrame.position.copy(cage.position);
      internalsGroup.add(cageFrame);
    }

    if (tank.id === 'T04') {
      // Inox 304 8x8mm protective screen cage around WP04-A/B pumps (West side of T04)
      const cage = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 0.9), mats.inoxMeshCage);
      cage.position.set(tank.xMin + 0.55, TANK_FLOOR_Y + 0.48, tank.zMin + 0.6);
      internalsGroup.add(cage);
      const cageFrame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.91, 0.96, 0.91)),
        new THREE.LineBasicMaterial({ color: 0x94a3b8 })
      );
      cageFrame.position.copy(cage.position);
      internalsGroup.add(cageFrame);
    }

    // Invisible raycast hit proxy for clean click selection
    const proxy = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.06, wallH - 0.1, d - 0.06),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    proxy.position.set(cx, wallMidY, cz);
    proxy.userData.entityId = tank.id;
    hitProxies.push(proxy);
    structureGroup.add(proxy);

    // Selection highlight wireframe box
    const hlGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.04, wallH + 0.08, d + 0.04));
    const hlMat = new THREE.LineBasicMaterial({ color: 0x0284c7 });
    const hlLines = new THREE.LineSegments(hlGeo, hlMat);
    hlLines.position.set(cx, wallMidY, cz);
    hlLines.visible = false;
    highlightBoxes.set(tank.id, hlLines);
    structureGroup.add(hlLines);

    // 3D DOM callout anchor above tank center
    labelAnchors.push({
      id: tank.id,
      code: tank.code,
      subLabel: `WL ${tank.wlM.toFixed(2)}m`,
      pos: new THREE.Vector3(cx, TANK_TOP_Y + 0.32, cz),
    });
  });

  return {
    structureGroup,
    coverSlabGroup,
    waterGroup,
    internalsGroup,
    waterSurfaces,
    waterLevelMap,
    hitProxies,
    highlightBoxes,
    labelAnchors,
    dispose: () => {
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
    },
  };
}
