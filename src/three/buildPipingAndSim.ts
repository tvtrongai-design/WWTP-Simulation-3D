import * as THREE from 'three';
import {
  DEFAULT_PIPE_VISIBILITY,
  PIPE_ITEMS,
  PipeCategoryId,
  PipeVisibilityMap,
  TANKS,
  TANK_FLOOR_Y,
} from '../data/wwtpData';
import {
  DEFAULT_PUMP_STATES,
  PumpOperationState,
  getMx03TargetVelocity,
} from '../types/pumps';
import { MaterialLibrary } from './materials';
import { buildSmoothPipeGeometry } from './pipeGeometry';

export type FlowCircuitKey =
  | 'inlet'
  | 't01_ab'
  | 'wp01b'
  | 'wp01b_bypass'
  | 'wp02'
  | 't03_t04'
  | 'wp04_nitrate'
  | 't04_t05'
  | 'wp05_ras'
  | 'wp05_was'
  | 't05_t07a'
  | 'fp07_suction'
  | 'fp07_filter'
  | 'fp07_backwash'
  | 'air'
  | 'odor_chem';

const CIRCUIT_INDEX: Record<FlowCircuitKey, number> = {
  inlet: 0,
  t01_ab: 1,
  wp01b: 2,
  wp01b_bypass: 3,
  wp02: 4,
  t03_t04: 5,
  wp04_nitrate: 6,
  t04_t05: 7,
  wp05_ras: 8,
  wp05_was: 9,
  t05_t07a: 10,
  fp07_suction: 11,
  fp07_filter: 12,
  fp07_backwash: 13,
  air: 14,
  odor_chem: 15,
};
const CIRCUIT_COUNT = 16;

export interface FlowRoute {
  curve: THREE.Curve<THREE.Vector3>;
  colorHex: number;
  speed: number;
  count: number;
  circuit: FlowCircuitKey;
  category: PipeCategoryId;
  pipeId: string;
}

export interface PipingAndSimResult {
  pipingGroup: THREE.Group;
  simulationGroup: THREE.Group;
  pipeSimGroup: THREE.Group;
  setSimActive: (activeFactor: number, aerationBoostFactor?: number) => void;
  setFlowParticlesVisible: (visible: boolean) => void;
  setPipeVisibility: (visibility: PipeVisibilityMap) => void;
  setTheme: (theme: 'light-bim' | 'dark-studio') => void;
  setPumpStates: (states: PumpOperationState) => void;
  updateSimulation: (
    dt: number,
    elapsed: number,
    speedMult: number,
    waterLevelMap?: Map<string, number>,
    aeroPhaseElapsed?: number,
    aerationBoostFactor?: number,
    simSpeedValue?: number
  ) => void;
  dispose: () => void;
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);

function createParticleGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.32, 'rgba(224, 247, 255, 0.88)');
  grad.addColorStop(0.7, 'rgba(125, 211, 252, 0.28)');
  grad.addColorStop(1, 'rgba(125, 211, 252, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Molded Sanitary / Hydraulic T-Junction (Tê đều / Tê giảm) with smooth socket hub collars on all 3 ports.
 */
function addPipeTee(
  parent: THREE.Group,
  pos: [number, number, number],
  runAxis: 'x' | 'y' | 'z',
  branchDir: 'x' | '-x' | 'y' | '-y' | 'z' | '-z',
  runRadius: number,
  branchRadius: number,
  material: THREE.Material
) {
  const runDir = new THREE.Vector3(
    runAxis === 'x' ? 1 : 0,
    runAxis === 'y' ? 1 : 0,
    runAxis === 'z' ? 1 : 0
  );
  const bDir = new THREE.Vector3(
    branchDir === 'x' ? 1 : branchDir === '-x' ? -1 : 0,
    branchDir === 'y' ? 1 : branchDir === '-y' ? -1 : 0,
    branchDir === 'z' ? 1 : branchDir === '-z' ? -1 : 0
  );

  const runGroup = new THREE.Group();
  runGroup.position.set(pos[0], pos[1], pos[2]);
  runGroup.quaternion.setFromUnitVectors(UP_AXIS, runDir);

  const barrelLen = Math.max(0.08, runRadius * 3.8);
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(runRadius * 1.18, runRadius * 1.18, barrelLen, 18),
    material
  );
  runGroup.add(barrel);

  [-barrelLen * 0.44, barrelLen * 0.44].forEach((oy) => {
    const lip = new THREE.Mesh(
      new THREE.CylinderGeometry(runRadius * 1.26, runRadius * 1.26, barrelLen * 0.14, 18),
      material
    );
    lip.position.y = oy;
    runGroup.add(lip);
  });
  parent.add(runGroup);

  const brLen = Math.max(0.05, runRadius * 1.15 + branchRadius * 1.65);
  const brGroup = new THREE.Group();
  brGroup.position.set(pos[0], pos[1], pos[2]);
  brGroup.quaternion.setFromUnitVectors(UP_AXIS, bDir);

  const brSocket = new THREE.Mesh(
    new THREE.CylinderGeometry(branchRadius * 1.19, branchRadius * 1.19, brLen, 18),
    material
  );
  brSocket.position.y = brLen * 0.5;
  brGroup.add(brSocket);

  const brLip = new THREE.Mesh(
    new THREE.CylinderGeometry(branchRadius * 1.27, branchRadius * 1.27, Math.max(0.014, branchRadius * 0.44), 18),
    material
  );
  brLip.position.y = brLen * 0.94;
  brGroup.add(brLip);

  parent.add(brGroup);
}

/**
 * 45° Sanitary Wye-Tee (Tê chữ Y 45° chuyên dụng nước thải) reducing headloss & solids trapping at splits/merges.
 */
function addWastewaterWye45(
  parent: THREE.Group,
  pos: [number, number, number],
  runDirVec: [number, number, number],
  branchDirVec: [number, number, number],
  runRadius: number,
  branchRadius: number,
  material: THREE.Material
) {
  const rDir = new THREE.Vector3(...runDirVec).normalize();
  const bDir = new THREE.Vector3(...branchDirVec).normalize();
  // Diagonal 45° swept boss bisecting run & branch directions
  const wyeDir = rDir.clone().add(bDir).normalize();

  const runGroup = new THREE.Group();
  runGroup.position.set(pos[0], pos[1], pos[2]);
  runGroup.quaternion.setFromUnitVectors(UP_AXIS, rDir);

  const barrelLen = Math.max(0.095, runRadius * 4.4);
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(runRadius * 1.18, runRadius * 1.18, barrelLen, 18),
    material
  );
  runGroup.add(barrel);
  [-barrelLen * 0.45, barrelLen * 0.45].forEach((oy) => {
    const lip = new THREE.Mesh(
      new THREE.CylinderGeometry(runRadius * 1.26, runRadius * 1.26, barrelLen * 0.13, 18),
      material
    );
    lip.position.y = oy;
    runGroup.add(lip);
  });
  parent.add(runGroup);

  const wyeLen = Math.max(0.065, runRadius * 1.2 + branchRadius * 2.1);
  const wyeGroup = new THREE.Group();
  wyeGroup.position.set(pos[0], pos[1], pos[2]);
  wyeGroup.quaternion.setFromUnitVectors(UP_AXIS, wyeDir);

  const wyeBoss = new THREE.Mesh(
    new THREE.CylinderGeometry(branchRadius * 1.19, branchRadius * 1.22, wyeLen, 18),
    material
  );
  wyeBoss.position.y = wyeLen * 0.5;
  wyeGroup.add(wyeBoss);

  const wyeLip = new THREE.Mesh(
    new THREE.CylinderGeometry(branchRadius * 1.27, branchRadius * 1.27, Math.max(0.014, branchRadius * 0.42), 18),
    material
  );
  wyeLip.position.y = wyeLen * 0.94;
  wyeGroup.add(wyeLip);

  parent.add(wyeGroup);
}

/**
 * Standard industrial Inox 304 U-bolt / Omega pipe clamp (cùm ôm ống tiêu chuẩn)
 * with black EPDM anti-vibration rubber cushion, mounting ears, and twin hex nuts.
 * `mountDir` points from the pipe centerline toward the support rail / wall / ceiling.
 */
function addPipeClamp(
  parent: THREE.Group,
  pipePos: [number, number, number],
  pipeAxis: 'x' | 'y' | 'z',
  radius: number,
  mountDir: 'x' | '-x' | 'y' | '-y' | 'z' | '-z',
  mats: MaterialLibrary,
  standoffToMount = 0
) {
  const g = addAxisOrientedGroup(parent, pipePos, pipeAxis);
  const bandW = Math.max(0.018, Math.min(0.032, radius * 0.85));

  // 1. Black EPDM anti-vibration rubber cushion lining between pipe & steel clamp
  const epdm = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.09, radius * 1.09, bandW * 1.18, 18),
    mats.diffuserRubber
  );
  g.add(epdm);

  // 2. Brushed Inox 304 split/omega steel clamp strap gripping the pipe
  const strap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.24, radius * 1.24, bandW, 18),
    mats.inox304
  );
  g.add(strap);

  // 3. Twin bolted clamping ear flanges + hex nuts oriented perpendicular to pipeAxis & mountDir
  const mVec = new THREE.Vector3(
    mountDir === 'x' ? 1 : mountDir === '-x' ? -1 : 0,
    mountDir === 'y' ? 1 : mountDir === '-y' ? -1 : 0,
    mountDir === 'z' ? 1 : mountDir === '-z' ? -1 : 0
  );
  const aVec = new THREE.Vector3(
    pipeAxis === 'x' ? 1 : 0,
    pipeAxis === 'y' ? 1 : 0,
    pipeAxis === 'z' ? 1 : 0
  );
  const earSide = new THREE.Vector3().crossVectors(aVec, mVec).normalize();

  const earDist = radius * 1.44;
  const earOffsetAlongMount = radius * 1.06;
  const lugW = Math.max(0.012, radius * 0.45);
  const lugThick = Math.max(0.006, radius * 0.22);

  [-1, 1].forEach((side) => {
    const earPos = new THREE.Vector3(pipePos[0], pipePos[1], pipePos[2])
      .addScaledVector(earSide, side * earDist)
      .addScaledVector(mVec, earOffsetAlongMount);

    const lug = new THREE.Mesh(
      new THREE.BoxGeometry(
        pipeAxis === 'x' ? bandW : lugW,
        pipeAxis === 'y' ? bandW : lugW,
        pipeAxis === 'z' ? bandW : lugW
      ),
      mats.inox304
    );
    // Flatten lug along mountDir so it seats cleanly on the rail/bracket face
    if (mountDir === 'x' || mountDir === '-x') lug.scale.x = lugThick / lugW;
    else if (mountDir === 'y' || mountDir === '-y') lug.scale.y = lugThick / lugW;
    else lug.scale.z = lugThick / lugW;
    lug.position.copy(earPos);
    parent.add(lug);

    // Hex clamping bolt + nut fastening clamp ear to the Unistrut rail / bracket (bolt head on operator-accessible side)
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0045, 0.0045, Math.max(0.016, radius * 0.65), 6),
      mats.castIronPump
    );
    bolt.quaternion.setFromUnitVectors(UP_AXIS, mVec);
    bolt.position.copy(earPos).addScaledVector(mVec, -0.003);
    parent.add(bolt);
  });

  // 4. Optional threaded standoff stud bridging from clamp saddle to support rail/wall
  if (standoffToMount > 0.006) {
    const stud = new THREE.Mesh(
      new THREE.CylinderGeometry(Math.max(0.006, radius * 0.24), Math.max(0.006, radius * 0.24), standoffToMount, 8),
      mats.inox304
    );
    stud.quaternion.setFromUnitVectors(UP_AXIS, mVec);
    stud.position
      .set(pipePos[0], pipePos[1], pipePos[2])
      .addScaledVector(mVec, radius * 1.18 + standoffToMount * 0.5);
    parent.add(stud);

    // Saddle coupling nut on the pipe clamp boss
    const boss = new THREE.Mesh(
      new THREE.CylinderGeometry(Math.max(0.01, radius * 0.42), Math.max(0.01, radius * 0.42), 0.014, 6),
      mats.castIronPump
    );
    boss.quaternion.setFromUnitVectors(UP_AXIS, mVec);
    boss.position
      .set(pipePos[0], pipePos[1], pipePos[2])
      .addScaledVector(mVec, radius * 1.24);
    parent.add(boss);
  }
}

/**
 * Inox 304 ceiling drop-rod pipe hanger (cùm treo ống có ty ren + đệm cao su EPDM)
 * anchoring horizontal pipes cleanly to cover slab / roof soffit — rod terminates cleanly
 * at the clamp top boss (ZERO piercing through the pipe!).
 */
function addCeilingPipeHanger(
  parent: THREE.Group,
  pipePos: [number, number, number],
  pipeAxis: 'x' | 'z',
  radius: number,
  mats: MaterialLibrary,
  soffitY = -0.25
) {
  const rodH = Math.max(0.02, soffitY - (pipePos[1] + radius * 1.22));
  addPipeClamp(parent, pipePos, pipeAxis, radius, 'y', mats, rodH);

  // Ceiling anchor baseplate + 4 corner anchor bolts flush against concrete soffit
  const plateW = Math.max(0.06, radius * 2.1);
  const anchor = new THREE.Mesh(
    new THREE.BoxGeometry(plateW, 0.01, plateW),
    mats.castIronPump
  );
  anchor.position.set(pipePos[0], soffitY - 0.005, pipePos[2]);
  parent.add(anchor);
}

function addPipeRun(
  parent: THREE.Group,
  points: [number, number, number][],
  radius: number,
  material: THREE.Material,
  mats: MaterialLibrary,
  _unusedValves?: number[],
  addBendFittings = true
): THREE.Curve<THREE.Vector3> {
  void _unusedValves;
  void mats;
  const { geometry, curve } = buildSmoothPipeGeometry(points, radius, {
    addBendFittings,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.userData.pipePath = curve;
  mesh.userData.pipeRadius = radius;
  parent.add(mesh);

  return curve;
}

function addAxisOrientedGroup(
  parent: THREE.Group,
  pos: [number, number, number],
  axis: 'x' | 'y' | 'z'
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  if (axis === 'x') g.rotation.z = -Math.PI / 2;
  else if (axis === 'z') g.rotation.x = Math.PI / 2;
  parent.add(g);
  return g;
}

/**
 * Operator-facing flanged isolation gate/butterfly valve with explicit handwheel direction.
 * Always placed strictly on straight pipe runs (>= 150mm clear of elbows/tees/walls)
 * inside the grated Technical Trench, directly beneath Maintenance Manholes, or in the Control House.
 */
function addManualValve(
  parent: THREE.Group,
  pos: [number, number, number],
  axis: 'x' | 'y' | 'z',
  wheelDir: 'x' | '-x' | 'z' | '-z' | 'y',
  radius: number,
  mats: MaterialLibrary
) {
  const g = addAxisOrientedGroup(parent, pos, axis);
  g.userData.valvePos = pos;
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.58, radius * 1.58, radius * 2.4, 18),
    mats.castIronPump
  );
  g.add(body);
  // Twin flanged end collars mating cleanly to straight pipe run
  [-radius * 1.15, radius * 1.15].forEach((oy) => {
    const flange = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.88, radius * 1.88, radius * 0.34, 18),
      mats.inox304
    );
    flange.position.y = oy;
    g.add(flange);
  });
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.98, radius * 1.98, radius * 0.68, 18),
    mats.valveRed
  );
  g.add(collar);

  // World-aligned stem + handwheel so it always faces the operator walkway / trench grate / manhole
  const dirVec = new THREE.Vector3(
    wheelDir === 'x' ? 1 : wheelDir === '-x' ? -1 : 0,
    wheelDir === 'y' ? 1 : 0,
    wheelDir === 'z' ? 1 : wheelDir === '-z' ? -1 : 0
  );
  const stemGroup = new THREE.Group();
  stemGroup.position.set(pos[0], pos[1], pos[2]);
  stemGroup.quaternion.setFromUnitVectors(UP_AXIS, dirVec);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, radius * 2.25, 10),
    mats.inox304
  );
  stem.position.y = radius * 1.82;
  stemGroup.add(stem);

  const wheel = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.3, radius * 0.24, 10, 18),
    mats.valveRed
  );
  wheel.rotation.x = Math.PI / 2;
  wheel.position.y = radius * 2.95;
  stemGroup.add(wheel);

  parent.add(stemGroup);
}

/**
 * Swing/wafer non-return Check Valve (Van 1 chiều) preventing backflow & water hammer.
 */
function addCheckValve(
  parent: THREE.Group,
  pos: [number, number, number],
  axis: 'x' | 'y' | 'z',
  radius: number,
  mats: MaterialLibrary
) {
  const g = addAxisOrientedGroup(parent, pos, axis);
  g.userData.valvePos = pos;
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.7, radius * 1.7, radius * 2.6, 18),
    mats.castIronPump
  );
  g.add(body);
  // Brass/amber indicator band signifying non-return swing-check assembly
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.88, radius * 1.88, radius * 0.88, 18),
    mats.pipeAir
  );
  g.add(band);
  [-radius * 1.32, radius * 1.32].forEach((oy) => {
    const fl = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.98, radius * 1.98, radius * 0.34, 18),
      mats.inox304
    );
    fl.position.y = oy;
    g.add(fl);
  });
}

/**
 * Rubber EPDM twin-sphere anti-vibration flexible coupling (Khớp nối mềm chống rung).
 */
function addFlexJoint(
  parent: THREE.Group,
  pos: [number, number, number],
  axis: 'x' | 'y' | 'z',
  radius: number,
  mats: MaterialLibrary
) {
  const g = addAxisOrientedGroup(parent, pos, axis);
  [-radius * 1.3, radius * 1.3].forEach((oy) => {
    const fl = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.85, radius * 1.85, radius * 0.38, 12),
      mats.castIronPump
    );
    fl.position.y = oy;
    g.add(fl);
  });
  [-radius * 0.55, radius * 0.55].forEach((oy) => {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 1.35, radius * 0.42, 8, 14),
      mats.diffuserRubber
    );
    rib.rotation.x = Math.PI / 2;
    rib.position.y = oy;
    g.add(rib);
  });
}

/**
 * Bolted steel transition flange coupling (e.g. SUS304 hot-air riser → HDPE buried distribution).
 */
function addFlangeCoupling(
  parent: THREE.Group,
  pos: [number, number, number],
  axis: 'x' | 'y' | 'z',
  radius: number,
  mats: MaterialLibrary
) {
  const g = addAxisOrientedGroup(parent, pos, axis);
  [-radius * 0.32, radius * 0.32].forEach((oy) => {
    const fl = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.95, radius * 1.95, radius * 0.42, 14),
      mats.castIronPump
    );
    fl.position.y = oy;
    g.add(fl);
  });
  const gasket = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.85, radius * 1.85, radius * 0.18, 14),
    mats.diffuserRubber
  );
  g.add(gasket);
}

/**
 * Clean-water inline flowmeter FM07B mounted at eye level on the FT07 → T07B riser.
 */
function addInlineFlowMeter(
  parent: THREE.Group,
  pos: [number, number, number],
  mats: MaterialLibrary
) {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.22, 14), mats.pumpAccentBlue);
  g.add(body);
  [-0.12, 0.12].forEach((oy) => {
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.024, 12), mats.castIronPump);
    fl.position.y = oy;
    g.add(fl);
  });
  const dialHousing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.07), mats.castIronPump);
  dialHousing.position.set(0, 0, 0.075);
  g.add(dialHousing);
  const dialFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.082, 0.065),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  dialFace.position.set(0, 0, 0.112);
  g.add(dialFace);

  parent.add(g);
}

/**
 * Color-coded identification collar for each of the 4 independent chemical dosing lines.
 */
function addChemColorBand(
  parent: THREE.Group,
  pos: [number, number, number],
  axis: 'x' | 'y' | 'z',
  colorHex: number,
  radius = 0.014
) {
  const g = addAxisOrientedGroup(parent, pos, axis);
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.1 });
  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.55, radius * 1.55, 0.09, 10),
    mat
  );
  g.add(sleeve);
}

function addSlottedScreenCap(
  parent: THREE.Group,
  pos: [number, number, number],
  mats: MaterialLibrary
) {
  // Slotted vertical PVC D114 screen with 8mm slots preventing MBBR media escape
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.42, 14), mats.inoxMeshCage);
  body.position.set(pos[0], pos[1] - 0.18, pos[2]);
  g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.04, 14), mats.pipeProcess);
  cap.position.set(pos[0], pos[1] - 0.4, pos[2]);
  g.add(cap);
  parent.add(g);
}

/**
 * Sub-slab headspace breather intake hood (rọ thu thông hơi dưới bản nắp bể)
 * Keeps 100% of concrete tank roof clear for vehicular traffic (đường xe chạy).
 */
function addSubSlabVentIntake(
  parent: THREE.Group,
  x: number,
  z: number,
  mats: MaterialLibrary,
  intakeY = -0.52
) {
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.06, 12), mats.inox304);
  hood.position.set(x, intakeY, z);
  parent.add(hood);

  const screen = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 12), mats.inoxMeshCage);
  screen.position.set(x, intakeY - 0.035, z);
  parent.add(screen);
}


/**
 * Standard industrial stainless/galvanized Unistrut pipe support racks, gusseted wall brackets,
 * 4-tier cantilevered chemical dosing rack, & overhead trapeze hangers inside the Control House.
 *
 * ZERO pipes pass through any support post, crossbar, or drop rod: every pipe sits cleanly
 * outside/atop its Unistrut rail or cantilever bracket and is mechanically fastened with
 * EPDM-lined Inox 304 U-bolt / Omega pipe clamps (cùm ôm ống tiêu chuẩn).
 */
function buildIndoorPipeRacks(parent: THREE.Group, mats: MaterialLibrary) {
  const strutMat = mats.inox304;
  const anchorMat = mats.castIronPump;

  const addBar = (sx: number, sy: number, sz: number, x: number, y: number, z: number, mat = strutMat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.userData.isSupportStrut = true;
    parent.add(m);
  };

  // Helper: Gusseted wall-mount cantilever L-bracket + 4-bolt anchor plate + EPDM Inox clamp
  const addWallCantileverSupport = (
    pipePos: [number, number, number],
    pipeAxis: 'x' | 'z',
    pipeRadius: number,
    wallSide: 'north' | 'west' | 'east',
    wallFaceCoord: number
  ) => {
    const armH = 0.032;
    const armW = 0.036;
    const armY = pipePos[1] - pipeRadius - 0.003 - armH * 0.5;
    const plateH = 0.2;
    const plateW = 0.075;
    const plateThick = 0.012;

    if (wallSide === 'north') {
      const reach = Math.abs(pipePos[2] - wallFaceCoord) + pipeRadius + 0.045;
      addBar(armW, armH, reach, pipePos[0], armY, wallFaceCoord + reach * 0.5);
      addBar(plateW, plateH, plateThick, pipePos[0], armY - 0.055, wallFaceCoord + plateThick * 0.5, anchorMat);
      // 45° diagonal knee-brace gusset transferring pipe gravity load cleanly into North wall
      const braceLen = Math.min(reach * 0.85, 0.22);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, braceLen), strutMat);
      brace.position.set(pipePos[0], armY - braceLen * 0.34, wallFaceCoord + braceLen * 0.38);
      brace.rotation.x = -Math.PI / 4;
      parent.add(brace);
    } else if (wallSide === 'west') {
      const reach = Math.abs(pipePos[0] - wallFaceCoord) + pipeRadius + 0.045;
      addBar(reach, armH, armW, wallFaceCoord + reach * 0.5, armY, pipePos[2]);
      addBar(plateThick, plateH, plateW, wallFaceCoord + plateThick * 0.5, armY - 0.055, pipePos[2], anchorMat);
      const braceLen = Math.min(reach * 0.85, 0.22);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(braceLen, 0.022, 0.018), strutMat);
      brace.position.set(wallFaceCoord + braceLen * 0.38, armY - braceLen * 0.34, pipePos[2]);
      brace.rotation.z = Math.PI / 4;
      parent.add(brace);
    } else {
      const reach = Math.abs(wallFaceCoord - pipePos[0]) + pipeRadius + 0.045;
      addBar(reach, armH, armW, wallFaceCoord - reach * 0.5, armY, pipePos[2]);
      addBar(plateThick, plateH, plateW, wallFaceCoord - plateThick * 0.5, armY - 0.055, pipePos[2], anchorMat);
      const braceLen = Math.min(reach * 0.85, 0.22);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(braceLen, 0.022, 0.018), strutMat);
      brace.position.set(wallFaceCoord - braceLen * 0.38, armY - braceLen * 0.34, pipePos[2]);
      brace.rotation.z = -Math.PI / 4;
      parent.add(brace);
    }

    // Standard Inox 304 U-bolt / Omega pipe clamp bolting pipe down onto cantilever bracket
    addPipeClamp(parent, pipePos, pipeAxis, pipeRadius, '-y', mats);
  };

  // -------------------------------------------------------------------------
  // 1. CONSOLIDATED SOUTH-EAST PIPE & ELECTRICAL ENTRY PORTAL UNISTRUT FRAME
  //    Offset cleanly to Z = -4.162 (South side of ALL vertical risers at Z = -4.28 & -4.22!)
  //    Anchored solidly on top of concrete entryCurb (Y = +0.12, Z = -4.44..-4.12).
  //    Every vertical riser is clamped to the horizontal Unistrut rails via standoff cùm ôm ống!
  // -------------------------------------------------------------------------
  const PORTAL_Z = -4.162; // North face = -4.180: 10mm+ clear of Backwash (-4.22) & 56mm+ clear of -4.28 risers!
  [1.0, 1.96].forEach((ux) => {
    addBar(0.042, 2.54, 0.036, ux, 1.39, PORTAL_Z);
    // Bolted steel baseplate sitting flush on entryCurb top (Y = +0.12, Z = -4.44..-4.12), clear of Backwash riser
    addBar(0.074, 0.016, 0.068, ux, 0.128, PORTAL_Z + 0.004, anchorMat);
  });

  // Crossbar elevations strictly clear of all valves (Y=1.25, 1.44), flanges (Y=1.15), & elbows (Y=2.28, 2.52, 2.86)
  const portalRailYs = [0.3, 0.92, 1.66, 2.4];
  portalRailYs.forEach((ry) => {
    addBar(1.0, 0.036, 0.036, 1.48, ry, PORTAL_Z);
  });

  // Clamp EVERY vertical portal riser cleanly onto the Unistrut crossbars via EPDM Inox clamps + standoffs
  const portalVerticalPipes: {
    x: number;
    z: number;
    r: number;
    yMin: number;
    yMax: number;
  }[] = [
    { x: 1.14, z: -4.28, r: 0.014, yMin: 0.15, yMax: 0.6 },   // ĐL-02 Chlorine
    { x: 1.22, z: -4.28, r: 0.014, yMin: 0.15, yMax: 0.42 },  // ĐL-04 PAC
    { x: 1.3, z: -4.28, r: 0.014, yMin: 0.15, yMax: 0.5 },    // ĐL-03 Na2CO3
    { x: 1.38, z: -4.28, r: 0.014, yMin: 0.15, yMax: 0.34 },  // ĐL-01 Molasses
    { x: 1.48, z: -4.28, r: 0.036, yMin: 0.15, yMax: 1.08 },  // HDPE Air drop (below flange)
    { x: 1.48, z: -4.28, r: 0.044, yMin: 1.56, yMax: 2.2 },   // SUS304 Hot Air drop (above valve)
    { x: 1.6, z: -4.28, r: 0.034, yMin: 0.15, yMax: 2.75 },   // 380V Electrical drop
    { x: 1.71, z: -4.28, r: 0.032, yMin: 0.15, yMax: 2.46 },  // Filtered Clean Water drop
    { x: 1.89, z: -4.22, r: 0.026, yMin: 0.15, yMax: 1.68 },  // Backwash drain drop
  ];
  portalRailYs.forEach((ry) => {
    portalVerticalPipes.forEach((vp) => {
      if (ry >= vp.yMin && ry <= vp.yMax) {
        const railNorthFace = PORTAL_Z - 0.018;
        const standoff = Math.max(0.008, railNorthFace - (vp.z + vp.r * 1.18));
        addPipeClamp(parent, [vp.x, ry, vp.z], 'y', vp.r, 'z', mats, standoff);
      }
    });
  });

  // -------------------------------------------------------------------------
  // 2. NORTH, WEST & EAST OVERHEAD DRY ELECTRICAL CONDUIT SUPPORTS (Y = +2.86, r = 0.034)
  // -------------------------------------------------------------------------
  [-4.6, -3.2, -1.75, -0.2, 1.25].forEach((bx) => {
    addWallCantileverSupport([bx, 2.86, -7.7], 'x', 0.034, 'north', -7.82);
  });
  [-6.25, -7.15].forEach((bz) => {
    addWallCantileverSupport([-5.25, 2.86, bz], 'z', 0.034, 'west', -5.42);
  });
  [-6.95, -5.85, -4.85].forEach((bz) => {
    addWallCantileverSupport([1.9, 2.86, bz], 'z', 0.034, 'east', 2.02);
  });

  // -------------------------------------------------------------------------
  // 3. NORTH & EAST WALL-MOUNTED SUS304 HOT-AIR COLLECTOR SUPPORTS (r = 0.044)
  //    Y = +1.68 (X = -3.22..-1.52) and Y = +2.28 (X = -1.52..+1.90, East wall Z = -7.42..-4.46)
  // -------------------------------------------------------------------------
  [-2.6, -1.9].forEach((bx) => {
    addWallCantileverSupport([bx, 1.68, -7.42], 'x', 0.044, 'north', -7.82);
  });
  [-1.0, 0.2, 1.35].forEach((bx) => {
    addWallCantileverSupport([bx, 2.28, -7.42], 'x', 0.044, 'north', -7.82);
  });
  [-6.85, -5.85, -4.9].forEach((bz) => {
    addWallCantileverSupport([1.9, 2.28, bz], 'z', 0.044, 'east', 2.02);
  });

  // -------------------------------------------------------------------------
  // 4. OVERHEAD TRAPEZE HANGERS FOR FILTERED CLEAN WATER CORRIDOR (Y = +2.52, r = 0.032)
  //    Twin ceiling drop rods anchored to roof soffit (+3.50) + Unistrut bar + Inox U-bolt clamp!
  // -------------------------------------------------------------------------
  const ROOF_SOFFIT_Y = 3.5;
  const addTrapezeHanger = (
    pipePos: [number, number, number],
    pipeAxis: 'x' | 'z',
    pipeRadius: number
  ) => {
    const barH = 0.032;
    const barY = pipePos[1] - pipeRadius - 0.003 - barH * 0.5;
    const span = 0.28;
    const rodH = ROOF_SOFFIT_Y - barY;

    if (pipeAxis === 'z') {
      addBar(span + 0.06, barH, 0.036, pipePos[0], barY, pipePos[2]);
      [-span * 0.5, span * 0.5].forEach((dx) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, rodH, 8), strutMat);
        rod.position.set(pipePos[0] + dx, barY + rodH * 0.5, pipePos[2]);
        parent.add(rod);
        addBar(0.06, 0.01, 0.06, pipePos[0] + dx, ROOF_SOFFIT_Y - 0.005, pipePos[2], anchorMat);
      });
    } else {
      addBar(0.036, barH, span + 0.06, pipePos[0], barY, pipePos[2]);
      [-span * 0.5, span * 0.5].forEach((dz) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, rodH, 8), strutMat);
        rod.position.set(pipePos[0], barY + rodH * 0.5, pipePos[2] + dz);
        parent.add(rod);
        addBar(0.06, 0.01, 0.06, pipePos[0], ROOF_SOFFIT_Y - 0.005, pipePos[2] + dz, anchorMat);
      });
    }
    addPipeClamp(parent, pipePos, pipeAxis, pipeRadius, '-y', mats);
  };

  [-4.75, -5.45, -6.02].forEach((hz) => addTrapezeHanger([0.72, 2.52, hz], 'z', 0.032));
  addTrapezeHanger([1.22, 2.52, -4.58], 'x', 0.032);

  // -------------------------------------------------------------------------
  // 5. OVERHEAD CHLORINE BRANCH CEILING DROP-ROD HANGERS (X = +1.06, Y = +2.12, r = 0.014)
  //    True split-ring drop-rod hangers ending at clamp top boss (ZERO piercing through pipe!)
  // -------------------------------------------------------------------------
  [-4.95, -5.75].forEach((hz) => {
    addCeilingPipeHanger(parent, [1.06, 2.12, hz], 'z', 0.014, mats, ROOF_SOFFIT_Y);
  });

  // -------------------------------------------------------------------------
  // 6. 4-TIER WALL-BACKED STAINLESS CHEMICAL DOSING RACK (Pipes at Z = -4.46, r = 0.014)
  //    Vertical stanchions anchored cleanly along the SOUTH WALL side (Z = -4.406), clear of the
  //    chemical bund lip (-4.470..-4.520), floor grating (-4.61..-4.95), & center column (-1.7, -4.3).
  //    Horizontal Unistrut rails sit on the interior North face (Z = -4.432, clearing column face -4.420),
  //    and ALL 4 chemical pipes + EPDM-lined Inox 304 Omega clamps face INWARD into the Control House (-Z)
  //    for direct technician access during installation and maintenance!
  // -------------------------------------------------------------------------
  const CHEM_POST_Z = -4.406; // South-wall side stanchions (North face = -4.419, clear of pipes & bund!)
  const CHEM_RAIL_Z = -4.432; // Interior-mounted horizontal Unistrut rail (spans -4.443..-4.421, 3mm clear of pipe South face -4.446)
  const chemPostXs = [-3.5, -2.4, -1.2, -0.05, 0.92];
  const chemTiers = [
    { pipeY: 0.38, startX: -3.36, endX: 1.02 }, // Tier 1: ĐL-01 Molasses
    { pipeY: 0.47, startX: -2.72, endX: 1.02 }, // Tier 2: ĐL-04 PAC
    { pipeY: 0.56, startX: -2.08, endX: 1.02 }, // Tier 3: ĐL-03 Na2CO3
    { pipeY: 0.65, startX: -1.44, endX: 1.02 }, // Tier 4: ĐL-02 Chlorine
  ];

  // Continuous horizontal Unistrut C-channel rails mounted on the Control House interior face of the stanchions
  chemTiers.forEach((tier) => {
    addBar(4.52, 0.022, 0.022, -1.24, tier.pipeY, CHEM_RAIL_Z);
  });

  // 5 vertical floor-anchored stanchion posts on South-wall side + inward-facing EPDM Inox pipe clamps
  chemPostXs.forEach((sx) => {
    addBar(0.026, 0.72, 0.026, sx, 0.36, CHEM_POST_Z);
    addBar(0.08, 0.016, 0.08, sx, 0.008, CHEM_POST_Z, anchorMat);

    chemTiers.forEach((tier) => {
      // Clamp pipe onto interior (North) face of horizontal Unistrut rail (mountDir = 'z' → clamp & bolts face inward -Z!)
      if (sx > tier.startX + 0.05 && sx < tier.endX - 0.04) {
        addPipeClamp(parent, [sx, tier.pipeY, -4.46], 'x', 0.014, 'z', mats);
      }
    });
  });

  // -------------------------------------------------------------------------
  // 7. EAST-WALL PEDESTAL & WALL SUPPORTS FOR LOW-LEVEL ODOR SUCTION DUCT (X = +1.84, Y = +0.36)
  // -------------------------------------------------------------------------
  [-4.54, -4.92].forEach((oz) => {
    addWallCantileverSupport([1.84, 0.36, oz], 'z', 0.048, 'east', 2.02);
  });
}

export function buildPipingAndSim(
  mats: MaterialLibrary,
  diffuserPositions: THREE.Vector3[]
): PipingAndSimResult {
  const pipingGroup = new THREE.Group();
  pipingGroup.name = 'ProcessPipingNetwork';

  const simulationGroup = new THREE.Group();
  simulationGroup.name = 'HydraulicAndProcessSim';

  const pipeSimGroup = new THREE.Group();
  pipeSimGroup.name = 'PipeFlowTracers';

  const flowRoutes: FlowRoute[] = [];

  // Dedicated per-system piping sub-groups so engineers can toggle/isolate each network cleanly
  const indoorRacksGroup = new THREE.Group();
  indoorRacksGroup.name = 'IndoorPipeSupportRacks';
  pipingGroup.add(indoorRacksGroup);

  const pipeGroupsByCategory: Record<PipeCategoryId, THREE.Group> = {
    raw: new THREE.Group(),
    process: new THREE.Group(),
    clean: new THREE.Group(),
    air: new THREE.Group(),
    inox: new THREE.Group(),
    odor: new THREE.Group(),
    chemical: new THREE.Group(),
    electrical: new THREE.Group(),
  };
  (Object.keys(pipeGroupsByCategory) as PipeCategoryId[]).forEach((cat) => {
    pipeGroupsByCategory[cat].name = `PipeGroup_${cat}`;
    pipingGroup.add(pipeGroupsByCategory[cat]);
  });

  // Dedicated per-pipe sub-groups (25 individual pipes matching PIPE_ITEMS) nested inside their category group
  const pipeGroupsById: Record<string, THREE.Group> = {};
  const pipeVisibleById: PipeVisibilityMap = { ...DEFAULT_PIPE_VISIBILITY };

  const createPipeNode = (pipeId: string, category: PipeCategoryId): THREE.Group => {
    const g = new THREE.Group();
    g.name = `Pipe_${pipeId}`;
    pipeGroupsByCategory[category].add(g);
    pipeGroupsById[pipeId] = g;
    return g;
  };

  // Individual pipe sub-groups
  const pInlet = createPipeNode('PIPE_INLET', 'raw');
  const pSludge01A = createPipeNode('PIPE_SLUDGE_01A', 'raw');
  const pWp01b = createPipeNode('PIPE_WP01B', 'raw');
  const pWp01bBypass = createPipeNode('PIPE_WP01B_BYPASS', 'raw');
  const pRas = createPipeNode('PIPE_RAS', 'raw');
  const pWas = createPipeNode('PIPE_WAS', 'raw');
  const pT06Overflow = createPipeNode('PIPE_T06_OVERFLOW', 'raw');
  const pBackwash = createPipeNode('PIPE_BACKWASH', 'raw');

  const pWp02 = createPipeNode('PIPE_WP02', 'process');
  const pT03T04 = createPipeNode('PIPE_T03_T04', 'process');
  const pNitrate = createPipeNode('PIPE_NITRATE', 'process');
  const pT04T05 = createPipeNode('PIPE_T04_T05', 'process');
  const pT05T07A = createPipeNode('PIPE_T05_T07A', 'process');
  const pFilterSuction = createPipeNode('PIPE_FILTER_SUCTION', 'process');
  const pFilterDischarge = createPipeNode('PIPE_FILTER_DISCHARGE', 'process');

  const pPostFilter = createPipeNode('PIPE_POST_FILTER', 'clean');
  const pEffluent = createPipeNode('PIPE_EFFLUENT', 'clean');

  const gInox = createPipeNode('PIPE_AIR_HOT', 'inox');
  const gAir = createPipeNode('PIPE_AIR_DIST', 'air');
  const gOdor = createPipeNode('PIPE_ODOR', 'odor');

  const pChemMolasses = createPipeNode('PIPE_CHEM_MOLASSES', 'chemical');
  const pChemPac = createPipeNode('PIPE_CHEM_PAC', 'chemical');
  const pChemNa2co3 = createPipeNode('PIPE_CHEM_NA2CO3', 'chemical');
  const pChemChlorine = createPipeNode('PIPE_CHEM_CHLORINE', 'chemical');

  const gElectrical = createPipeNode('PIPE_ELECTRICAL', 'electrical');

  // Build visible exposed indoor pipe support racks, 4-tier chemical rack & segregated overhead trays
  buildIndoorPipeRacks(indoorRacksGroup, mats);

  // =========================================================================
  // 1. TANK-INTERNAL & GRAVITY PROCESS PIPING (ZERO CLASH · STRAIGHT WATER PRIORITY)
  //    Tier W1 (Pumped Water/Sludge Straight Runs): Y = -0.40 .. -0.44
  //    Tier W2 (Gravity Overflows & Weirs):         Y = -0.72 .. -0.96
  //    All bends fitted with long-radius wastewater elbows (co lơi 90°), sanitary tees & 45° Y-wyes
  // =========================================================================

  // 1a. Raw sewage inlet HDPE D300 & D168 entering T01-A
  const inletCurve = addPipeRun(
    pInlet,
    [
      [-6.8, -1.25, 1.65],
      [-5.65, -1.25, 1.65],
      [-5.15, -1.25, 1.65],
      [-5.15, -1.55, 1.65],
    ],
    0.095,
    mats.pipeRaw,
    mats
  );
  flowRoutes.push({ curve: inletCurve, colorHex: 0xd97706, speed: 0.42, count: 6, circuit: 'inlet', category: 'raw', pipeId: 'PIPE_INLET' });

  // 1b. Gravity transfer T01-A → T01-B (3x PVC D114 through center wall at WL 1.70)
  [-5.05, -4.6, -4.15].forEach((tx) => {
    addPipeRun(
      pInlet,
      [
        [tx, -2.55, 0.35],
        [tx, -2.05, 0.35],
        [tx, -2.05, -0.35],
        [tx, -2.55, -0.35],
      ],
      0.045,
      mats.pipeRaw,
      mats
    );
  });

  // 1c. WP-01A sludge discharge T01-A → T06 (PVC D60 — 100% straight Tier W1 at Y=-0.44, Z=+0.52)
  const sludge01ACurve = addPipeRun(
    pSludge01A,
    [
      [-4.6, TANK_FLOOR_Y + 0.25, 1.1],
      [-4.6, -0.44, 1.1],
      [-4.6, -0.44, 0.52],
      [-2.45, -0.44, 0.52],
      [-2.45, -0.85, 0.52],
    ],
    0.032,
    mats.pipeRaw,
    mats
  );
  // Check valve + Isolation gate valve on straight vertical riser directly beside T01-A manhole (-4.95, 1.45)
  addCheckValve(pSludge01A, [-4.6, -0.96, 1.1], 'y', 0.032, mats);
  addManualValve(pSludge01A, [-4.6, -0.72, 1.1], 'y', '-x', 0.032, mats);
  addCeilingPipeHanger(pSludge01A, [-4.1, -0.44, 0.52], 'x', 0.032, mats);
  addCeilingPipeHanger(pSludge01A, [-3.05, -0.44, 0.52], 'x', 0.032, mats);
  flowRoutes.push({ curve: sludge01ACurve, colorHex: 0x92400e, speed: 0.25, count: 5, circuit: 'wp05_was', category: 'raw', pipeId: 'PIPE_SLUDGE_01A' });

  // 1d. WP01B-A/B raw transfer T01-B → FLOWTECH R250 (recessed in trench at Y=-0.36, Z=-2.48) → T02 (PVC D60)
  const wp01bCurve = addPipeRun(
    pWp01b,
    [
      [-4.6, TANK_FLOOR_Y + 0.25, -1.25],
      [-4.6, -0.36, -1.25],
      [-4.6, -0.36, -2.48],
      [-0.85, -0.36, -2.48], // Straight recessed laminar run through FLOWTECH R250 safely below +0.000 driveway
      [-0.85, -0.36, -1.65], // Straight orthogonal penetration through T02 North wall sleeve
      [-0.85, -0.68, -1.65], // Swept 90° downward discharge into T02
    ],
    0.034,
    mats.pipeRaw,
    mats
  );
  // Check valve on straight vertical riser below Wye-Tee (-0.68) + Twin trench isolation valves flanking FLOWTECH R250
  addCheckValve(pWp01b, [-4.6, -1.04, -1.25], 'y', 0.034, mats);
  addManualValve(pWp01b, [-3.95, -0.36, -2.48], 'x', 'y', 0.034, mats);
  addManualValve(pWp01b, [-1.5, -0.36, -2.48], 'x', 'y', 0.034, mats);
  addCeilingPipeHanger(pWp01b, [-4.6, -0.36, -1.75], 'z', 0.034, mats);
  addCeilingPipeHanger(pWp01b, [-0.85, -0.36, -1.92], 'z', 0.034, mats);
  flowRoutes.push({ curve: wp01bCurve, colorHex: 0xd97706, speed: 0.38, count: 8, circuit: 'wp01b', category: 'raw', pipeId: 'PIPE_WP01B' });

  // DN34 hydraulic bypass mixing branch off WP01B riser via 45° sanitary Wye-Tee (Tê Y 45°)
  const wp01bBypassCurve = addPipeRun(
    pWp01bBypass,
    [
      [-4.566, -0.68, -1.25],
      [-4.1, -0.68, -1.25],
      [-4.1, TANK_FLOOR_Y + 0.22, -1.25],
    ],
    0.02,
    mats.pipeRaw,
    mats
  );
  addWastewaterWye45(pWp01bBypass, [-4.6, -0.68, -1.25], [0, 1, 0], [1, 0, 0], 0.034, 0.02, mats.pipeRaw);
  // Bypass throttle valve centered on straight horizontal run directly reachable through T01-B manhole (-4.10, -1.45)
  addManualValve(pWp01bBypass, [-4.35, -0.68, -1.25], 'x', 'y', 0.02, mats);
  flowRoutes.push({
    curve: wp01bBypassCurve,
    colorHex: 0xf59e0b,
    speed: 0.48,
    count: 5,
    circuit: 'wp01b_bypass',
    category: 'raw',
    pipeId: 'PIPE_WP01B_BYPASS',
  });

  // 1e. WP02-A/B equalization transfer T02 → T03 (PVC D60 — straight Tier W1 at Y=-0.44, Z=-1.55)
  const wp02Curve = addPipeRun(
    pWp02,
    [
      [2.72, TANK_FLOOR_Y + 0.25, -1.55],
      [2.72, -0.44, -1.55],
      [3.95, -0.44, -1.55],
      [3.95, -0.82, -1.55],
    ],
    0.034,
    mats.pipeProcess,
    mats
  );
  // Check valve + Isolation gate valve on straight vertical riser directly inside T02 pumps manhole (2.75, -1.45)
  addCheckValve(pWp02, [2.72, -1.04, -1.55], 'y', 0.034, mats);
  addManualValve(pWp02, [2.72, -0.78, -1.55], 'y', 'z', 0.034, mats);
  addCeilingPipeHanger(pWp02, [3.08, -0.44, -1.55], 'x', 0.034, mats);
  addCeilingPipeHanger(pWp02, [3.72, -0.44, -1.55], 'x', 0.034, mats);
  flowRoutes.push({ curve: wp02Curve, colorHex: 0x3b82f6, speed: 0.42, count: 7, circuit: 'wp02', category: 'process', pipeId: 'PIPE_WP02' });

  // T02 → T03 emergency overflow PVC D114 with 8mm slotted screen on T02 side
  addPipeRun(
    pWp02,
    [
      [3.12, -0.72, -0.7],
      [3.68, -0.72, -0.7],
    ],
    0.056,
    mats.pipeProcess,
    mats
  );
  addSlottedScreenCap(pWp02, [3.12, -0.72, -0.7], mats);

  // 1f. T03 → T04 GRAVITY OVERFLOW (Updated 12.11 — NO WP03! Straight PVC D114/D140 with 8mm screen on T04 side)
  const t03to04Curve = addPipeRun(
    pT03T04,
    [
      [3.85, -0.82, 0.85],
      [3.4, -0.82, 0.85],
      [3.08, -0.82, 0.85],
    ],
    0.065,
    mats.pipeProcess,
    mats
  );
  addSlottedScreenCap(pT03T04, [3.08, -0.82, 0.85], mats);
  flowRoutes.push({ curve: t03to04Curve, colorHex: 0x38bdf8, speed: 0.5, count: 5, circuit: 't03_t04', category: 'process', pipeId: 'PIPE_T03_T04' });

  // 1g. WP04-A/B Internal Nitrate Recycle T04 → T03 (PVC D60 — 100% straight Tier W1 at Y=-0.44, Z=+0.65)
  //     Extended to X=+4.85 & discharged submerged at Y=-1.55 into MX03 mixing core (prevents short-circuiting to T03→T04!)
  const nitrateRecycleCurve = addPipeRun(
    pNitrate,
    [
      [1.45, TANK_FLOOR_Y + 0.28, 0.65],
      [1.45, -0.44, 0.65],
      [4.85, -0.44, 0.65],
      [4.85, -1.55, 0.65],
    ],
    0.034,
    mats.pipeProcess,
    mats
  );
  // Check valve + Nitrate recycle regulating valve elevated strictly above T04 aeration wave splash (-0.70m) facing T04 manhole
  addCheckValve(pNitrate, [1.45, -1.04, 0.65], 'y', 0.034, mats);
  addManualValve(pNitrate, [1.45, -0.58, 0.65], 'y', 'z', 0.034, mats);
  addCeilingPipeHanger(pNitrate, [1.92, -0.44, 0.65], 'x', 0.034, mats);
  addCeilingPipeHanger(pNitrate, [2.95, -0.44, 0.65], 'x', 0.034, mats);
  addCeilingPipeHanger(pNitrate, [3.82, -0.44, 0.65], 'x', 0.034, mats);
  addCeilingPipeHanger(pNitrate, [4.55, -0.44, 0.65], 'x', 0.034, mats);
  flowRoutes.push({ curve: nitrateRecycleCurve, colorHex: 0x60a5fa, speed: 0.45, count: 8, circuit: 'wp04_nitrate', category: 'process', pipeId: 'PIPE_NITRATE' });

  // 1h. T04 → T05 GRAVITY OVERFLOW (Straight PVC D114 into T05 central stilling well + 8mm screen + PAC mixing tee)
  const t04to05Curve = addPipeRun(
    pT04T05,
    [
      [1.24, -0.87, 1.1],
      [0.8, -0.87, 1.1],
      [-0.3, -0.87, 1.1],
      [-0.3, -1.12, 1.1],
    ],
    0.056,
    mats.pipeProcess,
    mats
  );
  addSlottedScreenCap(pT04T05, [1.24, -0.87, 1.1], mats);
  // Sanitary reducing tee receiving PAC 30% chemical injection line (ĐL-04) cleanly at X=+1.16
  addPipeTee(pT04T05, [1.16, -0.87, 1.1], 'x', 'y', 0.056, 0.018, mats.pipeProcess);
  // Ceiling drop-rod pipe hanger supporting D114 transfer span inside T05 (clear of stilling well & odor branch)
  addCeilingPipeHanger(pT04T05, [0.18, -0.87, 1.1], 'x', 0.056, mats);
  flowRoutes.push({ curve: t04to05Curve, colorHex: 0x38bdf8, speed: 0.46, count: 6, circuit: 't04_t05', category: 'process', pipeId: 'PIPE_T04_T05' });

  // 1i. WP05-A/B Sludge Return RAS (T05 → T03) & Excess Sludge Waste WAS (T05 → T06)
  //     100% straight Tier W1 horizontal header at Y=-0.40, Z=+0.24 (62mm below Tier C chem, 180-240mm above Tier G air/odor!)
  //     Extended to X=+4.65 & discharged submerged at Y=-1.55 into T03 Anoxic mixing core (anti-short-circuiting!)
  const rasCurve = addPipeRun(
    pRas,
    [
      [-0.3, TANK_FLOOR_Y + 0.25, 1.1],
      [-0.3, -2.96, 1.1],    // Rises from WP05-A/B manifold above T05 hopper peak (-3.10) & well below D500 stilling well (-1.98)
      [-0.3, -2.96, 0.56],   // Steps cleanly North outside the D500 stilling well (290mm clear of well & 540mm clear of T04→T05 inlet!)
      [-0.3, -0.4, 0.56],    // Rises unobstructed to Tier W1 header (200mm West of T05 electrical drop at X=-0.10)
      [-0.3, -0.4, 0.24],
      [4.65, -0.4, 0.24],
      [4.65, -1.55, 0.24],
    ],
    0.032,
    mats.pipeRaw,
    mats
  );
  // Check valve on straight vertical WP05 riser + RAS branch control valve inside T05 facing D840 manhole
  addCheckValve(pRas, [-0.3, -0.82, 0.56], 'y', 0.032, mats);
  addManualValve(pRas, [0.12, -0.4, 0.24], 'x', 'z', 0.032, mats);
  addCeilingPipeHanger(pRas, [0.45, -0.4, 0.24], 'x', 0.032, mats);
  addCeilingPipeHanger(pRas, [1.58, -0.4, 0.24], 'x', 0.032, mats);
  addCeilingPipeHanger(pRas, [2.85, -0.4, 0.24], 'x', 0.032, mats);
  addCeilingPipeHanger(pRas, [3.95, -0.4, 0.24], 'x', 0.032, mats);
  flowRoutes.push({ curve: rasCurve, colorHex: 0xb45309, speed: 0.34, count: 9, circuit: 'wp05_ras', category: 'raw', pipeId: 'PIPE_RAS' });

  const wasCurve = addPipeRun(
    pWas,
    [
      [-0.332, -0.4, 0.24],
      [-2.15, -0.4, 0.24],
      [-2.15, -0.85, 0.24],
    ],
    0.03,
    mats.pipeRaw,
    mats
  );
  // Sanitary distribution T-junction (Tê phân dòng RAS/WAS) at WP05 header split (-0.30, -0.40, +0.24)
  addPipeTee(pWas, [-0.3, -0.4, 0.24], 'x', 'z', 0.032, 0.032, mats.pipeRaw);
  // WAS branch isolation/control valve cleanly inside T05 (580mm clear of T05/T06 concrete wall, facing D840 manhole)
  addManualValve(pWas, [-0.72, -0.4, 0.24], 'x', 'z', 0.03, mats);
  addCeilingPipeHanger(pWas, [-1.02, -0.4, 0.24], 'x', 0.03, mats);
  addCeilingPipeHanger(pWas, [-1.85, -0.4, 0.24], 'x', 0.03, mats);
  flowRoutes.push({ curve: wasCurve, colorHex: 0x92400e, speed: 0.28, count: 5, circuit: 'wp05_was', category: 'raw', pipeId: 'PIPE_WAS' });

  // T06 Supernatant overflow return → T01-B (Straight PVC D114 at Tier W2 Y=-0.85)
  addPipeRun(
    pT06Overflow,
    [
      [-3.32, -0.85, 0.5],
      [-3.95, -0.85, 0.5],
      [-3.95, -0.85, -0.5],
      [-3.95, -1.95, -0.5],
    ],
    0.048,
    mats.pipeRaw,
    mats
  );
  addCeilingPipeHanger(pT06Overflow, [-3.95, -0.85, 0.28], 'z', 0.048, mats);
  addCeilingPipeHanger(pT06Overflow, [-3.95, -0.85, -0.28], 'z', 0.048, mats);

  // 1j. T05 Sawtooth Weir → T07A Buffer Tank (Straight PVC D114 at Tier W2 Y=-0.96)
  const t05to07ACurve = addPipeRun(
    pT05T07A,
    [
      [-1.18, -0.96, 0.28],
      [-1.18, -0.96, -0.22],
      [-2.85, -0.96, -0.22],
      [-2.85, -0.96, -0.55],
      [-2.85, -1.15, -0.55],
    ],
    0.052,
    mats.pipeProcess,
    mats
  );
  addCeilingPipeHanger(pT05T07A, [-1.85, -0.96, -0.22], 'x', 0.052, mats);
  flowRoutes.push({ curve: t05to07ACurve, colorHex: 0x38bdf8, speed: 0.4, count: 6, circuit: 't05_t07a', category: 'process', pipeId: 'PIPE_T05_T07A' });

  // =========================================================================
  // 2. FILTER PUMP SUCTION (LOW ANTI-AIRLOCK), DISCHARGE, CLEAN WATER & BACKWASH
  //    Zero inverted U-loops · Zero suction/discharge clashes · Full valve & check-valve train
  // =========================================================================

  // 2a. ANTI-AIRLOCK LOW SUCTION: T07A → clears under WP01B (-0.50) → Main Trench North Wet Lane (Z=-2.89, Y=-0.26)
  //     → Bridge Trench (X=+1.60) → Flush-Grated Indoor Floor Channel (Z=-4.72, Y=-0.14)
  //     → Straight axial suction into FP07A-A (-0.65) & FP07A-B (+0.25) at Y=+0.20, Z=-5.175
  const toFilterSuctionCurve = addPipeRun(
    pFilterSuction,
    [
      [-3.05, TANK_FLOOR_Y + 0.35, -1.2],
      [-3.05, -0.5, -1.2],
      [-3.05, -0.5, -2.62],   // Passes 74mm cleanly UNDER WP01B/FLOWTECH line (-0.36)!
      [-3.05, -0.26, -2.89],  // Main trench Tier-2 North suction lane (never crosses Clean Water!)
      [1.6, -0.26, -2.89],    // East to South-East Wet Bridge Trench
      [1.6, -0.26, -4.08],    // Crosses 45mm ABOVE Breather (-0.365) & 150mm ABOVE Odor (-0.49)
      [1.6, -0.34, -4.14],    // Steps cleanly 58mm BELOW Control House floor slab soffit (-0.250)
      [1.6, -0.34, -4.72],    // Passes beneath floor slab directly to recessed floor channel centerline
      [1.6, -0.14, -4.72],    // Rises inside flush-grated recessed indoor floor suction channel
      [-0.65, -0.14, -4.72],  // Runs West cleanly under walkway floor grate
      [-0.65, 0.2, -4.72],    // Short riser up to FP07A-A pump centerline
      [-0.65, 0.2, -5.175],   // Mates straight into FP07A-A axial suction flange
    ],
    0.032,
    mats.pipeProcess,
    mats
  );
  flowRoutes.push({ curve: toFilterSuctionCurve, colorHex: 0x3b82f6, speed: 0.34, count: 12, circuit: 'fp07_suction', category: 'process', pipeId: 'PIPE_FILTER_SUCTION' });
  addSlottedScreenCap(pFilterSuction, [-3.05, TANK_FLOOR_Y + 0.48, -1.2], mats);
  addCeilingPipeHanger(pFilterSuction, [-3.05, -0.5, -1.68], 'z', 0.032, mats);
  // Suction isolation valve & rubber flex joint on FP07A-A axial suction
  addManualValve(pFilterSuction, [-0.65, 0.2, -4.9], 'z', 'y', 0.032, mats);
  addFlexJoint(pFilterSuction, [-0.65, 0.2, -5.08], 'z', 0.032, mats);

  // Branch from recessed floor suction channel straight into standby pump FP07A-B axial suction
  addPipeRun(
    pFilterSuction,
    [
      [0.25, -0.14, -4.72],
      [0.25, 0.2, -4.72],
      [0.25, 0.2, -5.175],
    ],
    0.032,
    mats.pipeProcess,
    mats
  );
  addManualValve(pFilterSuction, [0.25, 0.2, -4.9], 'z', 'y', 0.032, mats);
  addFlexJoint(pFilterSuction, [0.25, 0.2, -5.08], 'z', 0.032, mats);

  // 2b. PUMP DISCHARGE MANIFOLD: Top radial exits of FP07A-A/B (Y=+0.34, Z=-5.24)
  //     → Check valve + Isolation valve → Common Header (Y=+1.06, Z=-5.90) → Top Inlets of FT07-A/B (Y=+1.88, Z=-6.48)
  const pumpToFilterCurve = addPipeRun(
    pFilterDischarge,
    [
      [-0.65, 0.34, -5.24],
      [-0.65, 1.06, -5.24],  // Vertical discharge riser directly out of FP07A-A top volute
      [-0.65, 1.06, -5.9],   // Rearward to distribution manifold behind pumps
      [-0.65, 1.88, -5.9],   // Riser up to FT07-A top inlet height
      [-0.65, 1.88, -6.48],  // Mates flush into FT07-A top inlet flange
    ],
    0.032,
    mats.pipeProcess,
    mats
  );
  flowRoutes.push({ curve: pumpToFilterCurve, colorHex: 0x3b82f6, speed: 0.45, count: 6, circuit: 'fp07_suction', category: 'process', pipeId: 'PIPE_FILTER_DISCHARGE' });
  addCheckValve(pFilterDischarge, [-0.65, 0.56, -5.24], 'y', 0.032, mats);
  addManualValve(pFilterDischarge, [-0.65, 0.82, -5.24], 'y', 'z', 0.032, mats);
  addManualValve(pFilterDischarge, [-0.65, 1.44, -5.9], 'y', 'z', 0.032, mats);

  // Standby pump FP07A-B discharge riser + common cross-tie manifold + FT07-B top inlet riser
  addPipeRun(
    pFilterDischarge,
    [
      [0.25, 0.34, -5.24],
      [0.25, 1.06, -5.24],
      [0.25, 1.06, -5.9],
      [-0.65, 1.06, -5.9],
    ],
    0.032,
    mats.pipeProcess,
    mats
  );
  addCheckValve(pFilterDischarge, [0.25, 0.56, -5.24], 'y', 0.032, mats);
  addManualValve(pFilterDischarge, [0.25, 0.82, -5.24], 'y', 'z', 0.032, mats);

  addPipeRun(
    pFilterDischarge,
    [
      [0.25, 1.06, -5.9],
      [0.25, 1.88, -5.9],
      [0.25, 1.88, -6.48],   // Mates flush into FT07-B top inlet flange
    ],
    0.032,
    mats.pipeProcess,
    mats
  );
  addManualValve(pFilterDischarge, [0.25, 1.44, -5.9], 'y', 'z', 0.032, mats);

  // 2c. FILTERED CLEAN WATER: FT07-A/B Bottom Outlets (Y=+0.36, Z=-6.48) → Front Collector (Z=-6.22)
  //     → Inline Flowmeter FM07B (X=+0.72, Y=+1.12) → Overhead Trapeze (Y=+2.52)
  //     → South-East Wet Portal (X=+1.71) → Main Trench (Z=-2.91, Y=-0.32) → T07B
  const postFilterCurve = addPipeRun(
    pPostFilter,
    [
      [-0.65, 0.36, -6.48],
      [-0.65, 0.36, -6.22],
      [0.72, 0.36, -6.22],   // Collects both FT07-A & FT07-B front bottom outlets cleanly below discharge manifold
      [0.72, 2.52, -6.22],   // Rises in clean aisle between FT07-B & BH (carries eye-level FM07B!)
      [0.72, 2.52, -4.58],   // Overhead trapeze run South (400mm above Chlorine branch, 240mm above Air!)
      [1.71, 2.52, -4.58],   // Runs East to Wet Portal
      [1.71, 2.52, -4.28],
      [1.71, -0.26, -4.28],  // Drops cleanly inside South-East Wet Portal lane 7 (Tier 2)
      [1.71, -0.26, -2.79],  // Clears Breather (-0.365) & Odor (-0.49); stays East of Suction (X=1.60)
      [-1.72, -0.26, -2.79], // Runs West parallel South of Suction (Z=-2.89); offset 200mm East of Effluent (-1.92)!
      [-1.72, -0.22, -2.72], // Steps cleanly UNDER South-wall Electrical Trunk (-0.085) & OVER WP01B (-0.36)!
      [-1.72, -0.22, -2.38],
      [-1.72, -0.4, -2.32],  // Drops cleanly into dedicated T07B inlet wall sleeve (200mm East of Effluent!)
      [-1.72, -0.4, -1.05],  // Straight horizontal Tier W1 run inside T07B clearing WP07B pumps at Z=-1.35
      [-1.72, -0.9, -1.05],  // Swept 90° downward discharge into T07B Disinfection Tank
    ],
    0.032,
    mats.pipeClean,
    mats
  );
  addCeilingPipeHanger(pPostFilter, [-1.72, -0.4, -1.65], 'z', 0.032, mats);
  flowRoutes.push({ curve: postFilterCurve, colorHex: 0x22d3ee, speed: 0.34, count: 12, circuit: 'fp07_filter', category: 'clean', pipeId: 'PIPE_POST_FILTER' });
  // Operator valves, tees & eye-level inline flowmeter FM07B on clean water header
  addPipeTee(pPostFilter, [0.25, 0.36, -6.22], 'x', '-z', 0.032, 0.03, mats.pipeClean);
  addManualValve(pPostFilter, [-0.65, 0.36, -6.37], 'z', 'y', 0.03, mats);
  addInlineFlowMeter(pPostFilter, [0.72, 1.12, -6.22], mats);
  addManualValve(pPostFilter, [0.72, 1.5, -6.22], 'y', 'z', 0.032, mats);

  // Short stub tying FT07-B bottom outlet cleanly into exposed front collector
  addPipeRun(
    pPostFilter,
    [
      [0.25, 0.36, -6.48],
      [0.25, 0.36, -6.22],
    ],
    0.03,
    mats.pipeClean,
    mats
  );
  addManualValve(pPostFilter, [0.25, 0.36, -6.37], 'z', 'y', 0.03, mats);

  // 2d. FILTER BACKWASH DRAIN LINE (FT07-A/B Rear Ports Y=+1.72, Z=-7.12 → Exposed North & East Walls
  //     → Vertical Drop tight against South-East Wall/Column at Bridge Trench Boundary Z=-4.22 → Tier-5 → T01-B)
  //     Exposed indoor installation (đi nổi sát tường) for full visual inspection, zero buried-floor maintenance risk,
  //     dropping underground ONLY right at the technical trench entry curb (vị trí giáp tường mương kỹ thuật).
  const backwashCurve = addPipeRun(
    pBackwash,
    [
      [-0.65, 1.72, -7.12],  // FT07-A rear backwash port
      [-0.65, 1.72, -7.68],  // Straight back to North wall pipe rack (114mm clear of North wall inner face Z=-7.82)
      [1.89, 1.72, -7.68],   // Exposed East run hugging North wall (560mm below Air collector Y=+2.28)
      [1.89, 1.72, -4.22],   // Exposed South run hugging East wall (104mm off East wall, 114mm clear of BH flanges)
      [1.89, -0.38, -4.22],  // Vertical drop tight beside SE corner column through curb into Bridge Trench (above Odor -0.49)
      [1.71, -0.38, -4.22],  // 180mm West offset inside trench clearing Odor (-0.49, X=1.84) & Clean Water (-0.26, X=1.71)
      [1.71, -0.59, -4.22],  // Drops cleanly to Tier-5 deep backwash lane (56mm West of Odor, 52mm East of Suction)
      [1.71, -0.59, -2.88],  // Parallel Bridge Trench deep Tier-5 backwash lane (34mm clear above trench slab)
      [-4.25, -0.59, -2.88], // Runs West cleanly beneath all upper Main Trench tiers to T01-B
      [-4.25, -0.59, -2.35],
      [-4.25, -0.95, -1.65], // Discharges backwash water into T01-B
    ],
    0.026,
    mats.pipeRaw,
    mats
  );
  flowRoutes.push({ curve: backwashCurve, colorHex: 0xb45309, speed: 0.28, count: 12, circuit: 'fp07_backwash', category: 'raw', pipeId: 'PIPE_BACKWASH' });

  // FT07-B rear backwash tie-in stub straight back into exposed North-wall collector
  addPipeRun(
    pBackwash,
    [
      [0.25, 1.72, -7.12],
      [0.25, 1.72, -7.68],
    ],
    0.026,
    mats.pipeRaw,
    mats
  );

  // Per-column backwash isolation valves + operator-height main shutoff valve on SE vertical drop
  addManualValve(pBackwash, [-0.65, 1.72, -7.4], 'z', 'y', 0.026, mats);
  addManualValve(pBackwash, [0.25, 1.72, -7.4], 'z', 'y', 0.026, mats);
  addManualValve(pBackwash, [1.89, 1.25, -4.22], 'y', 'z', 0.028, mats);

  // Standard wall-mounted Inox 304 EPDM-lined pipe clamp brackets anchoring backwash pipe to North & East walls
  const addBackwashWallClamp = (
    pipePos: [number, number, number],
    pipeAxis: 'x' | 'y' | 'z',
    wallSide: 'north' | 'east',
    wallFaceCoord: number
  ) => {
    const r = 0.026;
    if (wallSide === 'north') {
      const standoff = Math.max(0.01, Math.abs(pipePos[2] - wallFaceCoord) - r * 1.18 - 0.012);
      addPipeClamp(pBackwash, pipePos, pipeAxis, r, '-z', mats, standoff);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.012), mats.castIronPump);
      plate.position.set(pipePos[0], pipePos[1], wallFaceCoord + 0.006);
      pBackwash.add(plate);
    } else {
      const standoff = Math.max(0.01, Math.abs(wallFaceCoord - pipePos[0]) - r * 1.18 - 0.012);
      addPipeClamp(pBackwash, pipePos, pipeAxis, r, 'x', mats, standoff);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.085, 0.085), mats.castIronPump);
      plate.position.set(wallFaceCoord - 0.006, pipePos[1], pipePos[2]);
      pBackwash.add(plate);
    }
  };

  // North wall brackets (inner face Z = -7.82)
  [-0.2, 0.78, 1.52].forEach((bx) => addBackwashWallClamp([bx, 1.72, -7.68], 'x', 'north', -7.82));
  // East wall brackets (inner face X = +2.02)
  [-7.15, -5.95, -4.85].forEach((bz) => addBackwashWallClamp([1.89, 1.72, bz], 'z', 'east', 2.02));
  // Vertical drop anchor clamp to SE corner column (West face X = +1.98) + waterproof curb sleeve collar
  addBackwashWallClamp([1.89, 0.62, -4.22], 'y', 'east', 1.98);
  const backwashCurbSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.032, 14), mats.inox304);
  backwashCurbSleeve.position.set(1.89, 0.136, -4.22);
  pBackwash.add(backwashCurbSleeve);

  // 2e. WP07B-A/B Clean Effluent Discharge (QCVN 14 Col A) out East along Main Trench (T02 → T03 direction) to HG-02
  const effluentCurve = addPipeRun(
    pEffluent,
    [
      [-1.92, TANK_FLOOR_Y + 0.25, -1.35],
      [-1.92, -0.42, -1.35],
      [-1.92, -0.42, -2.02], // Straight Tier W1 exit inside T07B (200mm West of POST_FILTER -1.72!)
      [-1.92, -0.5, -2.14],  // Gentle 45° drop clearing WP01B/FLOWTECH line (-0.36) entering trench
      [-1.92, -0.5, -2.46],
      [-0.65, -0.5, -2.46],  // Clears WP01B drop into T02 (X=-0.85)
      [-0.5, -0.3, -2.46],   // Rises to dedicated effluent lane above odor/backwash branches
      [5.95, -0.3, -2.46],   // Runs East along North edge of T02 & T03
      [6.85, -0.3, -2.46],   // Exits East side into underground outlet HG-02
    ],
    0.036,
    mats.pipeClean,
    mats
  );
  // Check valve on straight WP07B riser inside T07B manhole + 2 straight-run Trench isolation valves (handwheel up)
  addCheckValve(pEffluent, [-1.92, -0.96, -1.35], 'y', 0.036, mats);
  addManualValve(pEffluent, [0.35, -0.3, -2.46], 'x', 'y', 0.036, mats);
  addManualValve(pEffluent, [5.1, -0.3, -2.46], 'x', 'y', 0.036, mats);
  addCeilingPipeHanger(pEffluent, [-1.92, -0.42, -1.7], 'z', 0.036, mats);
  flowRoutes.push({ curve: effluentCurve, colorHex: 0x06b6d4, speed: 0.4, count: 14, circuit: 'fp07_filter', category: 'clean', pipeId: 'PIPE_EFFLUENT' });

  // =========================================================================
  // 3. COMPRESSED AIR SUPPLY (AB04-A/B Rear SUS304 Hot-Side Risers → Check + Isolation Valves
  //    → Larger SUS304 D80/D90 Collector → East Wall (X=+1.90, Y=+2.28, >106mm clear of BH)
  //    → Bolted SUS304→HDPE Transition Flange at Wet Portal → Main Trench Z=-2.74 → T02, T04, T06)
  // =========================================================================

  // AB04-A SUS304 hot-side vertical discharge riser (world X=-3.22, Z=-6.98) → D80/D90 Collector
  addPipeRun(
    gInox,
    [
      [-3.22, 0.98, -6.98],
      [-3.22, 1.68, -6.98],
      [-3.22, 1.68, -7.42],
    ],
    0.038,
    mats.pipeInoxHotAir,
    mats
  );
  addCheckValve(gInox, [-3.22, 1.12, -6.98], 'y', 0.038, mats);
  addManualValve(gInox, [-3.22, 1.38, -6.98], 'y', 'z', 0.038, mats);

  // AB04-B SUS304 hot-side vertical discharge riser (world X=-1.92, Z=-6.98) → D80/D90 Collector
  addPipeRun(
    gInox,
    [
      [-1.92, 0.98, -6.98],
      [-1.92, 1.68, -6.98],
      [-1.92, 1.68, -7.42],
    ],
    0.038,
    mats.pipeInoxHotAir,
    mats
  );
  addCheckValve(gInox, [-1.92, 1.12, -6.98], 'y', 0.038, mats);
  addManualValve(gInox, [-1.92, 1.38, -6.98], 'y', 'z', 0.038, mats);

  // Larger SUS304 D80/D90 Collector Header (R=0.044) handling high discharge temp (~75–90°C) cleanly to Portal
  const airHotCollectorCurve = addPipeRun(
    gInox,
    [
      [-3.22, 1.68, -7.42],
      [-1.52, 1.68, -7.42],  // Joins AB04-A & AB04-B into oversized low-velocity collector
      [-1.52, 2.28, -7.42],  // Rises safely above FT07 top (Y=2.01) & backwash line (Y=1.72)
      [1.9, 2.28, -7.42],    // Runs East along North wall brackets (580mm below electrical tray!)
      [1.9, 2.28, -4.46],    // Runs South along East wall brackets (106mm clear of BH flanges!)
      [1.48, 2.28, -4.46],   // Turns West to Wet Portal lane 5 (164mm below Clean Water Y=2.52)
      [1.48, 2.28, -4.28],
      [1.48, 1.15, -4.28],   // Drops in SUS304 to bolted thermal transition flange at Y=+1.15
    ],
    0.044,
    mats.pipeInoxHotAir,
    mats
  );
  flowRoutes.push({ curve: airHotCollectorCurve, colorHex: 0xfacc15, speed: 0.56, count: 10, circuit: 'air', category: 'inox', pipeId: 'PIPE_AIR_HOT' });
  addManualValve(gInox, [1.48, 1.44, -4.28], 'y', 'z', 0.042, mats);
  addFlangeCoupling(gInox, [1.48, 1.15, -4.28], 'y', 0.044, mats);

  // HDPE D60/D75 Buried Air Distribution Header from transition flange → Bridge Trench → Main Trench (Z=-2.69, Y=-0.375)
  const airHeaderCurve = addPipeRun(
    gAir,
    [
      [1.48, 1.15, -4.28],
      [1.48, -0.25, -4.28],  // Drops inside Wet Portal lane 5; passes 51mm ABOVE Breather (-0.365)
      [1.48, -0.25, -2.98],  // Clears Breather (Z=-3.08) before stepping down to Tier 3
      [1.48, -0.375, -2.98], // Steps down above Odor (-0.49) to pass 47mm UNDER Suction & Clean Water (-0.26)
      [1.48, -0.375, -2.69], // Main Trench Tier-3 compressed air distribution lane
      [0.86, -0.375, -2.69],
    ],
    0.036,
    mats.pipeAir,
    mats
  );
  flowRoutes.push({ curve: airHeaderCurve, colorHex: 0xf472b6, speed: 0.52, count: 6, circuit: 'air', category: 'air', pipeId: 'PIPE_AIR_DIST' });

  // Branch down to T02 diffusers:
  // Balancing valve moved out of flooded T02 into grated Technical Trench ([0.71, -0.52, -2.56], handwheel UP!),
  // enters exact existing North wall sleeve (+0.55, -0.56, -2.20), then lifts via 45° elbow to Y=-0.34 above surge!
  addPipeTee(gAir, [0.86, -0.375, -2.69], 'x', 'z', 0.036, 0.032, mats.pipeAir);
  const airT02 = addPipeRun(
    gAir,
    [
      [0.86, -0.375, -2.69],
      [0.86, -0.52, -2.56],  // 45° step-down inside trench (180mm clear UNDER Effluent -0.30, 40mm above sand)
      [0.55, -0.52, -2.56],  // Straight run hosting T02 balancing valve cleanly accessible under trench grate
      [0.55, -0.56, -2.38],  // Aligns straight into exact existing cast-in-place North wall sleeve (+0.55, -0.56, -2.20)
      [0.55, -0.56, -1.96],
      [0.55, -0.34, -1.72],  // 45° upward step inside T02 keeping horizontal joint & ceiling hanger dry above -0.42m surge
      [0.55, -0.34, -1.55],
      [0.55, TANK_FLOOR_Y + 0.1, -1.55],
      [0.55, TANK_FLOOR_Y + 0.1, -0.65],
    ],
    0.032,
    mats.pipeAir,
    mats
  );
  // T02 air flow balancing valve aligned in grated Technical Trench alongside airT04 & airT06 (handwheel UP!)
  addManualValve(gAir, [0.71, -0.52, -2.56], 'x', 'y', 0.032, mats);
  addCeilingPipeHanger(gAir, [0.55, -0.34, -1.62], 'z', 0.032, mats);
  flowRoutes.push({ curve: airT02, colorHex: 0xf472b6, speed: 0.58, count: 6, circuit: 'air', category: 'air', pipeId: 'PIPE_AIR_DIST' });

  // Branch across T02 → T04 MBBR diffusers:
  // Enters exact existing North & Center sleeves at Y=-0.48, lifts to Y=-0.34 across T02 above surge waves,
  // and inside T04 executes twin-45° downward detour (Y=-0.48 → -0.64 → -0.48) UNDER straight RAS (-0.40) & NITRATE (-0.44)!
  addPipeTee(gAir, [1.48, -0.375, -2.69], 'x', '-z', 0.036, 0.036, mats.pipeAir);
  const airT04 = addPipeRun(
    gAir,
    [
      [1.48, -0.375, -2.69],
      [2.1, -0.375, -2.69],
      [2.1, -0.48, -2.56],   // 45° offset dipping cleanly 112mm UNDER Effluent (-0.30, Z=-2.46)
      [2.1, -0.48, -1.96],   // Straight through exact existing North wall sleeve (+2.10, -0.48, -2.20)
      [2.1, -0.34, -1.8],    // 45° upward step inside T02 clearing surge waves (-0.42m)
      [2.1, -0.34, -0.4],
      [2.1, -0.48, -0.24],   // 45° return aligning straight into exact existing Center wall sleeve (+2.10, -0.48, 0.00)
      [2.1, -0.48, 0.08],    // Into T04 headspace
      [2.1, -0.64, 0.18],    // 45° bend dipping cleanly UNDER straight RAS (Y=-0.40, Z=+0.24) & NITRATE (Y=-0.44, Z=+0.65)!
      [2.1, -0.64, 0.76],    // Runs 134–176mm clear below both straight water lines
      [2.1, -0.48, 0.88],    // 45° return bend rising back up after clearing NITRATE
      [2.1, -0.48, 1.05],
      [2.1, TANK_FLOOR_Y + 0.1, 1.05],
      [2.1, TANK_FLOOR_Y + 0.1, 1.65],
    ],
    0.032,
    mats.pipeAir,
    mats
  );
  // T04 air regulating valve directly on straight Technical Trench run (handwheel facing UP toward trench grate!)
  addManualValve(gAir, [1.79, -0.375, -2.69], 'x', 'y', 0.032, mats);
  // Standard Inox 304 ceiling drop-rod hangers supporting T04 air line & wave valley between RAS and NITRATE crossings
  addCeilingPipeHanger(gAir, [2.1, -0.34, -1.55], 'z', 0.032, mats);
  addCeilingPipeHanger(gAir, [2.1, -0.34, -0.65], 'z', 0.032, mats);
  addCeilingPipeHanger(gAir, [2.1, -0.64, 0.45], 'z', 0.032, mats);
  addCeilingPipeHanger(gAir, [2.1, -0.48, 0.96], 'z', 0.032, mats);
  flowRoutes.push({ curve: airT04, colorHex: 0xf472b6, speed: 0.58, count: 8, circuit: 'air', category: 'air', pipeId: 'PIPE_AIR_DIST' });

  // Branch D25 West along trench to T06 sludge digestion diffuser:
  // Routed cleanly INSIDE T07A at X=-2.72 (162mm clear of T07A/T07B concrete wall at X=-2.558!)
  // Executes a crisp 45° downward detour loop (Y=-0.48 → -0.64 → -0.48) cleanly UNDER straight SLUDGE_01A (Y=-0.44, Z=+0.52)!
  addPipeRun(
    gAir,
    [
      [0.86, -0.375, -2.69],
      [-2.72, -0.375, -2.69],
      [-2.72, -0.48, -2.56],  // 45° offset dipping cleanly UNDER WP01B (-0.36, Z=-2.48)
      [-2.72, -0.48, 0.34],   // Straight across T07A (clear of wall -2.558 & LS-07A -2.88) into T06
      [-2.72, -0.64, 0.44],   // 45° bend dipping cleanly 148mm UNDER straight SLUDGE_01A (Y=-0.44, Z=+0.52)!
      [-2.72, -0.64, 0.62],
      [-2.72, -0.48, 0.72],   // 45° return bend after clearing SLUDGE_01A
      [-2.72, -0.48, 1.1],
      [-2.5, -0.48, 1.1],
      [-2.5, TANK_FLOOR_Y + 0.1, 1.1],
    ],
    0.02,
    mats.pipeAir,
    mats
  );
  // T06 air regulating valve directly on straight Technical Trench run (370mm East of elbow, handwheel UP!)
  addManualValve(gAir, [-2.35, -0.375, -2.69], 'x', 'y', 0.02, mats);
  // Standard ceiling drop-rod hangers flanking the SLUDGE_01A wave crossing & T07A span
  addCeilingPipeHanger(gAir, [-2.72, -0.48, -1.35], 'z', 0.02, mats);
  addCeilingPipeHanger(gAir, [-2.72, -0.48, 0.22], 'z', 0.02, mats);
  addCeilingPipeHanger(gAir, [-2.72, -0.48, 0.88], 'z', 0.02, mats);

  // =========================================================================
  // 4. ODOR EXTRACTION & SUB-SLAB TANK VENTILATION (100% CLOSED-LOOP → QH → BH)
  //    KEEPING ALL EXISTING WALL SLEEVE COORDINATES UNCHANGED:
  //    - Inside tanks, wherever an odor pipe dips under water/sludge lines (Y=-0.60/-0.62),
  //      it IMMEDIATELY climbs back up via 45° elbows & hugs TIGHT against the cover slab soffit
  //      (Y = -0.300..-0.320, 22mm below soffit -0.250), keeping EVERY intake hood high above water & surge!
  //    - Also hugs soffit across T02 surge zone (-0.42m wave crests) and covers T03 North + South!
  // =========================================================================

  // Main suction route (West segment: T01-A/B ceiling-hugged at Y=-0.320, stepping to Y=-0.49 ONLY at fixed sleeves
  // → Trench Tier 4 Z=-2.99, Y=-0.49 → Bridge X=+1.84 → QH Fan)
  addSubSlabVentIntake(gOdor, -4.9, 0.92, mats, -0.36);
  const odorMainCurve = addPipeRun(
    gOdor,
    [
      [-4.9, -0.32, 0.92],   // T01-A ceiling-hugged intake (clear of manhole -4.95,+1.45 & 1.4m above water!)
      [-4.9, -0.32, 0.42],   // Hugs slab soffit (-0.250) cleanly
      [-4.9, -0.49, 0.25],   // 45° elbow aligning straight through exact Center wall sleeve (-4.90, -0.49, 0.00)
      [-4.9, -0.49, -0.24],
      [-4.9, -0.32, -0.41],  // 45° elbow rising right back up tight to T01-B slab soffit (Y=-0.320)
      [-4.9, -0.32, -1.84],  // Ceiling-hugged across T01-B (hosts T01-B intake at Z=-1.35)
      [-4.9, -0.49, -2.01],  // 45° elbow aligning straight through exact North wall sleeve (-4.90, -0.49, -2.20)
      [-4.9, -0.49, -2.99],  // Into Tier-4 Main Trench odor collector
      [1.84, -0.49, -2.99],  // Runs East cleanly to South-East Bridge Trench (no duplicate pipe!)
      [1.84, -0.49, -4.34],  // Bridge Trench East lane
      [1.84, 0.36, -4.34],   // Low riser up ONLY to QH fan axis Y=+0.36
      [1.84, 0.36, -5.1],    // Hugs East wall directly to QH centerline
      [1.56, 0.36, -5.1],    // Straight axial entry into QH rubber flex collar (1.57, 0.36, -5.10)
    ],
    0.048,
    mats.pipeOdor,
    mats
  );
  // T01-B ceiling-hugged suction hood directly on the -0.320 trunk (clear of WP01B Z=-1.25 & manhole Z=-1.45)
  addSubSlabVentIntake(gOdor, -4.9, -1.35, mats, -0.36);
  addCeilingPipeHanger(gOdor, [-4.9, -0.32, 0.68], 'z', 0.048, mats);
  addCeilingPipeHanger(gOdor, [-4.9, -0.32, -0.85], 'z', 0.048, mats);
  addCeilingPipeHanger(gOdor, [-4.9, -0.32, -1.62], 'z', 0.048, mats);
  // T01-A/B odor balancing damper directly inside grated Technical Trench (270mm South of -2.99 elbow!)
  addManualValve(gOdor, [-4.9, -0.49, -2.72], 'z', 'y', 0.042, mats);
  flowRoutes.push({ curve: odorMainCurve, colorHex: 0xc084fc, speed: 0.44, count: 14, circuit: 'odor_chem', category: 'odor', pipeId: 'PIPE_ODOR' });

  // East odor collector extension (T03 North + South ceiling-hugged → exact sleeve X=+4.20, Y=-0.49 → Trench Tea X=+1.84)
  addPipeTee(gOdor, [1.84, -0.49, -2.99], 'x', '-z', 0.048, 0.048, mats.pipeOdor);
  addSubSlabVentIntake(gOdor, 4.2, -0.95, mats, -0.36);
  addPipeRun(
    gOdor,
    [
      [4.2, -0.32, -0.95],   // T03 North ceiling-hugged suction point (260mm above peak water -0.67!)
      [4.2, -0.32, -1.8],    // Hugs T03 slab soffit (-0.250) cleanly
      [4.2, -0.49, -1.98],   // 45° elbow aligning straight through exact North wall sleeve (+4.20, -0.49, -2.20)
      [4.2, -0.49, -2.99],
      [1.84, -0.49, -2.99],
    ],
    0.048,
    mats.pipeOdor,
    mats
  );
  // T03 South-zone ceiling-hugged branch (X=+5.10, East of RAS/NITRATE terminations & strictly between North/South manholes!)
  addPipeTee(gOdor, [4.2, -0.32, -0.95], 'z', 'x', 0.048, 0.03, mats.pipeOdor);
  addSubSlabVentIntake(gOdor, 5.1, 0.92, mats, -0.345);
  addPipeRun(
    gOdor,
    [
      [4.2, -0.305, -0.95],
      [5.1, -0.305, -0.95],
      [5.1, -0.305, 0.92],
    ],
    0.03,
    mats.pipeOdor,
    mats
  );
  addCeilingPipeHanger(gOdor, [4.2, -0.32, -1.4], 'z', 0.048, mats);
  addCeilingPipeHanger(gOdor, [5.1, -0.305, 0.1], 'z', 0.03, mats);
  // T03 odor balancing damper on straight Trench collector (550mm West of 4.20 elbow, handwheel UP!)
  addManualValve(gOdor, [3.65, -0.49, -2.99], 'x', 'y', 0.044, mats);

  // Manual balancing damper on QH suction duct + low-point condensate drain stub
  addManualValve(gOdor, [1.84, 0.36, -4.72], 'z', 'y', 0.046, mats);
  const condensateStub = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 8), mats.inox304);
  condensateStub.position.set(1.84, 0.14, -4.44);
  gOdor.add(condensateStub);
  const condensateCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 8), mats.valveRed);
  condensateCap.position.set(1.84, 0.08, -4.44);
  gOdor.add(condensateCap);

  // Shared T06 + T07A Odor Suction Branch along X=-3.28 (clear of T07A/T07B concrete wall at X=-2.558):
  // In T06: dips under SLUDGE_01A (-0.44, Z=+0.52) at Y=-0.60, then bends UP via 45° elbow tight to slab soffit (Y=-0.305)!
  // In T07A: exits Center sleeve (-0.60), bends UP via 45° elbow tight to soffit (Y=-0.305) past T07A intake (Z=-1.15),
  // then drops to exact existing North wall sleeve (-3.28, -0.60, -2.20) → Trench Tier-4 (-0.49)!
  addSubSlabVentIntake(gOdor, -3.28, 1.35, mats, -0.345);
  addSubSlabVentIntake(gOdor, -3.28, -1.15, mats, -0.345);
  addPipeRun(
    gOdor,
    [
      [-3.28, -0.305, 1.35],  // T06 ceiling-hugged suction hood (370mm above T06 water!)
      [-3.28, -0.305, 0.96],  // Hugs slab soffit (-0.250)
      [-3.28, -0.6, 0.7],     // 45° elbow dipping 96mm UNDER straight SLUDGE_01A (-0.44, Z=+0.52) & 170mm ABOVE T06_OVERFLOW
      [-3.28, -0.6, -0.24],   // Straight through exact existing Center wall sleeve (-3.28, -0.60, 0.00)
      [-3.28, -0.305, -0.5],  // 45° elbow climbing right back up tight to T07A slab soffit (Y=-0.305)
      [-3.28, -0.305, -1.78], // Ceiling-hugged across T07A (clear of manhole -3.03,-1.45 & hosts intake at Z=-1.15)
      [-3.28, -0.6, -2.02],   // 45° elbow aligning straight through exact North wall sleeve (-3.28, -0.60, -2.20)
      [-3.28, -0.6, -2.26],
      [-3.28, -0.49, -2.38],  // 45° elbow rising into Tier-4 Trench plane (100mm above Backwash, 64mm below WP01B)
      [-3.28, -0.49, -2.99],  // Ties into Main Trench Odor Header via Sanitary Tee
    ],
    0.032,
    mats.pipeOdor,
    mats
  );
  addPipeTee(gOdor, [-3.28, -0.49, -2.99], 'x', 'z', 0.048, 0.032, mats.pipeOdor);
  addManualValve(gOdor, [-3.28, -0.49, -2.84], 'z', 'y', 0.032, mats);
  addCeilingPipeHanger(gOdor, [-3.28, -0.305, 1.15], 'z', 0.032, mats);
  addCeilingPipeHanger(gOdor, [-3.28, -0.305, -0.82], 'z', 0.032, mats);
  addCeilingPipeHanger(gOdor, [-3.28, -0.305, -1.48], 'z', 0.032, mats);

  // T02 & T07B direct north-row headspace odor suction taps:
  // Exit exact existing North wall sleeves (-0.49) and immediately climb via 45° elbow to Y=-0.300 tight under slab soffit!
  // Keeps T02 intake screen (-0.390) strictly above maximum surge wave crest (-0.418m)!
  const northRowOdorTaps: [number, number][] = [
    [-2.3, -1.45],  // T07B ceiling-hugged suction (108mm East of T07A/T07B wall, 380mm West of manhole)
    [1.0, -1.45],   // T02 ceiling-hugged suction (high above -0.42m peak surge wave!)
  ];
  northRowOdorTaps.forEach(([ox, oz]) => {
    addSubSlabVentIntake(gOdor, ox, oz, mats, -0.34);
    addPipeRun(
      gOdor,
      [
        [ox, -0.3, oz],
        [ox, -0.3, -1.8],
        [ox, -0.49, -1.98],   // 45° step aligning straight through exact existing North wall sleeve (-0.49, Z=-2.20)
        [ox, -0.49, -2.99],
      ],
      0.028,
      mats.pipeOdor,
      mats
    );
    addPipeTee(gOdor, [ox, -0.49, -2.99], 'x', 'z', 0.048, 0.028, mats.pipeOdor);
    addManualValve(gOdor, [ox, -0.49, -2.84], 'z', 'y', 0.028, mats);
    addCeilingPipeHanger(gOdor, [ox, -0.3, -1.62], 'z', 0.028, mats);
  });

  // T05 & T04 South-row closed-loop odor suction branches:
  // Dip cleanly UNDER straight water pipes RAS (-0.40, Z=+0.24) & NITRATE (-0.44, Z=+0.65) at Y=-0.62,
  // then IMMEDIATELY climb back up via 45° elbows to Y=-0.300 tight under slab soffit in BOTH T04/T05 AND T02!
  const southRowOdorSpecs: { x: number; intakeZ: number; southKneeZ: number; diveStartZ: number }[] = [
    { x: 0.35, intakeZ: 1.55, southKneeZ: 0.72, diveStartZ: 0.4 }, // T05: clears RAS (Z=+0.24) then hugs soffit above T04_T05 (-0.87)
    { x: 2.38, intakeZ: 1.72, southKneeZ: 1.11, diveStartZ: 0.79 }, // T04: clears NITRATE (Z=+0.65) & RAS (Z=+0.24) then hugs soffit
  ];
  southRowOdorSpecs.forEach(({ x: ox, intakeZ, southKneeZ, diveStartZ }) => {
    addSubSlabVentIntake(gOdor, ox, intakeZ, mats, -0.34);
    addPipeRun(
      gOdor,
      [
        [ox, -0.3, intakeZ],     // Ceiling-hugged suction hood tight under slab soffit (-0.250)
        [ox, -0.3, southKneeZ],  // Hugs soffit cleanly
        [ox, -0.62, diveStartZ], // 45° bend dipping 118–160mm UNDER straight RAS (-0.40) & NITRATE (-0.44)
        [ox, -0.62, -0.22],      // Straight through exact existing Center wall sleeve (Y=-0.62, Z=0.00)
        [ox, -0.3, -0.52],       // 45° elbow climbing right back up tight to T02 slab soffit (high above -0.42m surge!)
        [ox, -0.3, -1.78],       // Ceiling-hugged traverse across T02
        [ox, -0.49, -1.98],      // 45° elbow aligning straight through exact North wall sleeve (Y=-0.49, Z=-2.20)
        [ox, -0.49, -2.99],      // Ties into Main Trench Odor Header via Sanitary Tee
      ],
      0.028,
      mats.pipeOdor,
      mats
    );
    addPipeTee(gOdor, [ox, -0.49, -2.99], 'x', 'z', 0.048, 0.028, mats.pipeOdor);
    addManualValve(gOdor, [ox, -0.49, -2.84], 'z', 'y', 0.028, mats);
    addCeilingPipeHanger(gOdor, [ox, -0.3, -1.15], 'z', 0.028, mats);
    addCeilingPipeHanger(gOdor, [ox, -0.3, (intakeZ + southKneeZ) * 0.5], 'z', 0.028, mats);
  });

  // =========================================================================
  // 5. FOUR COMPLETELY INDEPENDENT CHEMICAL DOSING LINES (ĐL-01..04 — ZERO MERGING!)
  //    4-Tier Stainless Rack at Z=-4.46 (Y = 0.38, 0.47, 0.56, 0.65)
  //    Tier-1 Dedicated High Chemical Tray in Trench (Y=-0.175)
  //    Tier C Inside Tanks (Y=-0.31, 60mm below cover slab soffit, >=74mm ABOVE Tier W1 water pipes!)
  // =========================================================================

  // 5a. ĐL-01 Molasses (Mật rỉ đường — Brown ID 0x6b3a19) → Tier 1 (Y=0.38) → Portal X=+1.38 → East to T03 Anoxic
  const chem1 = addPipeRun(
    pChemMolasses,
    [
      [-3.36, 0.38, -4.67],
      [-3.36, 0.38, -4.46],  // Tier 1 (bottom rail)
      [1.38, 0.38, -4.46],
      [1.38, 0.38, -4.28],   // Wet Portal lane 4 (Easternmost → turns East immediately, zero crossing!)
      [1.38, -0.175, -4.28], // Tier-1 chemical tray (37mm below Electrical, 49mm+ above Air/Clean!)
      [1.38, -0.175, -2.65],
      [4.48, -0.175, -2.65], // Shifted to X=+4.48 (280mm East of ODOR T03 & 230mm East of RAS drop!)
      [4.48, -0.175, -2.36], // Crosses 90mm+ ABOVE Effluent (-0.30) before turning down at tank wall!
      [4.48, -0.31, -2.36],  // Tier C inside tank (60mm below soffit, strictly clear of all water pipes!)
      [4.48, -0.31, -1.4],
      [4.48, -0.75, -1.4],   // Injection point in T03 Anoxic
    ],
    0.014,
    mats.pipeChem,
    mats
  );
  flowRoutes.push({ curve: chem1, colorHex: 0x34d399, speed: 0.3, count: 7, circuit: 'odor_chem', category: 'chemical', pipeId: 'PIPE_CHEM_MOLASSES' });
  addChemColorBand(pChemMolasses, [-2.85, 0.38, -4.46], 'x', 0x6b3a19);
  addChemColorBand(pChemMolasses, [1.38, 0.22, -4.28], 'y', 0x6b3a19);

  // 5b. ĐL-04 PAC 30% (Keo tụ — Amber ID 0xd97706) → Tier 2 (Y=0.47) → Portal X=+1.22 → T04→T05 Overflow Tee
  const chem4 = addPipeRun(
    pChemPac,
    [
      [-2.72, 0.38, -4.67],
      [-2.72, 0.47, -4.67],
      [-2.72, 0.47, -4.46],  // Tier 2 (completely separate from Na2CO3 & Chlorine!)
      [1.22, 0.47, -4.46],
      [1.22, 0.47, -4.28],   // Wet Portal lane 2 (goes West to X=+1.16 — zero crossing with ĐL-03!)
      [1.22, -0.175, -4.28],
      [1.22, -0.175, -2.59], // Main Trench inner chemical lane (60mm South of Z=-2.65)
      [1.16, -0.175, -2.59],
      [1.16, -0.175, -2.36], // Crosses 90mm+ ABOVE Effluent (-0.30) before turning down at tank wall!
      [1.16, -0.31, -2.36],  // Tier C inside tank (44mm+ clear ABOVE RAS -0.40 & 82mm+ ABOVE NITRATE -0.44!)
      [1.16, -0.31, 1.1],
      [1.16, -0.79, 1.1],    // Seats cleanly inside upward socket of Sanitary Reducing Tee on T04 → T05 overflow!
    ],
    0.014,
    mats.pipeChem,
    mats
  );
  flowRoutes.push({ curve: chem4, colorHex: 0xf59e0b, speed: 0.28, count: 7, circuit: 'odor_chem', category: 'chemical', pipeId: 'PIPE_CHEM_PAC' });
  addChemColorBand(pChemPac, [-2.25, 0.47, -4.46], 'x', 0xd97706);
  addChemColorBand(pChemPac, [1.22, 0.22, -4.28], 'y', 0xd97706);

  // 5c. ĐL-03 Na2CO3 99% (Bù kiềm — Slate ID 0x94a3b8) → Tier 3 (Y=0.56) → Portal X=+1.30 → East to T04 Aerotank
  const chem3 = addPipeRun(
    pChemNa2co3,
    [
      [-2.08, 0.38, -4.67],
      [-2.08, 0.56, -4.67],
      [-2.08, 0.56, -4.46],  // Tier 3 (strictly isolated from acidic PAC!)
      [1.3, 0.56, -4.46],
      [1.3, 0.56, -4.28],    // Wet Portal lane 3 (goes East to X=+1.80 — zero crossing with ĐL-04!)
      [1.3, -0.175, -4.28],
      [1.3, -0.175, -2.59],  // Main Trench inner chemical lane
      [1.8, -0.175, -2.59],
      [1.8, -0.175, -2.36],  // Crosses 90mm+ ABOVE Effluent (-0.30) before turning down at tank wall!
      [1.8, -0.31, -2.36],   // Tier C inside tank (44mm+ clear ABOVE RAS -0.40!)
      [1.8, -0.31, 0.45],
      [1.8, -0.68, 0.45],    // Dedicated Na2CO3 alkalinity dosing point in T04
    ],
    0.014,
    mats.pipeChem,
    mats
  );
  flowRoutes.push({ curve: chem3, colorHex: 0x94a3b8, speed: 0.28, count: 6, circuit: 'odor_chem', category: 'chemical', pipeId: 'PIPE_CHEM_NA2CO3' });
  addChemColorBand(pChemNa2co3, [-1.65, 0.56, -4.46], 'x', 0x94a3b8);
  addChemColorBand(pChemNa2co3, [1.3, 0.22, -4.28], 'y', 0x94a3b8);

  // 5d. ĐL-02 Chlorine 70% (Khử trùng — Teal ID 0x14b8a6) → Tier 4 (Y=0.65) → Portal X=+1.14 → West to T07B
  const chem2 = addPipeRun(
    pChemChlorine,
    [
      [-1.44, 0.38, -4.67],
      [-1.44, 0.65, -4.67],
      [-1.44, 0.65, -4.46],  // Tier 4 (top rail — strictly isolated from Molasses & PAC!)
      [1.14, 0.65, -4.46],
      [1.14, 0.65, -4.28],   // Wet Portal lane 1 (Westernmost → turns West immediately, zero crossing!)
      [1.14, -0.175, -4.28],
      [1.14, -0.175, -2.65], // Main Trench outer chemical lane
      [-1.54, -0.175, -2.65], // Dedicated East lane in T07B (180mm East of POST_FILTER -1.72, 106mm West of T07B/T02 wall!)
      [-1.54, -0.175, -2.36], // Crosses 130mm+ ABOVE WP01B (-0.36) before turning down at tank wall!
      [-1.54, -0.31, -2.36],  // Tier C inside T07B
      [-1.54, -0.31, -1.05],
      [-1.54, -0.58, -1.05],  // Dedicated Chlorine dosing point directly beside POST_FILTER inlet in T07B
    ],
    0.014,
    mats.pipeChem,
    mats
  );
  flowRoutes.push({ curve: chem2, colorHex: 0x2dd4bf, speed: 0.32, count: 7, circuit: 'odor_chem', category: 'chemical', pipeId: 'PIPE_CHEM_CHLORINE' });
  addChemColorBand(pChemChlorine, [-1.05, 0.65, -4.46], 'x', 0x14b8a6);
  addChemColorBand(pChemChlorine, [1.14, 0.22, -4.28], 'y', 0x14b8a6);
  // Standard Inox 304 ceiling hangers anchoring the 4 independent Tier-C chemical lines under tank cover slab (-0.25)
  addCeilingPipeHanger(pChemMolasses, [4.48, -0.31, -1.85], 'z', 0.014, mats);
  addCeilingPipeHanger(pChemPac, [1.16, -0.31, -1.1], 'z', 0.014, mats);
  addCeilingPipeHanger(pChemPac, [1.16, -0.31, 0.45], 'z', 0.014, mats);
  addCeilingPipeHanger(pChemNa2co3, [1.8, -0.31, -1.1], 'z', 0.014, mats);
  addCeilingPipeHanger(pChemChlorine, [-1.54, -0.31, -1.65], 'z', 0.014, mats);

  // Overhead Chlorine Branch to Odor Scrubber BH Sump (lifted to Y=+2.12 — 100% CLEAR WALKWAY!)
  addPipeTee(pChemChlorine, [1.06, 0.65, -4.46], 'x', 'y', 0.014, 0.014, mats.pipeChem);
  addPipeRun(
    pChemChlorine,
    [
      [1.06, 0.65, -4.46],
      [1.06, 2.12, -4.46],   // Rises vertically beside portal (accessible branch valve at Y=+1.25)
      [1.06, 2.12, -6.12],   // Overhead run clearing operator walkway & 400mm below Clean Water!
      [1.06, 0.48, -6.12],   // Drops cleanly behind DP pump on North-West side of BH
      [1.18, 0.48, -6.12],   // Enters BH scrubber sump
    ],
    0.014,
    mats.pipeChem,
    mats
  );
  addManualValve(pChemChlorine, [1.06, 1.25, -4.46], 'y', 'z', 0.018, mats);
  addChemColorBand(pChemChlorine, [1.06, 1.6, -4.46], 'y', 0x14b8a6);

  // =========================================================================
  // 6. CONSOLIDATED 380V/220V ELECTRICAL CONDUIT NETWORK (EMBEDDED IN TANK COVER SLAB!)
  //    Exits EP top (-5.05, 1.85, -5.85) → North/East Overhead Dry Tray (Y=+2.86)
  //    → Shared South-East Pipe Entry Portal & Bridge Trench (Lane 6: X=+1.60, Tier-0 Y=-0.085)
  //    → Splits West & East along South Trench Wall (Tank Side: Z=-2.48, Y=-0.085)
  //    → Enters CONCEALED inside 250mm Reinforced Concrete Tank Cover Slab (Y=-0.125, mid-slab!)
  //      routing cleanly around all maintenance manholes, then exits vertically through waterproof
  //      IP68 cast-in-place pull-boxes & Inox 304 soffit drop sleeves directly to every submerged unit!
  // =========================================================================
  const ELEC_TRUNK_Y = -0.085;
  const ELEC_TRUNK_Z = -2.48;
  const ELEC_SLAB_Y = -0.125; // Mid-plane of 250mm concrete cover slab (Y = -0.250 .. 0.000)

  // Main feeder + West wing (continuous from EP → Overhead Tray → Shared SE Bridge Trench → West to T01-A)
  addPipeRun(
    gElectrical,
    [
      [-5.05, 1.85, -5.85],                 // Exits top of EP control cabinet cleanly
      [-5.05, 2.86, -5.85],
      [-5.25, 2.86, -5.85],                 // Aligns onto West wall dry overhead tray
      [-5.25, 2.86, -7.7],                  // North along West wall to North back wall overhead tray
      [1.9, 2.86, -7.7],                    // East along North wall overhead tray (580mm above hot-air header!)
      [1.9, 2.86, -4.46],                   // South along East wall overhead tray (580mm above air, 156mm clear of BH!)
      [1.6, 2.86, -4.46],                   // Aligns above Clean Water (Y=2.52) with shared Bridge Trench Lane 6 (X=+1.60)
      [1.6, 2.86, -4.28],                   // Enters consolidated South-East Pipe Entry Portal Frame
      [1.6, ELEC_TRUNK_Y, -4.28],           // Drops down shared Pipe Entry Portal alongside water/air/chemical pipes
      [1.6, ELEC_TRUNK_Y, ELEC_TRUNK_Z],    // Runs South through shared Bridge Trench (Tier-0, 109mm above Suction!)
      [-5.22, ELEC_TRUNK_Y, ELEC_TRUNK_Z],  // West trunk hugging South trench wall all the way to T01-A (-5.22)!
    ],
    0.034,
    mats.pipeElectrical,
    mats
  );

  // East wing T-branch from shared Bridge Trench entry (X=+1.60) to T03 mixer MX03-A (X=+5.24)
  addPipeRun(
    gElectrical,
    [
      [1.6, ELEC_TRUNK_Y, ELEC_TRUNK_Z],    // Splits East at consolidated Bridge Trench T-junction (X=+1.60)
      [5.24, ELEC_TRUNK_Y, ELEC_TRUNK_Z],   // East trunk hugging South trench wall all the way to T03 MX03-A (+5.24)!
    ],
    0.034,
    mats.pipeElectrical,
    mats
  );

  // Standard Inox 304 EPDM-lined wall-mount pipe clamp brackets anchoring 380V electrical trunk to South trench wall (Z=-2.42)
  [-4.8, -3.75, -1.1, 0.65, 2.05, 3.35, 4.65].forEach((bx) => {
    const standoff = Math.max(0.008, -2.425 - (ELEC_TRUNK_Z + 0.034 * 1.18));
    addPipeClamp(gElectrical, [bx, ELEC_TRUNK_Y, ELEC_TRUNK_Z], 'x', 0.034, 'z', mats, standoff);

    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.068, 0.01), mats.castIronPump);
    plate.position.set(bx, ELEC_TRUNK_Y, -2.425);
    gElectrical.add(plate);
  });

  // Helper: Waterproof IP67 Junction Box mounted on Tier-0 trunk in trench
  const addIp67JunctionBox = (
    x: number,
    y = ELEC_TRUNK_Y,
    z = ELEC_TRUNK_Z,
    glandDir: 'south' | 'down' | 'none' = 'south'
  ) => {
    const jb = new THREE.Group();
    jb.position.set(x, y, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.075), mats.panelCabinet);
    jb.add(body);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.022, 0.079), mats.pipeElectrical);
    lid.position.y = 0.04;
    jb.add(lid);
    if (glandDir !== 'none') {
      const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.035, 10), mats.castIronPump);
      if (glandDir === 'down') {
        gland.position.y = -0.055;
      } else {
        gland.rotation.x = Math.PI / 2;
        gland.position.z = 0.048;
      }
      jb.add(gland);
    }
    gElectrical.add(jb);
  };

  // Helper: Cast-in-place IP68 embedded cover-slab pull-box + Inox 304 soffit drop sleeve
  const addSlabConduitBox = (x: number, z: number) => {
    const boxGroup = new THREE.Group();
    boxGroup.position.set(x, ELEC_SLAB_Y, z);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.072, 0.095), mats.panelCabinet);
    boxGroup.add(body);

    const redCap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.1), mats.pipeElectrical);
    redCap.position.y = 0.036;
    boxGroup.add(redCap);

    // Waterproof stainless soffit sleeve protruding 22mm below tank ceiling (-0.250) with PG21 cable gland
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.125, 12), mats.inox304);
    sleeve.position.y = -0.095;
    boxGroup.add(sleeve);

    const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.025, 0.028, 12), mats.castIronPump);
    gland.position.y = -0.155;
    boxGroup.add(gland);

    gElectrical.add(boxGroup);
  };

  // Waterproof IP67 Main T-Distribution Box where the consolidated SE Bridge Trench feeder meets the South-wall trunk
  addIp67JunctionBox(1.6, ELEC_TRUNK_Y, ELEC_TRUNK_Z, 'none');

  // Helper: Concealed Cover-Slab Electrical Branch
  // Leaves South-wall Trench IP67 box (Y=-0.085, Z=-2.48) → enters 250mm concrete cover slab at mid-depth (Y=-0.125)
  // → routes embedded inside concrete slab AROUND all manholes to (dropX, ELEC_SLAB_Y, dropZ)
  // → exits downward via cast-in-place IP68 box & Inox soffit sleeve straight to submerged equipment!
  const addConcealedSlabElectricalBranch = (
    bx: number,
    slabWaypointsXZ: [number, number][],
    dropPoints: [number, number, number][]
  ) => {
    addIp67JunctionBox(bx);
    // Waterproof entry collar where conduit enters North face of cover slab (Z=-2.30)
    const entryCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.04, 10), mats.inox304);
    entryCollar.rotation.x = Math.PI / 2;
    entryCollar.position.set(bx, ELEC_SLAB_Y, -2.31);
    gElectrical.add(entryCollar);

    const lastSlabXZ = slabWaypointsXZ[slabWaypointsXZ.length - 1];
    addSlabConduitBox(lastSlabXZ[0], lastSlabXZ[1]);

    const fullPath: [number, number, number][] = [
      [bx, ELEC_TRUNK_Y, ELEC_TRUNK_Z],
      [bx, ELEC_SLAB_Y, -2.34],
      ...slabWaypointsXZ.map(([sx, sz]): [number, number, number] => [sx, ELEC_SLAB_Y, sz]),
      ...dropPoints,
    ];

    addPipeRun(gElectrical, fullPath, 0.015, mats.pipeElectrical, mats, undefined, false);
  };

  // 6a. T01-A (WP-01A-A/B 2x0.40kW Sludge Pumps) — embedded inside cover slab around T01-B & T01-A manholes → drops at (-4.36, +0.86)
  addConcealedSlabElectricalBranch(
    -5.22,
    [
      [-5.22, 0.86], // Runs South concealed inside cover slab clear of T01-B & T01-A manholes
      [-4.36, 0.86], // Aligns above T01-A flat sump (240mm East of SLUDGE_01A riser -4.60, 0.83m clear of manhole!)
    ],
    [
      [-4.36, -3.22, 0.86], // Vertical soffit drop straight into T01-A flat sump
      [-4.4, -3.22, 0.86],
      [-4.4, -3.4, 0.86],
      [-4.4, -3.4, 1.1],    // Terminates at WP-01A-B motor head
    ]
  );
  // Twin bottom branch to duty pump WP-01A-A (X=-4.80, Z=+1.10)
  addPipeRun(
    gElectrical,
    [
      [-4.36, -3.22, 0.86],
      [-4.8, -3.22, 0.86],
      [-4.8, -3.4, 0.86],
      [-4.8, -3.4, 1.1],
    ],
    0.012,
    mats.pipeElectrical,
    mats,
    undefined,
    false
  );

  // 6b. T01-B (WP01B-A/B 2x0.40kW Raw Transfer Pumps) — embedded inside cover slab to (-4.42, -1.94) (clears manhole, WP01B & Backwash!)
  addConcealedSlabElectricalBranch(
    -4.42,
    [[-4.42, -1.94]],
    [
      [-4.42, -3.22, -1.94], // Vertical drop clear of WP01B (-4.60), Backwash (-4.25), & manhole (-4.10, -1.45)
      [-4.42, -3.22, -1.45],
      [-4.35, -3.38, -1.45],
      [-4.35, -3.38, -1.25], // Terminates at WP01B-B motor head
    ]
  );
  addPipeRun(
    gElectrical,
    [
      [-4.42, -3.22, -1.45],
      [-4.85, -3.22, -1.45],
      [-4.85, -3.38, -1.45],
      [-4.85, -3.38, -1.25], // Terminates at WP01B-A motor head
    ],
    0.012,
    mats.pipeElectrical,
    mats,
    undefined,
    false
  );

  // 6c. FLOWTECH R250 Electromagnetic Flowmeter (220V power + 4–20mA signal directly below South-wall trunk at X=-3.15)
  addIp67JunctionBox(-3.15, ELEC_TRUNK_Y, ELEC_TRUNK_Z, 'down');
  addPipeRun(
    gElectrical,
    [
      [-3.15, ELEC_TRUNK_Y, ELEC_TRUNK_Z],
      [-3.15, -0.168, ELEC_TRUNK_Z],
    ],
    0.012,
    mats.pipeElectrical,
    mats,
    undefined,
    false
  );

  // 6d. T07A (Level Float Switch LS-07A dry-run interlock for FP07A) — embedded inside cover slab to (-2.88, -1.90)
  addConcealedSlabElectricalBranch(
    -2.88,
    [[-2.88, -1.9]],
    [[-2.88, -1.18, -1.9]] // Drops straight down (160mm clear of airT06 -2.72 & 170mm clear of Suction -3.05!)
  );
  const ls07aFloat = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), mats.valveRed);
  ls07aFloat.position.set(-2.88, -1.2, -1.9);
  gElectrical.add(ls07aFloat);

  // 6e. T07B (WP07B-A/B 2x0.75kW Clean Effluent Pumps) — embedded inside cover slab to (-2.14, -1.92)
  addConcealedSlabElectricalBranch(
    -2.14,
    [[-2.14, -1.92]],
    [
      [-2.14, -3.22, -1.92], // Drops straight down (160mm clear of ODOR -2.30 & 220mm clear of Effluent -1.92!)
      [-2.14, -3.22, -1.52],
      [-2.12, -3.38, -1.52],
      [-2.12, -3.38, -1.35], // Terminates at WP07B-A motor head
    ]
  );
  addPipeRun(
    gElectrical,
    [
      [-2.14, -3.22, -1.52],
      [-1.72, -3.22, -1.52],
      [-1.72, -3.38, -1.52],
      [-1.72, -3.38, -1.35], // Terminates at WP07B-B motor head
    ],
    0.012,
    mats.pipeElectrical,
    mats,
    undefined,
    false
  );

  // 6f. T05 (WP05-A/B 2x0.40kW RAS/WAS Sludge Pumps) — embedded inside cover slab across T02 to (-0.10, +0.56)
  //     Clears T05 manhole (-0.30, +1.10) by 576mm & North launder by 260mm; steps into flat sump above hopper wedge!
  addConcealedSlabElectricalBranch(
    -0.1,
    [[-0.1, 0.56]],
    [
      [-0.1, -3.0, 0.56],   // Drops vertically 100mm above sloped hopper peak (-3.10)
      [-0.1, -3.0, 0.86],   // Steps cleanly inside flat sump (outside central stilling well!)
      [-0.1, -3.38, 0.86],
      [-0.12, -3.38, 1.1],  // Terminates at WP05-B motor head
    ]
  );
  addPipeRun(
    gElectrical,
    [
      [-0.1, -3.2, 0.86],
      [-0.48, -3.2, 0.86],
      [-0.48, -3.38, 0.86],
      [-0.48, -3.38, 1.1],  // Terminates at WP05-A motor head
    ],
    0.012,
    mats.pipeElectrical,
    mats,
    undefined,
    false
  );

  // 6g. T04 (WP04-A/B 2x0.75kW Internal Nitrate Recycle Pumps) — embedded inside cover slab to (+1.45, +0.44)
  addConcealedSlabElectricalBranch(
    1.45,
    [[1.45, 0.44]],
    [
      [1.45, -3.22, 0.44],  // Drops straight into WP04 cage (200mm South of RAS, 210mm North of NITRATE!)
      [1.25, -3.22, 0.44],
      [1.25, -3.38, 0.44],
      [1.25, -3.38, 0.65],  // Terminates at WP04-A motor head
    ]
  );
  addPipeRun(
    gElectrical,
    [
      [1.45, -3.22, 0.44],
      [1.65, -3.22, 0.44],
      [1.65, -3.38, 0.44],
      [1.65, -3.38, 0.65],  // Terminates at WP04-B motor head
    ],
    0.012,
    mats.pipeElectrical,
    mats,
    undefined,
    false
  );

  // 6h. T02 (WP02-A/B 2x0.40kW Equalization Pumps in East Cage) — embedded inside cover slab to (+2.96, -1.94)
  addConcealedSlabElectricalBranch(
    2.96,
    [[2.96, -1.94]],
    [
      [2.96, -3.22, -1.94], // Drops straight down (533mm clear of T02 East manhole, 240mm East of WP02 riser!)
      [2.96, -3.22, -1.72],
      [2.92, -3.38, -1.72],
      [2.92, -3.38, -1.55], // Terminates at WP02-B motor head
    ]
  );
  addPipeRun(
    gElectrical,
    [
      [2.96, -3.22, -1.72],
      [2.52, -3.22, -1.72],
      [2.52, -3.38, -1.72],
      [2.52, -3.38, -1.55], // Terminates at WP02-A motor head
    ],
    0.012,
    mats.pipeElectrical,
    mats,
    undefined,
    false
  );

  // 6i. T03 Anoxic Mixers MX03-B (South-West X=+3.85, Z=+1.65) & MX03-A (North-East X=+5.15, Z=-1.65)
  addConcealedSlabElectricalBranch(
    3.85,
    [[3.85, 1.86]],
    [
      [3.85, -3.15, 1.86],  // Drops straight down along MX03-B stainless guide rail (zero horizontal pipes in headspace!)
      [3.85, -3.15, 1.65],  // Terminates at MX03-B submersible mixer motor
    ]
  );
  addConcealedSlabElectricalBranch(
    5.24,
    [[5.24, -1.92]],
    [
      [5.24, -3.15, -1.92], // Drops straight down behind MX03-A guide rail (550mm clear of T03 North manhole!)
      [5.15, -3.15, -1.65], // Terminates at MX03-A submersible mixer motor
    ]
  );

  // Indoor Overhead Dry Electrical Tray taps (off the unified North/East overhead trunk at Y=+2.86, Z=-7.70)
  addIp67JunctionBox(1.9, 2.86, -7.7, 'none');
  [-3.55, -2.25].forEach((bx) => {
    addIp67JunctionBox(bx, 2.86, -7.7, 'down');
    addPipeRun(
      gElectrical,
      [
        [bx, 2.86, -7.7],
        [bx, 0.52, -7.7],
        [bx, 0.52, -6.95],   // Feeds Root Blower AB04-A / AB04-B 2.20kW motor terminal box
      ],
      0.014,
      mats.pipeElectrical,
      mats,
      undefined,
      false
    );
  });

  // =========================================================================
  // 7. INSTANCED DYNAMIC SIMULATIONS (ZERO GC IN RENDER LOOP)
  // =========================================================================

  // 7a. Rising Fine Air Bubbles above all 21 diffusers (synced to dynamic water levels)
  const bubblesPerDiffuser = 14;
  const totalBubbles = diffuserPositions.length * bubblesPerDiffuser;
  const bubbleGeo = new THREE.SphereGeometry(0.028, 6, 6);
  const bubbleMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.82,
  });
  const bubbleInstanced = new THREE.InstancedMesh(bubbleGeo, bubbleMat, totalBubbles);
  bubbleInstanced.frustumCulled = false;

  const bubbleSeeds = new Float32Array(totalBubbles * 4);
  const bubbleTankIds: string[] = [];
  const bubbleFallbackCeilingY = new Float32Array(totalBubbles);
  for (let i = 0; i < totalBubbles; i++) {
    const dIdx = Math.floor(i / bubblesPerDiffuser);
    const origin = diffuserPositions[dIdx];
    const tankId = origin.z < 0 ? 'T02' : origin.x > 0 ? 'T04' : 'T06';
    bubbleTankIds.push(tankId);
    bubbleSeeds[i * 4 + 0] = Math.random();
    bubbleSeeds[i * 4 + 1] = (Math.random() - 0.5) * 0.26;
    bubbleSeeds[i * 4 + 2] = (Math.random() - 0.5) * 0.26;
    bubbleSeeds[i * 4 + 3] = 0.28 + Math.random() * 0.22;
    bubbleFallbackCeilingY[i] = TANK_FLOOR_Y + (tankId === 'T02' ? 3.0 : 2.9);
  }
  simulationGroup.add(bubbleInstanced);

  // 7b. Tumbling HDPE MBBR Carriers (D10×10 wheel cylinders) in T02 (14.67%) & T04 (41.67%)
  const t02Spec = TANKS.find((t) => t.id === 'T02')!;
  const t04Spec = TANKS.find((t) => t.id === 'T04')!;
  const mbbrT02Count = 140;
  const mbbrT04Count = 220;
  const totalMBBR = mbbrT02Count + mbbrT04Count;

  const mbbrGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.032, 8);
  const mbbrInstanced = new THREE.InstancedMesh(mbbrGeo, mats.mbbrCarrier, totalMBBR);
  mbbrInstanced.frustumCulled = false;

  const mbbrBase = new Float32Array(totalMBBR * 4);
  const tmpColor = new THREE.Color();
  for (let i = 0; i < totalMBBR; i++) {
    const isT02 = i < mbbrT02Count;
    const spec = isT02 ? t02Spec : t04Spec;
    const x = THREE.MathUtils.lerp(spec.xMin + 0.2, spec.xMax - (isT02 ? 1.05 : 0.2), Math.random());
    const z = THREE.MathUtils.lerp(spec.zMin + 0.2, spec.zMax - 0.2, Math.random());
    const y = TANK_FLOOR_Y + 0.45 + Math.random() * (spec.wlM - 0.72);
    mbbrBase[i * 4 + 0] = x;
    mbbrBase[i * 4 + 1] = y;
    mbbrBase[i * 4 + 2] = z;
    mbbrBase[i * 4 + 3] = Math.random() * Math.PI * 2;
    tmpColor.setHex(isT02 ? 0xf8fafc : 0xe0f2fe).offsetHSL(0, 0, (Math.random() - 0.5) * 0.08);
    mbbrInstanced.setColorAt(i, tmpColor);
  }
  if (mbbrInstanced.instanceColor) mbbrInstanced.instanceColor.needsUpdate = true;
  simulationGroup.add(mbbrInstanced);

  // 7c. Animated Flow Tracer Particles along all primary pipe curves
  const totalParticles = flowRoutes.reduce((acc, r) => acc + r.count, 0);
  const particleGeo = new THREE.SphereGeometry(0.048, 8, 8);
  const particleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const particleInstanced = new THREE.InstancedMesh(particleGeo, particleMat, totalParticles);
  particleInstanced.frustumCulled = false;

  let pIdx = 0;
  flowRoutes.forEach((route) => {
    tmpColor.setHex(route.colorHex);
    for (let j = 0; j < route.count; j++) {
      particleInstanced.setColorAt(pIdx, tmpColor);
      pIdx++;
    }
  });
  if (particleInstanced.instanceColor) particleInstanced.instanceColor.needsUpdate = true;
  pipeSimGroup.add(particleInstanced);

  // 7d. Expanding Surface Boil, Mixer & Clarifier Ripple Rings riding on live water surfaces
  interface SurfaceRingSpec {
    tankId: string;
    x: number;
    z: number;
    phase: number;
    speed: number;
    minScale: number;
    maxScale: number;
    colorHex: number;
    circuit: FlowCircuitKey;
  }
  const ringSpecs: SurfaceRingSpec[] = [];
  diffuserPositions.forEach((origin, dIdx) => {
    const tankId = origin.z < 0 ? 'T02' : origin.x > 0 ? 'T04' : 'T06';
    for (let k = 0; k < 2; k++) {
      ringSpecs.push({
        tankId,
        x: origin.x,
        z: origin.z,
        phase: (dIdx * 0.23 + k * 0.5) % 1,
        speed: tankId === 'T06' ? 0.55 : 0.95,
        minScale: 0.35,
        maxScale: tankId === 'T06' ? 1.55 : 1.35,
        colorHex: tankId === 'T06' ? 0xfef3c7 : 0xe0f2fe,
        circuit: 'air',
      });
    }
  });
  // T01-A raw inlet splash rings
  for (let k = 0; k < 3; k++) {
    ringSpecs.push({
      tankId: 'T01-A',
      x: -5.15,
      z: 1.65,
      phase: k / 3,
      speed: 0.85,
      minScale: 0.4,
      maxScale: 2.0,
      colorHex: 0xfde68a,
      circuit: 'inlet',
    });
  }
  // T01-B bypass jet rings
  for (let k = 0; k < 2; k++) {
    ringSpecs.push({
      tankId: 'T01-B',
      x: -4.1,
      z: -1.25,
      phase: k * 0.5,
      speed: 0.78,
      minScale: 0.35,
      maxScale: 1.7,
      colorHex: 0xfef3c7,
      circuit: 'wp01b_bypass',
    });
  }
  // T03 MX03 mixer swirl rings
  [
    [5.05, -1.5],
    [3.95, 1.5],
  ].forEach(([mx, mz], mIdx) => {
    for (let k = 0; k < 2; k++) {
      ringSpecs.push({
        tankId: 'T03',
        x: mx,
        z: mz,
        phase: (mIdx * 0.35 + k * 0.5) % 1,
        speed: 0.65,
        minScale: 0.75,
        maxScale: 2.35,
        colorHex: 0xbae6fd,
        circuit: 't03_t04',
      });
    }
  });
  // T05 calm stilling well concentric ripple rings
  for (let k = 0; k < 4; k++) {
    ringSpecs.push({
      tankId: 'T05',
      x: -0.3,
      z: 1.1,
      phase: k / 4,
      speed: 0.38,
      minScale: 1.15,
      maxScale: 3.3,
      colorHex: 0x67e8f9,
      circuit: 't04_t05',
    });
  }
  // T07A & T07B inlet ripples
  for (let k = 0; k < 2; k++) {
    ringSpecs.push({
      tankId: 'T07A',
      x: -2.85,
      z: -0.55,
      phase: k * 0.5,
      speed: 0.7,
      minScale: 0.35,
      maxScale: 1.45,
      colorHex: 0x7dd3fc,
      circuit: 't05_t07a',
    });
  }
  for (let k = 0; k < 3; k++) {
    ringSpecs.push({
      tankId: 'T07B',
      x: -1.72,
      z: -1.05,
      phase: k / 3,
      speed: 0.8,
      minScale: 0.35,
      maxScale: 1.65,
      colorHex: 0x22d3ee,
      circuit: 'fp07_filter',
    });
  }

  const ringGeo = new THREE.RingGeometry(0.14, 0.2, 20);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ringInstanced = new THREE.InstancedMesh(ringGeo, ringMat, ringSpecs.length);
  ringInstanced.frustumCulled = false;
  ringSpecs.forEach((rs, idx) => {
    tmpColor.setHex(rs.colorHex);
    ringInstanced.setColorAt(idx, tmpColor);
  });
  if (ringInstanced.instanceColor) ringInstanced.instanceColor.needsUpdate = true;
  simulationGroup.add(ringInstanced);

  // 7e. Gravity Overflow & Inlet Waterfall Droplets
  interface CascadeDropSpec {
    tankId: string;
    startX: number;
    startY: number;
    startZ: number;
    dx: number;
    dz: number;
    phase: number;
    speed: number;
    colorHex: number;
    circuit: FlowCircuitKey;
  }
  const dropSpecs: CascadeDropSpec[] = [];
  // T01-A raw inlet waterfall
  for (let k = 0; k < 8; k++) {
    dropSpecs.push({
      tankId: 'T01-A',
      startX: -5.15 + (Math.random() - 0.5) * 0.08,
      startY: -1.55,
      startZ: 1.65 + (Math.random() - 0.5) * 0.08,
      dx: 0,
      dz: 0,
      phase: k / 8,
      speed: 1.45,
      colorHex: 0xd97706,
      circuit: 'inlet',
    });
  }
  // T02 WP01B discharge waterfall
  for (let k = 0; k < 6; k++) {
    dropSpecs.push({
      tankId: 'T02',
      startX: -0.85 + (Math.random() - 0.5) * 0.04,
      startY: -0.55,
      startZ: -1.65 + (Math.random() - 0.5) * 0.04,
      dx: 0,
      dz: 0,
      phase: k / 6,
      speed: 1.5,
      colorHex: 0xf59e0b,
      circuit: 'wp01b',
    });
  }
  // T03 -> T04 gravity overflow cascade (Updated 12.11!)
  for (let k = 0; k < 7; k++) {
    dropSpecs.push({
      tankId: 'T04',
      startX: 3.06,
      startY: -0.78,
      startZ: 0.85 + (Math.random() - 0.5) * 0.05,
      dx: -0.18,
      dz: 0,
      phase: k / 7,
      speed: 1.35,
      colorHex: 0x38bdf8,
      circuit: 't03_t04',
    });
  }
  // T05 sawtooth weir North & West trickle droplets
  for (let k = 0; k < 6; k++) {
    dropSpecs.push({
      tankId: 'T05',
      startX: -1.0 + k * 0.3,
      startY: -0.92,
      startZ: 0.24,
      dx: 0,
      dz: -0.08,
      phase: (k * 0.19) % 1,
      speed: 1.15,
      colorHex: 0x67e8f9,
      circuit: 't05_t07a',
    });
  }
  for (let k = 0; k < 6; k++) {
    dropSpecs.push({
      tankId: 'T05',
      startX: -1.1,
      startY: -0.92,
      startZ: 0.4 + k * 0.28,
      dx: -0.08,
      dz: 0,
      phase: (k * 0.23 + 0.4) % 1,
      speed: 1.15,
      colorHex: 0x67e8f9,
      circuit: 't05_t07a',
    });
  }

  const dropGeo = new THREE.SphereGeometry(0.028, 6, 6);
  const dropMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.85,
  });
  const dropInstanced = new THREE.InstancedMesh(dropGeo, dropMat, dropSpecs.length);
  dropInstanced.frustumCulled = false;
  dropSpecs.forEach((ds, idx) => {
    tmpColor.setHex(ds.colorHex);
    dropInstanced.setColorAt(idx, tmpColor);
  });
  if (dropInstanced.instanceColor) dropInstanced.instanceColor.needsUpdate = true;
  simulationGroup.add(dropInstanced);

  // 7f. High-Density MBBR Aeration Micro-Bubble Plume Particle System (T02 & T04)
  const particleSpriteTex = createParticleGlowTexture();
  const aerationDiffusers = diffuserPositions.filter((d) => d.z < 0 || d.x > 0); // 10 in T02 + 10 in T04
  const aeroPerDiffuser = 138; // 46 baseline (1x) + 92 peak boost (3x total = 2,760 plume glow particles)
  const aeroCount = aerationDiffusers.length * aeroPerDiffuser;
  const aeroPositions = new Float32Array(aeroCount * 3);
  const aeroColors = new Float32Array(aeroCount * 3);
  const aeroSeeds = new Float32Array(aeroCount * 4);
  const aeroTankIndices = new Float32Array(aeroCount);
  const aeroDensityTiers = new Float32Array(aeroCount);

  for (let i = 0; i < aeroCount; i++) {
    const dIdx = Math.floor(i / aeroPerDiffuser);
    const origin = aerationDiffusers[dIdx];
    const isT04 = origin.z > 0;

    aeroPositions[i * 3 + 0] = origin.x;
    aeroPositions[i * 3 + 1] = origin.y;
    aeroPositions[i * 3 + 2] = origin.z;

    aeroSeeds[i * 4 + 0] = Math.random(); // phase
    aeroSeeds[i * 4 + 1] = Math.random() * Math.PI * 2; // spiral angle
    aeroSeeds[i * 4 + 2] = 0.08 + Math.random() * 0.22; // radial spread (m)
    aeroSeeds[i * 4 + 3] = 0.34 + Math.random() * 0.28; // rise speed
    aeroTankIndices[i] = isT04 ? 1.0 : 0.0;
    aeroDensityTiers[i] = i % 3 === 0 ? 0.0 : 1.0;

    tmpColor
      .setHex(isT04 ? 0xbae6fd : 0xe0f2fe)
      .offsetHSL(0, 0, (Math.random() - 0.5) * 0.08);
    aeroColors[i * 3 + 0] = tmpColor.r;
    aeroColors[i * 3 + 1] = tmpColor.g;
    aeroColors[i * 3 + 2] = tmpColor.b;
  }

  const aeroGeo = new THREE.BufferGeometry();
  aeroGeo.setAttribute('position', new THREE.BufferAttribute(aeroPositions, 3));
  aeroGeo.setAttribute('color', new THREE.BufferAttribute(aeroColors, 3));
  aeroGeo.setAttribute('aSeed', new THREE.BufferAttribute(aeroSeeds, 4));
  aeroGeo.setAttribute('aTankIndex', new THREE.BufferAttribute(aeroTankIndices, 1));
  aeroGeo.setAttribute('aDensityTier', new THREE.BufferAttribute(aeroDensityTiers, 1));

  const aeroUniforms = {
    uTime: { value: 0 },
    uAeroPhase: { value: 0 },
    uSimActive: { value: 1.0 },
    uAerationBoost: { value: 0.0 },
    uMixerPhase: { value: 0 },
    uMixerActivity: { value: 1.0 },
    uT03FlowPhase: { value: 0 },
    uT03FlowActivity: { value: 1.0 },
    uTopY: {
      value: new THREE.Vector3(
        TANK_FLOOR_Y + t02Spec.wlM,
        TANK_FLOOR_Y + t04Spec.wlM,
        TANK_FLOOR_Y + 2.95
      ),
    },
  };

  const aeroMat = new THREE.PointsMaterial({
    size: 0.095,
    map: particleSpriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  aeroMat.customProgramCacheKey = () => 'wwtp-aero-particles-v2';
  aeroMat.onBeforeCompile = (shader) => {
    shader.uniforms.uAeroPhase = aeroUniforms.uAeroPhase;
    shader.uniforms.uAerationBoost = aeroUniforms.uAerationBoost;
    shader.uniforms.uTopY = aeroUniforms.uTopY;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uAeroPhase;
        uniform float uAerationBoost;
        uniform vec3 uTopY;
        attribute vec4 aSeed;
        attribute float aTankIndex;
        attribute float aDensityTier;
        varying float vParticleAlpha;
        varying float vPointScale;
        `
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        float tierAlpha = aDensityTier < 0.5 ? 1.0 : smoothstep(0.0, 0.25, uAerationBoost);
        float p = fract(aSeed.x + uAeroPhase * aSeed.w);
        float topY = (aTankIndex < 0.5 ? uTopY.x : uTopY.y) - 0.03;
        float spiral = aSeed.y + p * 7.5 + uAeroPhase * 2.2;
        float flare = 0.22 + pow(p, 1.35) * (1.35 + uAerationBoost * 0.28);
        float swirlR = aSeed.z * flare;
        transformed.x += cos(spiral) * swirlR + sin(uAeroPhase * 2.5 + aSeed.y) * 0.025;
        transformed.z += sin(spiral) * swirlR + cos(uAeroPhase * 2.1 + aSeed.y) * 0.025;
        transformed.y = mix(position.y, topY, p);
        // Subtle air-lift convection roll near surface
        float roll = smoothstep(0.75, 1.0, p);
        transformed.x += cos(aSeed.y) * roll * (0.14 + uAerationBoost * 0.08);
        transformed.z += sin(aSeed.y) * roll * (0.14 + uAerationBoost * 0.08);
        vParticleAlpha = tierAlpha * smoothstep(0.0, 0.1, p) * (1.0 - smoothstep(0.84, 1.0, p));
        vPointScale = tierAlpha > 0.005 ? (0.65 + p * 0.7) * (1.0 + uAerationBoost * 0.15) : 0.0;
        `
      )
      .replace(
        'gl_PointSize = size;',
        'gl_PointSize = size * vPointScale;'
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying float vParticleAlpha;
        `
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        diffuseColor.a *= vParticleAlpha;
        `
      );
  };

  const aeroPoints = new THREE.Points(aeroGeo, aeroMat);
  aeroPoints.frustumCulled = false;
  aeroPoints.renderOrder = 5;
  simulationGroup.add(aeroPoints);

  // 7g. Anoxic Tank (T03) MX03 Swirl & Hydraulic Flow Particle System
  const t03Spec = TANKS.find((t) => t.id === 'T03')!;
  const anoxicCount = 560;
  const anoxicPositions = new Float32Array(anoxicCount * 3);
  const anoxicColors = new Float32Array(anoxicCount * 3);
  const anoxicSeeds = new Float32Array(anoxicCount * 4);
  const anoxicModes = new Float32Array(anoxicCount);
  const t03CX = (t03Spec.xMin + t03Spec.xMax) * 0.5; // 4.50
  const t03CZ = (t03Spec.zMin + t03Spec.zMax) * 0.5; // 0.00

  for (let i = 0; i < anoxicCount; i++) {
    const isOverflowStream = i >= 420;
    anoxicModes[i] = isOverflowStream ? 1.0 : 0.0;

    anoxicPositions[i * 3 + 0] = t03CX;
    anoxicPositions[i * 3 + 1] = TANK_FLOOR_Y + 0.35;
    anoxicPositions[i * 3 + 2] = t03CZ;

    anoxicSeeds[i * 4 + 0] = Math.random(); // phase
    anoxicSeeds[i * 4 + 1] = isOverflowStream ? Math.random() : 0.25 + Math.random() * 0.7; // radial track or jitter
    anoxicSeeds[i * 4 + 2] = 0.08 + Math.random() * 0.84; // vertical depth ratio
    anoxicSeeds[i * 4 + 3] = isOverflowStream ? 0.16 + Math.random() * 0.1 : 0.14 + Math.random() * 0.14; // speed

    tmpColor
      .setHex(isOverflowStream ? 0x38bdf8 : i % 3 === 0 ? 0x99f6e4 : 0x5eead4)
      .offsetHSL(0, 0, (Math.random() - 0.5) * 0.07);
    anoxicColors[i * 3 + 0] = tmpColor.r;
    anoxicColors[i * 3 + 1] = tmpColor.g;
    anoxicColors[i * 3 + 2] = tmpColor.b;
  }

  const anoxicGeo = new THREE.BufferGeometry();
  anoxicGeo.setAttribute('position', new THREE.BufferAttribute(anoxicPositions, 3));
  anoxicGeo.setAttribute('color', new THREE.BufferAttribute(anoxicColors, 3));
  anoxicGeo.setAttribute('aSeed', new THREE.BufferAttribute(anoxicSeeds, 4));
  anoxicGeo.setAttribute('aMode', new THREE.BufferAttribute(anoxicModes, 1));

  const anoxicMat = new THREE.PointsMaterial({
    size: 0.115,
    map: particleSpriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  anoxicMat.customProgramCacheKey = () => 'wwtp-anoxic-particles-v2';
  anoxicMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = aeroUniforms.uTime;
    shader.uniforms.uMixerPhase = aeroUniforms.uMixerPhase;
    shader.uniforms.uMixerActivity = aeroUniforms.uMixerActivity;
    shader.uniforms.uT03FlowPhase = aeroUniforms.uT03FlowPhase;
    shader.uniforms.uT03FlowActivity = aeroUniforms.uT03FlowActivity;
    shader.uniforms.uTopY = aeroUniforms.uTopY;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uTime;
        uniform float uMixerPhase;
        uniform float uMixerActivity;
        uniform float uT03FlowPhase;
        uniform float uT03FlowActivity;
        uniform vec3 uTopY;
        attribute vec4 aSeed;
        attribute float aMode;
        varying float vParticleAlpha;
        varying float vPointScale;
        `
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        float floorY = ${TANK_FLOOR_Y.toFixed(2)} + 0.18;
        float topY = uTopY.z - 0.1;
        if (aMode < 0.5) {
          // MX03 twin-mixer elliptical racetrack & helical suspension inside T03 (responds to MX03 speed & reversal)
          float ang = (aSeed.x + uMixerPhase * aSeed.w) * 6.2831853;
          float rx = 0.78 * aSeed.y;
          float rz = 1.82 * aSeed.y;
          float act = clamp(uMixerActivity, 0.0, 2.0);
          float swirlAmp = 0.25 + 0.75 * smoothstep(0.0, 0.4, act);
          transformed.x = position.x + cos(ang) * rx + sin(ang * 2.0 + uMixerPhase * 1.3) * 0.08 * swirlAmp;
          transformed.z = position.z + sin(ang) * rz;
          float hWave = 0.5 + 0.5 * sin(ang * 2.0 + aSeed.z * 6.2831 + uMixerPhase * 1.4);
          transformed.y = mix(floorY, topY, mix(aSeed.z, hWave, 0.35 * swirlAmp));
          vParticleAlpha = mix(0.28, 0.82 + 0.18 * sin(uTime * 2.5 + aSeed.x * 6.2831), smoothstep(0.0, 0.35, act));
          vPointScale = (0.72 + 0.34 * sin(ang + aSeed.z * 3.1415)) * (0.85 + 0.2 * clamp(act, 0.0, 1.8));
        } else {
          // Directed hydraulic stream from North/RAS inlets toward T03 -> T04 overflow (3.55, -0.82, 0.85)
          float p = fract(aSeed.x + uT03FlowPhase * aSeed.w);
          float flowAct = smoothstep(0.02, 0.25, uT03FlowActivity);
          float startX = 4.15 + (aSeed.y - 0.5) * 0.7;
          float startZ = -1.55 + (aSeed.z - 0.5) * 0.4;
          float midX = 4.95;
          float midZ = -0.15;
          float endX = 3.58;
          float endZ = 0.85 + (aSeed.y - 0.5) * 0.18;
          float inv = 1.0 - p;
          transformed.x = inv * inv * startX + 2.0 * inv * p * midX + p * p * endX;
          transformed.z = inv * inv * startZ + 2.0 * inv * p * midZ + p * p * endZ;
          float arcY = mix(topY - 0.35, topY - 0.04, p) + sin(p * 12.56 + uT03FlowPhase * 2.0) * 0.14;
          transformed.y = clamp(arcY, floorY, topY);
          vParticleAlpha = flowAct * smoothstep(0.0, 0.15, p) * (1.0 - smoothstep(0.82, 1.0, p));
          vPointScale = (0.85 + 0.4 * sin(p * 3.14159)) * (0.65 + 0.45 * flowAct);
        }
        `
      )
      .replace(
        'gl_PointSize = size;',
        'gl_PointSize = size * vPointScale;'
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying float vParticleAlpha;
        `
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        diffuseColor.a *= vParticleAlpha;
        `
      );
  };

  const anoxicPoints = new THREE.Points(anoxicGeo, anoxicMat);
  anoxicPoints.frustumCulled = false;
  anoxicPoints.renderOrder = 5;
  simulationGroup.add(anoxicPoints);

  // 7h. GLSL Water-Shader Fine Micro-Bubble Plume (T02 & T04 Aerobic 1x/3x Turbo + T03 Anoxic, bottom-to-surface)
  const aeroMicroPerDiffuser = 300; // 100 baseline (1x) + 200 peak boost (3x total = 6,000 aerobic micro-bubbles!)
  const anoxicMicroCount = 750;     // 750 fine rising bubbles distributed across T03 Anoxic floor
  const microCount = aerationDiffusers.length * aeroMicroPerDiffuser + anoxicMicroCount;
  const microPositions = new Float32Array(microCount * 3);
  const microColors = new Float32Array(microCount * 3);
  const microSeeds = new Float32Array(microCount * 4);
  const microTankIndices = new Float32Array(microCount);
  const microSizeFactors = new Float32Array(microCount);
  const microDensityTiers = new Float32Array(microCount);

  const aeroTotalMicro = aerationDiffusers.length * aeroMicroPerDiffuser;
  for (let i = 0; i < microCount; i++) {
    if (i < aeroTotalMicro) {
      const dIdx = Math.floor(i / aeroMicroPerDiffuser);
      const origin = aerationDiffusers[dIdx];
      const isT04 = origin.z > 0;
      const rInit = Math.random() * 0.16;
      const aInit = Math.random() * Math.PI * 2;
      microPositions[i * 3 + 0] = origin.x + Math.cos(aInit) * rInit;
      microPositions[i * 3 + 1] = origin.y + 0.02;
      microPositions[i * 3 + 2] = origin.z + Math.sin(aInit) * rInit;

      microSeeds[i * 4 + 0] = Math.random(); // phase
      microSeeds[i * 4 + 1] = Math.random() * Math.PI * 2; // helical angle
      microSeeds[i * 4 + 2] = 0.06 + Math.random() * 0.24; // plume flare spread
      microSeeds[i * 4 + 3] = 0.28 + Math.random() * 0.28; // rise speed
      microTankIndices[i] = isT04 ? 1.0 : 0.0;
      microSizeFactors[i] = 0.68 + Math.random() * 0.65;
      microDensityTiers[i] = i % 3 === 0 ? 0.0 : 1.0; // 1/3 at 1x, 3/3 = 3x during Turbo Aeration!

      tmpColor.setHex(isT04 ? 0xdbeafe : 0xe0f2fe).offsetHSL(0, 0, (Math.random() - 0.5) * 0.05);
    } else {
      // T03 Anoxic tank bottom micro-bubble release (concentrated near MX03 circulation zones + floor grid)
      const localIdx = i - aeroTotalMicro;
      const cluster = localIdx % 3;
      let bx: number;
      let bz: number;
      if (cluster === 0) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 0.12 + Math.random() * 0.72;
        bx = 5.0 + Math.cos(ang) * rad * 0.65;
        bz = -1.35 + Math.sin(ang) * rad;
      } else if (cluster === 1) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 0.12 + Math.random() * 0.72;
        bx = 4.0 + Math.cos(ang) * rad * 0.65;
        bz = 1.35 + Math.sin(ang) * rad;
      } else {
        bx = THREE.MathUtils.lerp(t03Spec.xMin + 0.18, t03Spec.xMax - 0.18, Math.random());
        bz = THREE.MathUtils.lerp(t03Spec.zMin + 0.2, t03Spec.zMax - 0.2, Math.random());
      }
      microPositions[i * 3 + 0] = bx;
      microPositions[i * 3 + 1] = TANK_FLOOR_Y + 0.12;
      microPositions[i * 3 + 2] = bz;

      microSeeds[i * 4 + 0] = Math.random(); // phase
      microSeeds[i * 4 + 1] = Math.random() * Math.PI * 2; // helical angle
      microSeeds[i * 4 + 2] = 0.05 + Math.random() * 0.18; // gentle spiral wobble
      microSeeds[i * 4 + 3] = 0.18 + Math.random() * 0.2; // calmer rise in anoxic tank
      microTankIndices[i] = 2.0;
      microSizeFactors[i] = 0.58 + Math.random() * 0.58;
      microDensityTiers[i] = 0.0;

      tmpColor.setHex(0xccfbf1).offsetHSL(0, 0, (Math.random() - 0.5) * 0.05);
    }

    microColors[i * 3 + 0] = tmpColor.r;
    microColors[i * 3 + 1] = tmpColor.g;
    microColors[i * 3 + 2] = tmpColor.b;
  }

  const microGeo = new THREE.BufferGeometry();
  microGeo.setAttribute('position', new THREE.BufferAttribute(microPositions, 3));
  microGeo.setAttribute('color', new THREE.BufferAttribute(microColors, 3));
  microGeo.setAttribute('aSeed', new THREE.BufferAttribute(microSeeds, 4));
  microGeo.setAttribute('aTankIndex', new THREE.BufferAttribute(microTankIndices, 1));
  microGeo.setAttribute('aSizeFactor', new THREE.BufferAttribute(microSizeFactors, 1));
  microGeo.setAttribute('aDensityTier', new THREE.BufferAttribute(microDensityTiers, 1));

  const microMat = new THREE.PointsMaterial({
    size: 0.068,
    vertexColors: true,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    blending: THREE.NormalBlending,
    sizeAttenuation: true,
  });
  microMat.customProgramCacheKey = () => 'wwtp-water-microbubbles-v2';
  microMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = aeroUniforms.uTime;
    shader.uniforms.uAeroPhase = aeroUniforms.uAeroPhase;
    shader.uniforms.uSimActive = aeroUniforms.uSimActive;
    shader.uniforms.uAerationBoost = aeroUniforms.uAerationBoost;
    shader.uniforms.uTopY = aeroUniforms.uTopY;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uTime;
        uniform float uAeroPhase;
        uniform float uSimActive;
        uniform float uAerationBoost;
        uniform vec3 uTopY;
        attribute vec4 aSeed;
        attribute float aTankIndex;
        attribute float aSizeFactor;
        attribute float aDensityTier;
        varying float vBubbleAlpha;
        varying float vHeightRatio;
        varying float vBubblePhase;
        varying float vPointScale;
        `
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        float isAerobic = aTankIndex < 1.5 ? 1.0 : 0.0;
        float tierAlpha = aDensityTier < 0.5 ? 1.0 : smoothstep(0.0, 0.25, uAerationBoost);
        float tClock = isAerobic > 0.5 ? uAeroPhase : uTime;
        float p = fract(aSeed.x + tClock * aSeed.w);
        float topY = (aTankIndex < 0.5 ? uTopY.x : (aTankIndex < 1.5 ? uTopY.y : uTopY.z)) - 0.02;
        float spiralFreq = aTankIndex > 1.5 ? 10.5 : 8.5;
        float spiral = aSeed.y + p * spiralFreq + tClock * (aTankIndex > 1.5 ? 2.1 : 3.2);
        float flare = 0.25 + pow(p, 1.25) * (1.45 + isAerobic * uAerationBoost * 0.3);
        float swirlR = aSeed.z * flare;
        transformed.x += cos(spiral) * swirlR + sin(tClock * 3.1 + aSeed.y) * 0.022;
        transformed.z += sin(spiral) * swirlR + cos(tClock * 2.7 + aSeed.y) * 0.022;
        // Buoyant acceleration upward from tank bottom to dynamic water surface
        transformed.y = mix(position.y, topY, pow(p, 0.92));
        // Subtle convective drift near water surface
        float surfRoll = smoothstep(0.76, 1.0, p);
        transformed.x += cos(aSeed.y) * surfRoll * (0.1 + isAerobic * uAerationBoost * 0.08);
        transformed.z += sin(aSeed.y) * surfRoll * (0.1 + isAerobic * uAerationBoost * 0.08);
        vHeightRatio = p;
        vBubblePhase = aSeed.x;
        vBubbleAlpha = uSimActive * tierAlpha * smoothstep(0.0, 0.08, p) * (1.0 - smoothstep(0.88, 1.0, p));
        vPointScale = tierAlpha > 0.005 ? aSizeFactor * (0.68 + p * 0.55) * (1.0 + isAerobic * uAerationBoost * 0.14) : 0.0;
        `
      )
      .replace(
        'gl_PointSize = size;',
        'gl_PointSize = size * vPointScale;'
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uTime;
        varying float vBubbleAlpha;
        varying float vHeightRatio;
        varying float vBubblePhase;
        `
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        vec2 bUv = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(bUv, bUv);
        if (r2 > 1.0) discard;
        float r = sqrt(r2);
        float nz = sqrt(max(0.0, 1.0 - r2));
        float fresnel = pow(1.0 - nz, 2.0);
        vec2 glintDelta = bUv - vec2(-0.34, -0.34);
        float glint = exp(-dot(glintDelta, glintDelta) * 18.0);
        float shimmer = 0.88 + 0.12 * sin(uTime * 5.8 + vBubblePhase * 28.0);
        vec3 rimCol = mix(vec3(0.58, 0.9, 1.0), vec3(1.0, 1.0, 1.0), clamp(fresnel * 0.85 + glint, 0.0, 1.0));
        vec3 bodyCol = mix(diffuseColor.rgb, vec3(0.92, 0.99, 1.0), 0.25 + vHeightRatio * 0.5);
        diffuseColor.rgb = mix(bodyCol, rimCol, clamp(fresnel * 0.88 + glint, 0.0, 1.0)) * shimmer;
        float bubbleShapeAlpha = (0.3 + fresnel * 0.7 + glint * 0.65) * smoothstep(1.0, 0.72, r);
        diffuseColor.a *= clamp(bubbleShapeAlpha, 0.0, 1.0) * vBubbleAlpha;
        `
      );
  };

  const microBubblePoints = new THREE.Points(microGeo, microMat);
  microBubblePoints.frustumCulled = false;
  microBubblePoints.renderOrder = 6;
  simulationGroup.add(microBubblePoints);

  // 7i. Inter-Tank Hydraulic Flow Particle Paths (T01 -> T02 -> T03 -> T04 -> T05 -> T07A, NO3, RAS/WAS, Bypass & Backwash)
  interface HydraulicPathSpec {
    curve: THREE.Curve<THREE.Vector3>;
    colorHex: number;
    speed: number;
    trains: number;
    tubeRadius: number;
    circuit: FlowCircuitKey;
    dormantHide?: boolean;
  }

  const hydraulicPathsGroup = new THREE.Group();
  hydraulicPathsGroup.name = 'HydraulicFlowParticlePaths';
  simulationGroup.add(hydraulicPathsGroup);

  const makeSmoothHydraulicCurve = (pts: [number, number, number][]) =>
    new THREE.CatmullRomCurve3(
      pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      'catmullrom',
      0.35
    );

  const wasHydraulicCurve = makeSmoothHydraulicCurve([
    [-0.3, -3.42, 1.1],
    [-0.3, -0.36, 1.1],
    [-0.3, -0.36, 0.25],
    [-1.45, -0.36, 0.25],
    [-2.15, -0.36, 0.25],
    [-2.15, -1.05, 0.25],
    [-2.42, -1.85, 0.65],
  ]);

  const wp01bBypassHydraulicCurve = makeSmoothHydraulicCurve([
    [-4.6, -3.15, -1.25],
    [-4.6, -0.65, -1.25],
    [-4.1, -0.65, -1.25],
    [-4.1, -3.28, -1.25],
    [-4.35, -2.65, -1.62],
    [-4.75, -2.35, -1.42],
  ]);

  const hydraulicPaths: HydraulicPathSpec[] = [
    // 0. T01-A -> T01-B (Anaerobic compartments via 3x D114 partition ports)
    {
      curve: makeSmoothHydraulicCurve([
        [-5.15, -1.62, 1.65],
        [-4.85, -2.55, 1.05],
        [-4.6, -2.05, 0.35],
        [-4.6, -2.05, -0.35],
        [-4.55, -2.45, -1.15],
      ]),
      colorHex: 0xfbbf24,
      speed: 0.24,
      trains: 6,
      tubeRadius: 0.012,
      circuit: 't01_ab',
    },
    // 1. T01-B -> FLOWTECH R250 -> T02 Equalization Tank (longitudinal sweep toward WP02)
    {
      curve: makeSmoothHydraulicCurve([
        [-4.6, -3.15, -1.25],
        [-4.6, -0.36, -1.65],
        [-4.45, -0.36, -2.48],
        [-1.05, -0.36, -2.48],
        [-0.85, -0.58, -1.65],
        [-0.45, -1.52, -1.28],
        [0.65, -1.72, -1.05],
        [1.75, -1.62, -1.25],
        [2.68, -2.25, -1.55],
      ]),
      colorHex: 0xf59e0b,
      speed: 0.2,
      trains: 9,
      tubeRadius: 0.014,
      circuit: 'wp01b',
    },
    // 2. T02 Equalization -> T03 Anoxic Tank (WP02 transfer & S-curve sweep past MX03 mixers)
    {
      curve: makeSmoothHydraulicCurve([
        [2.72, -3.05, -1.55],
        [2.72, -0.45, -1.55],
        [3.95, -0.45, -1.55],
        [3.95, -0.92, -1.55],
        [4.78, -1.32, -0.92],
        [4.82, -1.48, -0.05],
        [4.22, -1.22, 0.72],
        [3.85, -0.84, 0.85],
      ]),
      colorHex: 0x2dd4bf,
      speed: 0.24,
      trains: 10,
      tubeRadius: 0.015,
      circuit: 'wp02',
    },
    // 3. T02 -> T03 Mid-compartment hydraulic bridge (slotted weir connection)
    {
      curve: makeSmoothHydraulicCurve([
        [1.95, -1.38, -0.82],
        [2.85, -0.88, -0.72],
        [3.12, -0.72, -0.7],
        [3.68, -0.72, -0.7],
        [4.35, -1.18, -0.42],
      ]),
      colorHex: 0x5eead4,
      speed: 0.28,
      trains: 5,
      tubeRadius: 0.011,
      circuit: 'wp02',
    },
    // 4. T03 Anoxic -> T04 Aerobic MBBR (Updated 12.11 gravity overflow & sweep to T05 weir)
    {
      curve: makeSmoothHydraulicCurve([
        [4.12, -1.12, 0.85],
        [3.85, -0.82, 0.85],
        [3.4, -0.82, 0.85],
        [3.08, -0.82, 0.85],
        [2.82, -1.35, 0.96],
        [2.18, -1.65, 1.16],
        [1.58, -1.42, 1.12],
        [1.12, -0.88, 1.1],
      ]),
      colorHex: 0x7dd3fc,
      speed: 0.27,
      trains: 10,
      tubeRadius: 0.015,
      circuit: 't03_t04',
    },
    // 5. T04 MBBR -> T03 Anoxic (Internal Nitrate Recycle 3.0 m3/h — supports boost, stop & reverse)
    {
      curve: makeSmoothHydraulicCurve([
        [1.45, -3.05, 0.65],
        [1.45, -0.42, 0.65],
        [4.15, -0.42, 0.65],
        [4.15, -0.95, 0.65],
        [4.42, -1.35, 0.22],
      ]),
      colorHex: 0xa78bfa,
      speed: 0.25,
      trains: 7,
      tubeRadius: 0.012,
      circuit: 'wp04_nitrate',
    },
    // 6. T04 MBBR -> T05 Clarifier -> T07A Buffer
    {
      curve: makeSmoothHydraulicCurve([
        [1.12, -0.87, 1.1],
        [0.8, -0.87, 1.1],
        [-0.3, -0.87, 1.1],
        [-0.3, -1.45, 1.1],
        [-0.78, -1.24, 0.64],
        [-1.18, -0.96, 0.28],
        [-2.85, -0.96, -0.22],
        [-2.85, -1.38, -0.55],
      ]),
      colorHex: 0x22d3ee,
      speed: 0.23,
      trains: 10,
      tubeRadius: 0.014,
      circuit: 't04_t05',
    },
    // 7. T05 Clarifier -> T03 Anoxic (Return Activated Sludge RAS)
    {
      curve: makeSmoothHydraulicCurve([
        [-0.3, -3.42, 1.1],
        [-0.3, -0.44, 0.32],
        [1.65, -0.44, 0.32],
        [3.92, -0.44, 0.32],
        [4.15, -1.12, 0.15],
        [4.55, -1.65, -0.35],
      ]),
      colorHex: 0xd97706,
      speed: 0.22,
      trains: 7,
      tubeRadius: 0.012,
      circuit: 'wp05_ras',
      dormantHide: true,
    },
    // 8. T05 Clarifier -> T06 Sludge Digestion Tank (Excess Sludge Waste WAS — activates when WP05 = WAS / Both)
    {
      curve: wasHydraulicCurve,
      colorHex: 0xea580c,
      speed: 0.25,
      trains: 7,
      tubeRadius: 0.013,
      circuit: 'wp05_was',
      dormantHide: true,
    },
    // 9. T01-B DN34 Hydraulic Bypass Mixing Loop (surges when WP01B = Bypass)
    {
      curve: wp01bBypassHydraulicCurve,
      colorHex: 0xfbbf24,
      speed: 0.32,
      trains: 5,
      tubeRadius: 0.011,
      circuit: 'wp01b_bypass',
      dormantHide: true,
    },
    // 10. FT07 Pressure Filter Backwash Return -> Exposed Wall Line -> Trench -> T01-B (activates when FP07A = Backwash)
    {
      curve: backwashCurve,
      colorHex: 0xf97316,
      speed: 0.24,
      trains: 9,
      tubeRadius: 0.014,
      circuit: 'fp07_backwash',
      dormantHide: true,
    },
  ];

  const hydraulicTubeGeos: THREE.TubeGeometry[] = [];
  const hydraulicTubeMats: THREE.MeshBasicMaterial[] = [];
  hydraulicPaths.forEach((hp) => {
    const tubeGeo = new THREE.TubeGeometry(hp.curve, 64, hp.tubeRadius, 6, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: hp.colorHex,
      transparent: true,
      opacity: hp.dormantHide ? 0.0 : 0.36,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    tubeMesh.renderOrder = 7;
    hydraulicPathsGroup.add(tubeMesh);
    hydraulicTubeGeos.push(tubeGeo);
    hydraulicTubeMats.push(tubeMat);
  });

  const beadsPerTrain = 4;
  const totalCometInstances = hydraulicPaths.reduce((acc, p) => acc + p.trains * beadsPerTrain, 0);
  const cometGeo = new THREE.ConeGeometry(0.038, 0.15, 8);
  cometGeo.rotateX(Math.PI / 2); // Point cone tip along +Z for tangent alignment
  const cometMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const cometInstanced = new THREE.InstancedMesh(cometGeo, cometMat, totalCometInstances);
  cometInstanced.frustumCulled = false;
  cometInstanced.renderOrder = 8;

  let cIdx = 0;
  hydraulicPaths.forEach((hp) => {
    for (let tr = 0; tr < hp.trains; tr++) {
      for (let b = 0; b < beadsPerTrain; b++) {
        tmpColor.setHex(hp.colorHex);
        if (b === 0) {
          tmpColor.lerp(new THREE.Color(0xffffff), 0.35);
        } else {
          tmpColor.multiplyScalar(1 - b * 0.18);
        }
        cometInstanced.setColorAt(cIdx, tmpColor);
        cIdx++;
      }
    }
  });
  if (cometInstanced.instanceColor) cometInstanced.instanceColor.needsUpdate = true;
  hydraulicPathsGroup.add(cometInstanced);

  // 7j. High-Density Inter-Basin Wastewater Flow Particle System (T01 -> T02 -> T03 -> T04 -> T05 -> T07A + NO3, RAS/WAS, Bypass & Backwash)
  // Pre-baked curve frame LUT (64 samples/stream) enables 1,700+ swirling droplets at 60fps with zero GC allocations.
  interface FlowStreamSpec {
    curve: THREE.Curve<THREE.Vector3>;
    startHex: number;
    endHex: number;
    speed: number;
    count: number;
    radiusMin: number;
    radiusMax: number;
    swirlTurns: number;
    circuit: FlowCircuitKey;
    dormantHide?: boolean;
  }

  const flowStreams: FlowStreamSpec[] = [
    // 0. T01-B -> T02 Equalization inlet sweep
    {
      curve: hydraulicPaths[1].curve,
      startHex: 0xd97706,
      endHex: 0xf59e0b,
      speed: 0.21,
      count: 150,
      radiusMin: 0.018,
      radiusMax: 0.095,
      swirlTurns: 2.2,
      circuit: 'wp01b',
    },
    // 1. T02 Equalization -> T03 Anoxic (WP02 transfer + MX03 mixing corridor)
    {
      curve: hydraulicPaths[2].curve,
      startHex: 0xf59e0b,
      endHex: 0x14b8a6,
      speed: 0.24,
      count: 240,
      radiusMin: 0.02,
      radiusMax: 0.115,
      swirlTurns: 3.0,
      circuit: 'wp02',
    },
    // 2. T02 -> T03 Submerged slotted overflow bridge
    {
      curve: hydraulicPaths[3].curve,
      startHex: 0xfbbf24,
      endHex: 0x2dd4bf,
      speed: 0.28,
      count: 120,
      radiusMin: 0.016,
      radiusMax: 0.085,
      swirlTurns: 2.0,
      circuit: 'wp02',
    },
    // 3. T03 Anoxic -> T04 Aerobic MBBR (Updated 12.11 gravity overflow, no WP03)
    {
      curve: hydraulicPaths[4].curve,
      startHex: 0x14b8a6,
      endHex: 0x38bdf8,
      speed: 0.27,
      count: 240,
      radiusMin: 0.02,
      radiusMax: 0.12,
      swirlTurns: 3.2,
      circuit: 't03_t04',
    },
    // 4. T04 MBBR -> T03 Anoxic (Internal Nitrate Recycle 3.0 m3/h)
    {
      curve: hydraulicPaths[5].curve,
      startHex: 0x8b5cf6,
      endHex: 0xa78bfa,
      speed: 0.26,
      count: 180,
      radiusMin: 0.015,
      radiusMax: 0.075,
      swirlTurns: 2.4,
      circuit: 'wp04_nitrate',
    },
    // 5. T04 MBBR -> T05 Clarifier center stilling well & radial rise to V-notch weir
    {
      curve: makeSmoothHydraulicCurve([
        [1.12, -0.87, 1.1],
        [0.8, -0.87, 1.1],
        [-0.3, -0.87, 1.1],
        [-0.3, -1.82, 1.1],
        [-0.3, -2.15, 1.1],
        [-0.65, -1.62, 0.85],
        [-0.95, -1.06, 0.55],
      ]),
      startHex: 0x38bdf8,
      endHex: 0x22d3ee,
      speed: 0.23,
      count: 210,
      radiusMin: 0.02,
      radiusMax: 0.11,
      swirlTurns: 2.8,
      circuit: 't04_t05',
    },
    // 6. T05 Clarifier hopper -> T03 Anoxic (Return Activated Sludge RAS 3.0 m3/h)
    {
      curve: hydraulicPaths[7].curve,
      startHex: 0xb45309,
      endHex: 0xf59e0b,
      speed: 0.22,
      count: 130,
      radiusMin: 0.014,
      radiusMax: 0.068,
      swirlTurns: 2.1,
      circuit: 'wp05_ras',
      dormantHide: true,
    },
    // 7. T05 Clarifier launder -> T07A Intermediate Buffer Tank
    {
      curve: makeSmoothHydraulicCurve([
        [-0.95, -1.04, 0.52],
        [-1.35, -0.98, 0.12],
        [-2.2, -0.98, -0.15],
        [-2.85, -0.98, -0.32],
        [-2.98, -1.48, -0.85],
        [-3.02, -1.82, -1.45],
      ]),
      startHex: 0x06b6d4,
      endHex: 0x7dd3fc,
      speed: 0.25,
      count: 130,
      radiusMin: 0.016,
      radiusMax: 0.088,
      swirlTurns: 2.2,
      circuit: 't05_t07a',
    },
    // 8. T05 Clarifier hopper -> T06 Sludge Digestion Tank (Excess Sludge Waste WAS)
    {
      curve: wasHydraulicCurve,
      startHex: 0xc2410c,
      endHex: 0xfb923c,
      speed: 0.25,
      count: 120,
      radiusMin: 0.015,
      radiusMax: 0.078,
      swirlTurns: 2.2,
      circuit: 'wp05_was',
      dormantHide: true,
    },
    // 9. T01-B DN34 Bypass Hydraulic Mixing Jet Loop
    {
      curve: wp01bBypassHydraulicCurve,
      startHex: 0xd97706,
      endHex: 0xfde047,
      speed: 0.34,
      count: 90,
      radiusMin: 0.016,
      radiusMax: 0.095,
      swirlTurns: 2.8,
      circuit: 'wp01b_bypass',
      dormantHide: true,
    },
    // 10. FT07 Pressure Filter Backwash Return -> T01-B
    {
      curve: backwashCurve,
      startHex: 0xb45309,
      endHex: 0xf97316,
      speed: 0.24,
      count: 120,
      radiusMin: 0.014,
      radiusMax: 0.06,
      swirlTurns: 2.0,
      circuit: 'fp07_backwash',
      dormantHide: true,
    },
  ];

  const LUT_SAMPLES = 64;
  interface BakedStreamLUT {
    data: Float32Array; // LUT_SAMPLES * 9: px, py, pz, nx, ny, nz, bx, by, bz
    startColor: THREE.Color;
    endColor: THREE.Color;
    speed: number;
    swirlTurns: number;
    circuitIdx: number;
    dormantHide: boolean;
  }

  const _lutPos = new THREE.Vector3();
  const _lutTan = new THREE.Vector3();
  const _lutNorm = new THREE.Vector3();
  const _lutBinorm = new THREE.Vector3();
  const _refUp = new THREE.Vector3(0, 1, 0);
  const _refAlt = new THREE.Vector3(1, 0, 0);

  const bakedStreams: BakedStreamLUT[] = flowStreams.map((stream) => {
    const data = new Float32Array(LUT_SAMPLES * 9);
    for (let s = 0; s < LUT_SAMPLES; s++) {
      const u = s / (LUT_SAMPLES - 1);
      stream.curve.getPointAt(u, _lutPos);
      stream.curve.getTangentAt(u, _lutTan).normalize();
      const ref = Math.abs(_lutTan.y) > 0.92 ? _refAlt : _refUp;
      _lutNorm.crossVectors(_lutTan, ref).normalize();
      _lutBinorm.crossVectors(_lutTan, _lutNorm).normalize();
      const base = s * 9;
      data[base + 0] = _lutPos.x;
      data[base + 1] = _lutPos.y;
      data[base + 2] = _lutPos.z;
      data[base + 3] = _lutNorm.x;
      data[base + 4] = _lutNorm.y;
      data[base + 5] = _lutNorm.z;
      data[base + 6] = _lutBinorm.x;
      data[base + 7] = _lutBinorm.y;
      data[base + 8] = _lutBinorm.z;
    }
    return {
      data,
      startColor: new THREE.Color(stream.startHex),
      endColor: new THREE.Color(stream.endHex),
      speed: stream.speed,
      swirlTurns: stream.swirlTurns,
      circuitIdx: CIRCUIT_INDEX[stream.circuit],
      dormantHide: Boolean(stream.dormantHide),
    };
  });

  const totalFlowParticles = flowStreams.reduce((acc, s) => acc + s.count, 0);
  const flowPositions = new Float32Array(totalFlowParticles * 3);
  const flowColors = new Float32Array(totalFlowParticles * 3);
  const flowAlphas = new Float32Array(totalFlowParticles);
  const flowSizes = new Float32Array(totalFlowParticles);

  // Per-particle immutable metadata packed into typed arrays for cache-friendly CPU advection
  const fpStreamIdx = new Uint8Array(totalFlowParticles);
  const fpPhase = new Float32Array(totalFlowParticles);
  const fpRadius = new Float32Array(totalFlowParticles);
  const fpAngle = new Float32Array(totalFlowParticles);
  const fpSpeedJitter = new Float32Array(totalFlowParticles);

  let fpCursor = 0;
  flowStreams.forEach((stream, sIdx) => {
    for (let j = 0; j < stream.count; j++) {
      fpStreamIdx[fpCursor] = sIdx;
      // Stratified phase + slight jitter prevents clumping along curves
      fpPhase[fpCursor] = (j + Math.random() * 0.85) / stream.count;
      fpRadius[fpCursor] = THREE.MathUtils.lerp(stream.radiusMin, stream.radiusMax, Math.random());
      fpAngle[fpCursor] = Math.random() * Math.PI * 2;
      fpSpeedJitter[fpCursor] = 0.86 + Math.random() * 0.28;
      flowSizes[fpCursor] = 0.72 + Math.random() * 0.78;
      fpCursor++;
    }
  });

  const flowParticleGeo = new THREE.BufferGeometry();
  const flowPosAttr = new THREE.BufferAttribute(flowPositions, 3);
  flowPosAttr.setUsage(THREE.DynamicDrawUsage);
  const flowColAttr = new THREE.BufferAttribute(flowColors, 3);
  flowColAttr.setUsage(THREE.DynamicDrawUsage);
  const flowAlphaAttr = new THREE.BufferAttribute(flowAlphas, 1);
  flowAlphaAttr.setUsage(THREE.DynamicDrawUsage);

  flowParticleGeo.setAttribute('position', flowPosAttr);
  flowParticleGeo.setAttribute('color', flowColAttr);
  flowParticleGeo.setAttribute('aAlpha', flowAlphaAttr);
  flowParticleGeo.setAttribute('aSize', new THREE.BufferAttribute(flowSizes, 1));

  const flowParticleUniforms = {
    uTime: { value: 0 },
    uSimActive: { value: 1.0 },
    uFlowSpeed: { value: 1.0 },
    uIsDark: { value: 0.0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
  };

  const flowParticleMat = new THREE.ShaderMaterial({
    uniforms: flowParticleUniforms,
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      attribute float aSize;
      uniform float uFlowSpeed;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = color;
        vAlpha = aAlpha;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float speedScale = 0.92 + clamp(uFlowSpeed, 0.2, 3.0) * 0.14;
        float dist = max(1.2, -mvPosition.z);
        gl_PointSize = clamp((105.0 * aSize * speedScale * uPixelRatio) / dist, 2.5, 22.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSimActive;
      uniform float uFlowSpeed;
      uniform float uIsDark;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(uv, uv);
        if (r2 > 1.0) discard;
        float r = sqrt(r2);
        // Crisp glowing fluid droplet with specular core highlight
        float core = exp(-r2 * 4.2);
        float halo = smoothstep(1.0, 0.18, r);
        vec2 glintOff = uv - vec2(-0.28, -0.28);
        float glint = exp(-dot(glintOff, glintOff) * 14.0) * 0.55;
        float speedGlow = 0.88 + clamp(uFlowSpeed, 0.2, 3.0) * 0.12;
        vec3 baseCol = mix(vColor * 0.82, vColor * 1.18, uIsDark);
        vec3 finalCol = mix(baseCol, vec3(1.0), clamp(core * 0.58 + glint, 0.0, 0.88)) * speedGlow;
        float alpha = (halo * 0.72 + core * 0.35) * vAlpha * uSimActive;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.96));
      }
    `,
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    blending: THREE.NormalBlending,
  });

  const interBasinFlowPoints = new THREE.Points(flowParticleGeo, flowParticleMat);
  interBasinFlowPoints.name = 'InterBasinWastewaterParticles';
  interBasinFlowPoints.frustumCulled = false;
  interBasinFlowPoints.renderOrder = 9;
  hydraulicPathsGroup.add(interBasinFlowPoints);

  let flowParticlesUserVisible = true;
  let simCurrentlyActive = true;

  // Pump-state-driven hydraulic circuit kinematics (smooth damped velocities + continuous accumulated phases, zero GC)
  let activePumpStates: PumpOperationState = { ...DEFAULT_PUMP_STATES };
  const circuitTargetVel = new Float32Array(CIRCUIT_COUNT);
  const circuitVel = new Float32Array(CIRCUIT_COUNT);
  const circuitPhase = new Float32Array(CIRCUIT_COUNT);
  let mx03TargetVel = getMx03TargetVelocity(DEFAULT_PUMP_STATES.mx03);
  let mx03Vel = mx03TargetVel;
  let mx03Phase = 0;

  const computeCircuitTargets = (states: PumpOperationState) => {
    const wp01bFwd =
      states.wp01b === 'boost'
        ? 1.85
        : states.wp01b === 'normal'
          ? 1.0
          : states.wp01b === 'bypass'
            ? 0.12
            : 0.0;
    const wp01bBypass =
      states.wp01b === 'bypass'
        ? 1.95
        : states.wp01b === 'boost'
          ? 0.45
          : states.wp01b === 'normal'
            ? 0.3
            : 0.0;
    const wp02Fwd =
      states.wp02 === 'boost' ? 1.85 : states.wp02 === 'normal' ? 1.0 : 0.0;
    const wp04Vel =
      states.wp04 === 'boost'
        ? 1.9
        : states.wp04 === 'normal'
          ? 1.0
          : states.wp04 === 'reverse'
            ? -1.25
            : 0.0;
    const rasVel =
      states.wp05 === 'both' ? 1.25 : states.wp05 === 'ras' ? 1.0 : 0.0;
    const wasVel =
      states.wp05 === 'was' ? 1.65 : states.wp05 === 'both' ? 1.15 : 0.0;
    const fpSuction =
      states.fp07a === 'backwash' ? 1.65 : states.fp07a === 'filter' ? 1.0 : 0.0;
    const fpFilter = states.fp07a === 'filter' ? 1.0 : 0.0;
    const fpBackwash = states.fp07a === 'backwash' ? 1.75 : 0.0;

    // Gravity-coupled T03->T04 overflow scales with actual inflows (WP02 + NO3 recycle + RAS)
    const t03InflowSum =
      wp02Fwd * 0.52 + Math.max(-0.25, wp04Vel * 0.3) + rasVel * 0.22;
    const t03ToT04Vel = Math.max(0.0, t03InflowSum);

    // Clarifier & intermediate tank cascade follows forward throughput WP02 (minimal trickle when WP02 stops)
    const t04ToT05Vel = wp02Fwd > 0.01 ? wp02Fwd : 0.0;
    const t05ToT07aVel = wp02Fwd > 0.01 ? wp02Fwd * 0.96 : 0.0;

    circuitTargetVel[CIRCUIT_INDEX.inlet] =
      states.wp01b === 'off' ? 0.32 : states.wp01b === 'boost' ? 1.45 : 1.0;
    circuitTargetVel[CIRCUIT_INDEX.t01_ab] =
      states.wp01b === 'off'
        ? 0.22
        : states.wp01b === 'boost'
          ? 1.55
          : states.wp01b === 'bypass'
            ? 0.58
            : 1.0;
    circuitTargetVel[CIRCUIT_INDEX.wp01b] = wp01bFwd;
    circuitTargetVel[CIRCUIT_INDEX.wp01b_bypass] = wp01bBypass;
    circuitTargetVel[CIRCUIT_INDEX.wp02] = wp02Fwd;
    circuitTargetVel[CIRCUIT_INDEX.t03_t04] = t03ToT04Vel;
    circuitTargetVel[CIRCUIT_INDEX.wp04_nitrate] = wp04Vel;
    circuitTargetVel[CIRCUIT_INDEX.t04_t05] = t04ToT05Vel;
    circuitTargetVel[CIRCUIT_INDEX.wp05_ras] = rasVel;
    circuitTargetVel[CIRCUIT_INDEX.wp05_was] = wasVel;
    circuitTargetVel[CIRCUIT_INDEX.t05_t07a] = t05ToT07aVel;
    circuitTargetVel[CIRCUIT_INDEX.fp07_suction] = fpSuction;
    circuitTargetVel[CIRCUIT_INDEX.fp07_filter] = fpFilter;
    circuitTargetVel[CIRCUIT_INDEX.fp07_backwash] = fpBackwash;
    circuitTargetVel[CIRCUIT_INDEX.air] = 1.0;
    circuitTargetVel[CIRCUIT_INDEX.odor_chem] = wp02Fwd > 0.01 ? 1.0 : 0.65;

    mx03TargetVel = getMx03TargetVelocity(states.mx03);
  };

  // Seed initial velocities immediately (no ramp-up lag on initial load)
  computeCircuitTargets(activePumpStates);
  circuitVel.set(circuitTargetVel);
  mx03Vel = mx03TargetVel;

  const setPumpStates = (states: PumpOperationState) => {
    activePumpStates = { ...states };
    computeCircuitTargets(activePumpStates);
  };

  // Reusable scratch objects (zero GC per frame)
  const _dummy = new THREE.Object3D();
  const _pos = new THREE.Vector3();
  const _tan = new THREE.Vector3();
  const _forwardZ = new THREE.Vector3(0, 0, 1);

  const setSimActive = (activeFactor: number, aerationBoostFactor = 0) => {
    aeroUniforms.uSimActive.value = activeFactor;
    aeroUniforms.uAerationBoost.value = aerationBoostFactor;
    flowParticleUniforms.uSimActive.value = activeFactor;
    const active = activeFactor > 0.015;
    simCurrentlyActive = active;
    microBubblePoints.visible = active;
    aeroPoints.visible = active;
    hydraulicPathsGroup.visible = active && flowParticlesUserVisible;
  };

  const setFlowParticlesVisible = (visible: boolean) => {
    flowParticlesUserVisible = visible;
    hydraulicPathsGroup.visible = simCurrentlyActive && flowParticlesUserVisible;
  };

  const setTheme = (theme: 'light-bim' | 'dark-studio') => {
    flowParticleUniforms.uIsDark.value = theme === 'dark-studio' ? 1.0 : 0.0;
  };

  const updateSimulation = (
    dt: number,
    elapsed: number,
    speedMult: number,
    waterLevelMap?: Map<string, number>,
    aeroPhaseElapsed = elapsed,
    aerationBoostFactor = 0,
    simSpeedValue = 1.0
  ) => {
    const t = elapsed * speedMult;
    const aeroT = aeroPhaseElapsed * speedMult;
    const clampedSpeed = THREE.MathUtils.clamp(simSpeedValue, 0.2, 3.5);
    const stepDt = Math.max(0, Math.min(dt, 0.1));
    const flowStep = stepDt * clampedSpeed * speedMult;

    // Smoothly damp each pump circuit velocity & integrate continuous phase (zero particle jumping!)
    circuitTargetVel[CIRCUIT_INDEX.air] = 1.0 + aerationBoostFactor * 1.4;
    for (let c = 0; c < CIRCUIT_COUNT; c++) {
      circuitVel[c] = THREE.MathUtils.damp(circuitVel[c], circuitTargetVel[c], 4.8, stepDt);
      if (Math.abs(circuitVel[c]) < 0.002 && Math.abs(circuitTargetVel[c]) < 0.002) {
        circuitVel[c] = 0;
      }
      circuitPhase[c] += flowStep * circuitVel[c];
    }
    mx03Vel = THREE.MathUtils.damp(mx03Vel, mx03TargetVel, 4.8, stepDt);
    if (Math.abs(mx03Vel) < 0.002 && Math.abs(mx03TargetVel) < 0.002) {
      mx03Vel = 0;
    }
    mx03Phase += flowStep * mx03Vel;

    flowParticleUniforms.uTime.value = t;
    flowParticleUniforms.uFlowSpeed.value = clampedSpeed;

    for (let i = 0; i < totalBubbles; i++) {
      const dIdx = Math.floor(i / bubblesPerDiffuser);
      const origin = diffuserPositions[dIdx];
      const tankId = bubbleTankIds[i];
      const bTime = tankId === 'T02' || tankId === 'T04' ? aeroT : t;
      const phase = bubbleSeeds[i * 4 + 0];
      const ox = bubbleSeeds[i * 4 + 1];
      const oz = bubbleSeeds[i * 4 + 2];
      const spd = bubbleSeeds[i * 4 + 3];
      const progress = (phase + bTime * spd) % 1;
      const ceilY = (waterLevelMap?.get(tankId) ?? bubbleFallbackCeilingY[i]) - 0.02;
      const y = THREE.MathUtils.lerp(origin.y, ceilY, progress);
      const spread = 1 + progress * 0.95;
      _dummy.position.set(
        origin.x + ox * spread + Math.sin(bTime * 3.4 + i) * 0.035,
        y,
        origin.z + oz * spread + Math.cos(bTime * 2.9 + i) * 0.035
      );
      const sc = 0.65 + progress * 0.72;
      _dummy.scale.setScalar(sc);
      _dummy.rotation.set(0, 0, 0);
      _dummy.updateMatrix();
      bubbleInstanced.setMatrixAt(i, _dummy.matrix);
    }
    bubbleInstanced.instanceMatrix.needsUpdate = true;

    const t02Top = waterLevelMap?.get('T02') ?? TANK_FLOOR_Y + t02Spec.wlM;
    const t04Top = waterLevelMap?.get('T04') ?? TANK_FLOOR_Y + t04Spec.wlM;
    const mbbrT = THREE.MathUtils.lerp(t, aeroT, 0.35);
    for (let i = 0; i < totalMBBR; i++) {
      const isT02 = i < mbbrT02Count;
      const maxY = (isT02 ? t02Top : t04Top) - 0.14;
      const bx = mbbrBase[i * 4 + 0];
      const by = Math.min(mbbrBase[i * 4 + 1], maxY - 0.16);
      const bz = mbbrBase[i * 4 + 2];
      const ph = mbbrBase[i * 4 + 3];
      const turb = 1.0 + aerationBoostFactor * 0.35;
      _dummy.position.set(
        bx + Math.sin(mbbrT * 1.25 + ph) * 0.11 * turb,
        by + Math.cos(mbbrT * 1.45 + ph * 1.3) * 0.16 * turb,
        bz + Math.cos(mbbrT * 1.0 + ph) * 0.1 * turb
      );
      _dummy.rotation.set(mbbrT * 1.3 + ph, mbbrT * 1.0 + ph, ph);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      mbbrInstanced.setMatrixAt(i, _dummy.matrix);
    }
    mbbrInstanced.instanceMatrix.needsUpdate = true;

    // Pipe flow tracer beads driven by individual pump circuit velocities & per-group visibility
    let idx = 0;
    for (let r = 0; r < flowRoutes.length; r++) {
      const route = flowRoutes[r];
      const cId = CIRCUIT_INDEX[route.circuit];
      const vel = circuitVel[cId];
      const absVel = Math.abs(vel);
      const cPhase = circuitPhase[cId];
      const pipeOn = pipeVisibleById[route.pipeId] !== false;
      const beadScale = pipeOn
        ? THREE.MathUtils.smoothstep(absVel, 0.02, 0.22) * (0.85 + Math.min(absVel, 2.0) * 0.18)
        : 0;
      for (let j = 0; j < route.count; j++) {
        const rawU = j / route.count + cPhase * route.speed * 0.25;
        const u = rawU - Math.floor(rawU);
        route.curve.getPointAt(u, _pos);
        _dummy.position.copy(_pos);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(beadScale);
        _dummy.updateMatrix();
        particleInstanced.setMatrixAt(idx, _dummy.matrix);
        idx++;
      }
    }
    particleInstanced.instanceMatrix.needsUpdate = true;

    // Update inter-tank hydraulic particle comet trails (speed, streak elongation & 180° reversal per pump!)
    let cometIdx = 0;
    for (let p = 0; p < hydraulicPaths.length; p++) {
      const hp = hydraulicPaths[p];
      const cId = CIRCUIT_INDEX[hp.circuit];
      const vel = circuitVel[cId];
      const absVel = Math.abs(vel);
      const cPhase = circuitPhase[cId];
      const dirSign = vel < -0.001 ? -1 : 1;
      const activity = THREE.MathUtils.smoothstep(absVel, 0.02, 0.25);

      // Modulate guide tube opacity to clearly distinguish LIVE, BOOSTED, and STOPPED flow corridors
      const tubeMat = hydraulicTubeMats[p];
      if (hp.dormantHide) {
        tubeMat.opacity = activity * (0.28 + Math.min(absVel, 2.0) * 0.14);
      } else {
        tubeMat.opacity = 0.06 + activity * (0.26 + Math.min(absVel, 2.0) * 0.11);
      }

      const speedStretch = 0.78 + Math.min(absVel * clampedSpeed, 3.6) * 0.24;
      for (let tr = 0; tr < hp.trains; tr++) {
        const rawHead = tr / hp.trains + cPhase * hp.speed;
        const headU = rawHead - Math.floor(rawHead);
        for (let b = 0; b < beadsPerTrain; b++) {
          const rawU = headU - dirSign * b * 0.017;
          const u = rawU - Math.floor(rawU);
          hp.curve.getPointAt(u, _pos);
          hp.curve.getTangentAt(u, _tan).normalize();
          if (dirSign < 0) {
            _tan.negate();
          }
          const edgeFade = Math.min(u / 0.06, (1 - u) / 0.06, 1) * activity;
          const radialScale = (1.08 - b * 0.21) * edgeFade;
          const lengthScale = (1.32 - b * 0.2) * speedStretch * edgeFade;
          _dummy.position.copy(_pos);
          _dummy.quaternion.setFromUnitVectors(_forwardZ, _tan);
          _dummy.scale.set(radialScale, radialScale, lengthScale);
          _dummy.updateMatrix();
          cometInstanced.setMatrixAt(cometIdx, _dummy.matrix);
          cometIdx++;
        }
      }
    }
    cometInstanced.instanceMatrix.needsUpdate = true;

    // Update 1,700+ swirling inter-basin wastewater flow particles via pre-baked curve LUT (zero GC)
    if (hydraulicPathsGroup.visible) {
      const maxIdx = LUT_SAMPLES - 1;
      for (let i = 0; i < totalFlowParticles; i++) {
        const sIdx = fpStreamIdx[i];
        const lut = bakedStreams[sIdx];
        const vel = circuitVel[lut.circuitIdx];
        const absVel = Math.abs(vel);
        const cPhase = circuitPhase[lut.circuitIdx];
        const dirSign = vel < -0.001 ? -1 : 1;
        const activity = THREE.MathUtils.smoothstep(absVel, 0.02, 0.24);

        if (activity < 0.005 && lut.dormantHide) {
          flowAlphas[i] = 0;
          continue;
        }

        const rawU = fpPhase[i] + cPhase * lut.speed * fpSpeedJitter[i];
        const u = rawU - Math.floor(rawU);

        const fIdx = u * maxIdx;
        const i0 = Math.floor(fIdx);
        const i1 = i0 < maxIdx ? i0 + 1 : maxIdx;
        const frac = fIdx - i0;
        const b0 = i0 * 9;
        const b1 = i1 * 9;
        const d = lut.data;

        // Interpolated center position + orthonormal tangent frame
        const cx = d[b0 + 0] + (d[b1 + 0] - d[b0 + 0]) * frac;
        const cy = d[b0 + 1] + (d[b1 + 1] - d[b0 + 1]) * frac;
        const cz = d[b0 + 2] + (d[b1 + 2] - d[b0 + 2]) * frac;

        const nx = d[b0 + 3] + (d[b1 + 3] - d[b0 + 3]) * frac;
        const ny = d[b0 + 4] + (d[b1 + 4] - d[b0 + 4]) * frac;
        const nz = d[b0 + 5] + (d[b1 + 5] - d[b0 + 5]) * frac;

        const bx = d[b0 + 6] + (d[b1 + 6] - d[b0 + 6]) * frac;
        const by = d[b0 + 7] + (d[b1 + 7] - d[b0 + 7]) * frac;
        const bz = d[b0 + 8] + (d[b1 + 8] - d[b0 + 8]) * frac;

        // Helical radial swirl around flow streamline (reverses spin & scales turbulence with pump speed)
        const swirlGain = 0.72 + Math.min(absVel * clampedSpeed, 3.2) * 0.18;
        const angle = fpAngle[i] + u * lut.swirlTurns * Math.PI * 2 * dirSign + cPhase * 1.4;
        const rad = fpRadius[i] * swirlGain * (0.7 + 0.45 * Math.sin(u * Math.PI));
        const ca = Math.cos(angle) * rad;
        const sa = Math.sin(angle) * rad;

        const p3 = i * 3;
        flowPositions[p3 + 0] = cx + nx * ca + bx * sa;
        flowPositions[p3 + 1] = cy + ny * ca + by * sa;
        flowPositions[p3 + 2] = cz + nz * ca + bz * sa;

        // Progressive biological treatment color gradient along each inter-basin stage
        const sc = lut.startColor;
        const ec = lut.endColor;
        flowColors[p3 + 0] = sc.r + (ec.r - sc.r) * u;
        flowColors[p3 + 1] = sc.g + (ec.g - sc.g) * u;
        flowColors[p3 + 2] = sc.b + (ec.b - sc.b) * u;

        // Smooth entrance/exit fade + directional travelling hydraulic wave pulse + standby dimming
        const edgeFade = Math.min(u / 0.08, (1.0 - u) / 0.08, 1.0);
        const wavePulse = 0.78 + 0.22 * Math.sin((u * 6.0 - cPhase * 1.6) * Math.PI);
        const visibilityFactor = lut.dormantHide ? activity : 0.08 + 0.92 * activity;
        flowAlphas[i] = edgeFade * wavePulse * visibilityFactor;
      }
      flowPosAttr.needsUpdate = true;
      flowColAttr.needsUpdate = true;
      flowAlphaAttr.needsUpdate = true;
    }

    // Update expanding surface boil & ripple rings riding at live tank WL
    const aeroRingT = THREE.MathUtils.lerp(t, aeroT, 0.72);
    for (let i = 0; i < ringSpecs.length; i++) {
      const rs = ringSpecs[i];
      let ringPhase: number;
      let ringActivity = 1.0;
      if (rs.tankId === 'T02' || rs.tankId === 'T04') {
        ringPhase = aeroRingT;
      } else if (rs.tankId === 'T03') {
        ringPhase = Math.abs(mx03Phase);
        ringActivity = THREE.MathUtils.smoothstep(Math.abs(mx03Vel), 0.02, 0.25);
      } else {
        const cId = CIRCUIT_INDEX[rs.circuit];
        ringPhase = Math.abs(circuitPhase[cId]);
        ringActivity = THREE.MathUtils.smoothstep(Math.abs(circuitVel[cId]), 0.02, 0.22);
      }
      const rawP = rs.phase + ringPhase * rs.speed;
      const p = rawP - Math.floor(rawP);
      const surfY = (waterLevelMap?.get(rs.tankId) ?? TANK_FLOOR_Y + 2.8) + 0.025;
      const sc = THREE.MathUtils.lerp(rs.minScale, rs.maxScale, p);
      const fade = Math.sin(p * Math.PI);
      const radialScale = sc * (0.72 + fade * 0.28) * ringActivity;
      _dummy.position.set(rs.x, surfY, rs.z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(radialScale, 1, radialScale);
      _dummy.updateMatrix();
      ringInstanced.setMatrixAt(i, _dummy.matrix);
    }
    ringInstanced.instanceMatrix.needsUpdate = true;

    // Update gravity waterfall & weir droplets coupled to driving pump circuits
    for (let i = 0; i < dropSpecs.length; i++) {
      const ds = dropSpecs[i];
      const cId = CIRCUIT_INDEX[ds.circuit];
      const absVel = Math.abs(circuitVel[cId]);
      const dropActivity = THREE.MathUtils.smoothstep(absVel, 0.03, 0.22);
      const rawP = ds.phase + Math.abs(circuitPhase[cId]) * ds.speed;
      const p = rawP - Math.floor(rawP);
      const targetY = Math.min(
        (waterLevelMap?.get(ds.tankId) ?? TANK_FLOOR_Y + 2.5) - 0.02,
        ds.startY - 0.14
      );
      const grav = p * p;
      _dummy.position.set(
        ds.startX + ds.dx * p,
        THREE.MathUtils.lerp(ds.startY, targetY, grav),
        ds.startZ + ds.dz * p
      );
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(
        0.75 * dropActivity,
        (1.4 + grav * 1.2) * dropActivity,
        0.75 * dropActivity
      );
      _dummy.updateMatrix();
      dropInstanced.setMatrixAt(i, _dummy.matrix);
    }
    dropInstanced.instanceMatrix.needsUpdate = true;

    // Update GPU shader uniforms for MBBR aeration & Anoxic mixing particle systems (zero CPU loop)
    aeroUniforms.uTime.value = t;
    aeroUniforms.uAeroPhase.value = aeroT;
    aeroUniforms.uMixerPhase.value = mx03Phase;
    aeroUniforms.uMixerActivity.value = Math.abs(mx03Vel);
    aeroUniforms.uT03FlowPhase.value = circuitPhase[CIRCUIT_INDEX.t03_t04];
    aeroUniforms.uT03FlowActivity.value = Math.abs(circuitVel[CIRCUIT_INDEX.t03_t04]);
    aeroUniforms.uTopY.value.set(
      waterLevelMap?.get('T02') ?? TANK_FLOOR_Y + t02Spec.wlM,
      waterLevelMap?.get('T04') ?? TANK_FLOOR_Y + t04Spec.wlM,
      waterLevelMap?.get('T03') ?? TANK_FLOOR_Y + t03Spec.wlM
    );
  };

  const setPipeVisibility = (visibility: PipeVisibilityMap) => {
    const categoryHasVisible: Record<PipeCategoryId, boolean> = {
      raw: false,
      process: false,
      clean: false,
      air: false,
      inox: false,
      odor: false,
      chemical: false,
      electrical: false,
    };
    let anyVisible = false;

    for (let i = 0; i < PIPE_ITEMS.length; i++) {
      const item = PIPE_ITEMS[i];
      const vis = visibility[item.id] !== false;
      pipeVisibleById[item.id] = vis;
      const node = pipeGroupsById[item.id];
      if (node) node.visible = vis;
      if (vis) {
        categoryHasVisible[item.categoryId] = true;
        anyVisible = true;
      }
    }

    (Object.keys(pipeGroupsByCategory) as PipeCategoryId[]).forEach((cat) => {
      pipeGroupsByCategory[cat].visible = categoryHasVisible[cat];
    });
    indoorRacksGroup.visible = anyVisible;

    // Immediately sync pipe tracer beads so toggling works even when simulation is paused
    let idx = 0;
    for (let r = 0; r < flowRoutes.length; r++) {
      const route = flowRoutes[r];
      const cId = CIRCUIT_INDEX[route.circuit];
      const vel = circuitVel[cId];
      const absVel = Math.abs(vel);
      const cPhase = circuitPhase[cId];
      const beadScale =
        pipeVisibleById[route.pipeId] !== false
          ? THREE.MathUtils.smoothstep(absVel, 0.02, 0.22) * (0.85 + Math.min(absVel, 2.0) * 0.18)
          : 0;
      for (let j = 0; j < route.count; j++) {
        const rawU = j / route.count + cPhase * route.speed * 0.25;
        const u = rawU - Math.floor(rawU);
        route.curve.getPointAt(u, _pos);
        _dummy.position.copy(_pos);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(beadScale);
        _dummy.updateMatrix();
        particleInstanced.setMatrixAt(idx, _dummy.matrix);
        idx++;
      }
    }
    particleInstanced.instanceMatrix.needsUpdate = true;
  };

  updateSimulation(0, 0, 1);

  return {
    pipingGroup,
    simulationGroup,
    pipeSimGroup,
    setSimActive,
    setFlowParticlesVisible,
    setPipeVisibility,
    setTheme,
    setPumpStates,
    updateSimulation,
    dispose: () => {
      bubbleGeo.dispose();
      bubbleMat.dispose();
      mbbrGeo.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      dropGeo.dispose();
      dropMat.dispose();
      aeroGeo.dispose();
      aeroMat.dispose();
      anoxicGeo.dispose();
      anoxicMat.dispose();
      microGeo.dispose();
      microMat.dispose();
      particleSpriteTex.dispose();
      hydraulicTubeGeos.forEach((g) => g.dispose());
      hydraulicTubeMats.forEach((m) => m.dispose());
      cometGeo.dispose();
      cometMat.dispose();
      flowParticleGeo.dispose();
      flowParticleMat.dispose();
    },
  };
}
