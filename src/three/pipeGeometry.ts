import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const UP_AXIS = new THREE.Vector3(0, 1, 0);

/**
 * Exact 3D circular arc curve between two tangent pipe centerlines.
 * Used inside THREE.CurvePath so both animated flow tracers and BIM clash
 * detection sample the exact circular elbow centerline with C1 continuity.
 */
export class CircularArcCurve3 extends THREE.Curve<THREE.Vector3> {
  public readonly center: THREE.Vector3;
  public readonly eX: THREE.Vector3;
  public readonly eY: THREE.Vector3;
  public readonly arcRadius: number;
  public readonly angleRad: number;

  constructor(
    center: THREE.Vector3,
    eX: THREE.Vector3,
    eY: THREE.Vector3,
    arcRadius: number,
    angleRad: number
  ) {
    super();
    this.center = center.clone();
    this.eX = eX.clone();
    this.eY = eY.clone();
    this.arcRadius = arcRadius;
    this.angleRad = angleRad;
  }

  public override getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const phi = t * this.angleRad;
    return optionalTarget
      .copy(this.center)
      .addScaledVector(this.eX, Math.cos(phi) * this.arcRadius)
      .addScaledVector(this.eY, Math.sin(phi) * this.arcRadius);
  }

  public override getTangent(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const phi = t * this.angleRad;
    return optionalTarget
      .set(0, 0, 0)
      .addScaledVector(this.eX, -Math.sin(phi))
      .addScaledVector(this.eY, Math.cos(phi))
      .normalize();
  }
}

export interface SmoothPipeBuildResult {
  geometry: THREE.BufferGeometry;
  curve: THREE.CurvePath<THREE.Vector3>;
}

interface CornerCalc {
  valid: boolean;
  angleRad: number;
  dirIn: THREE.Vector3;
  dirOut: THREE.Vector3;
  setback: number;
  bendR: number;
}

/**
 * Builds a single merged, mathematically round CAD-grade 3D pipe BufferGeometry:
 *  - Straight runs use exact CylinderGeometry (zero spline wobble or cross-section twist)
 *  - Every bend uses an exact constant-radius circular TorusGeometry arc (zero pinching/denting)
 *  - Optional molded PVC/HDPE socket hub collars (co lơi 90° / co 45°) are placed cleanly at
 *    elbow tangent transitions with matching radial resolution.
 *
 * Also returns an exact C1-continuous THREE.CurvePath<THREE.Vector3> (LineCurve3 + CircularArcCurve3)
 * for flow particle simulation, valve placement, and exact BIM clash detection.
 */
export function buildSmoothPipeGeometry(
  rawPoints: [number, number, number][],
  radius: number,
  options?: {
    addBendFittings?: boolean;
    bendRadiusFactor?: number;
    radialSegments?: number;
  }
): SmoothPipeBuildResult {
  const addBendFittings = options?.addBendFittings ?? true;
  const bendRadiusFactor = options?.bendRadiusFactor ?? 2.15;
  const radialSegs = options?.radialSegments ?? (radius >= 0.022 ? 18 : 14);

  // 1. Deduplicate near-identical consecutive points
  const src: THREE.Vector3[] = [];
  for (let i = 0; i < rawPoints.length; i++) {
    const p = new THREE.Vector3(rawPoints[i][0], rawPoints[i][1], rawPoints[i][2]);
    if (src.length === 0 || src[src.length - 1].distanceToSquared(p) > 1e-6) {
      src.push(p);
    }
  }

  const curvePath = new THREE.CurvePath<THREE.Vector3>();
  const parts: THREE.BufferGeometry[] = [];
  const tmpMat = new THREE.Matrix4();
  const tmpQuat = new THREE.Quaternion();
  const tmpPos = new THREE.Vector3();
  const tmpScale = new THREE.Vector3(1, 1, 1);

  const pushCylinder = (
    pStart: THREE.Vector3,
    pEnd: THREE.Vector3,
    r: number,
    openEnded: boolean
  ) => {
    const segVec = pEnd.clone().sub(pStart);
    const len = segVec.length();
    if (len < 0.0004) return;
    const dir = segVec.multiplyScalar(1 / len);
    const cyl = new THREE.CylinderGeometry(r, r, len, radialSegs, 1, openEnded);
    tmpPos.copy(pStart).add(pEnd).multiplyScalar(0.5);
    tmpQuat.setFromUnitVectors(UP_AXIS, dir);
    tmpMat.compose(tmpPos, tmpQuat, tmpScale);
    cyl.applyMatrix4(tmpMat);
    parts.push(cyl);
  };

  const pushSocketHub = (pos: THREE.Vector3, outwardDir: THREE.Vector3, r: number) => {
    const hubLen = Math.max(0.022, r * 1.06);
    const hubR = r * 1.18;
    const lipR = r * 1.25;
    const lipLen = hubLen * 0.27;

    tmpQuat.setFromUnitVectors(UP_AXIS, outwardDir);

    // Main socket bell shifted slightly outward so pipe seats cleanly inside collar
    const hubCenter = pos.clone().addScaledVector(outwardDir, hubLen * 0.24);
    const hubGeo = new THREE.CylinderGeometry(hubR, hubR, hubLen, radialSegs, 1, false);
    tmpMat.compose(hubCenter, tmpQuat, tmpScale);
    hubGeo.applyMatrix4(tmpMat);
    parts.push(hubGeo);

    // Molded PVC/HDPE rim lip at the outer edge of the socket bell
    const lipCenter = hubCenter.clone().addScaledVector(outwardDir, hubLen * 0.38);
    const lipGeo = new THREE.CylinderGeometry(lipR, lipR, lipLen, radialSegs, 1, false);
    tmpMat.compose(lipCenter, tmpQuat, tmpScale);
    lipGeo.applyMatrix4(tmpMat);
    parts.push(lipGeo);
  };

  if (src.length < 2) {
    const fallbackGeo = new THREE.CylinderGeometry(radius, radius, 0.01, radialSegs);
    if (src.length === 1) {
      curvePath.add(new THREE.LineCurve3(src[0], src[0].clone().add(new THREE.Vector3(0, 0.001, 0))));
    }
    return { geometry: fallbackGeo, curve: curvePath };
  }

  // 2. Compute desired tangent setbacks for every interior corner
  const n = src.length;
  const corners: CornerCalc[] = new Array(n);
  const segLens: number[] = new Array(n - 1);
  for (let k = 0; k < n - 1; k++) {
    segLens[k] = src[k].distanceTo(src[k + 1]);
  }

  for (let i = 0; i < n; i++) {
    if (i === 0 || i === n - 1) {
      corners[i] = {
        valid: false,
        angleRad: 0,
        dirIn: new THREE.Vector3(),
        dirOut: new THREE.Vector3(),
        setback: 0,
        bendR: 0,
      };
      continue;
    }

    const dirIn = src[i].clone().sub(src[i - 1]).normalize();
    const dirOut = src[i + 1].clone().sub(src[i]).normalize();
    const dot = THREE.MathUtils.clamp(dirIn.dot(dirOut), -1, 1);
    const angleRad = Math.acos(dot);

    if (angleRad < 0.035 || angleRad > Math.PI - 0.035) {
      corners[i] = {
        valid: false,
        angleRad,
        dirIn,
        dirOut,
        setback: 0,
        bendR: 0,
      };
      continue;
    }

    // Long-radius swept 90° wastewater elbow (~2.15×r) vs crisp 45° elbow (~1.95×r)
    const desiredMult = angleRad > 1.15 ? bendRadiusFactor : Math.max(1.85, bendRadiusFactor * 0.92);
    const desiredBendR = Math.max(radius * desiredMult, radius >= 0.022 ? 0.045 : 0.026);
    const tanHalf = Math.tan(angleRad * 0.5);
    const desiredSetback = desiredBendR * tanHalf;

    corners[i] = {
      valid: true,
      angleRad,
      dirIn,
      dirOut,
      setback: desiredSetback,
      bendR: desiredBendR,
    };
  }

  // 3. Clamp adjacent setbacks on every shared segment so elbows never overlap
  for (let k = 0; k < n - 1; k++) {
    const sA = corners[k].setback;
    const sB = corners[k + 1].setback;
    const maxSum = segLens[k] * 0.94;
    if (sA + sB > maxSum && sA + sB > 1e-6) {
      const scale = maxSum / (sA + sB);
      corners[k].setback *= scale;
      corners[k + 1].setback *= scale;
    }
  }

  // Recompute actual circular bend radius R from final clamped setbacks
  for (let i = 1; i < n - 1; i++) {
    const c = corners[i];
    if (!c.valid) continue;
    if (c.setback < 0.002) {
      c.valid = false;
      c.setback = 0;
      c.bendR = 0;
      continue;
    }
    c.bendR = c.setback / Math.tan(c.angleRad * 0.5);
  }

  // 4. Emit exact straight cylinders, circular-arc Torus elbows, molded socket hubs & CurvePath
  const hasFittings = addBendFittings && radius >= 0.018;
  const hubLenRef = Math.max(0.022, radius * 1.06);

  const pushEndCap = (pos: THREE.Vector3, outwardNormal: THREE.Vector3, r: number) => {
    const cap = new THREE.CircleGeometry(r, radialSegs);
    tmpQuat.setFromUnitVectors(new THREE.Vector3(0, 0, 1), outwardNormal);
    tmpMat.compose(pos, tmpQuat, tmpScale);
    cap.applyMatrix4(tmpMat);
    parts.push(cap);
  };

  for (let k = 0; k < n - 1; k++) {
    const segDir = src[k + 1].clone().sub(src[k]).normalize();
    const startPt =
      corners[k].valid && corners[k].setback > 0
        ? src[k].clone().addScaledVector(segDir, corners[k].setback)
        : src[k].clone();
    const endPt =
      corners[k + 1].valid && corners[k + 1].setback > 0
        ? src[k + 1].clone().addScaledVector(segDir, -corners[k + 1].setback)
        : src[k + 1].clone();

    const segDist = startPt.distanceTo(endPt);
    if (segDist > 0.0005) {
      curvePath.add(new THREE.LineCurve3(startPt, endPt));
      pushCylinder(startPt, endPt, radius, true);
      if (k === 0) pushEndCap(startPt, segDir.clone().negate(), radius);
      if (k === n - 2) pushEndCap(endPt, segDir, radius);
    }

    // Emit circular-arc elbow at corner k + 1
    const c = corners[k + 1];
    if (k + 1 < n - 1 && c.valid) {
      const curr = src[k + 1];
      const pBefore = curr.clone().addScaledVector(c.dirIn, -c.setback);
      const pAfter = curr.clone().addScaledVector(c.dirOut, c.setback);

      // Unit inward normal to dirIn lying in the exact bend plane
      const dot = THREE.MathUtils.clamp(c.dirIn.dot(c.dirOut), -1, 1);
      const uVec = c.dirOut.clone().addScaledVector(c.dirIn, -dot);
      if (uVec.lengthSq() > 1e-8) {
        uVec.normalize();
        const center = pBefore.clone().addScaledVector(uVec, c.bendR);

        // Exact right-handed orthonormal frame for Three.js TorusGeometry:
        // phi = 0   -> center + bendR * eX = pBefore, tangent = +eY = dirIn
        // phi = ang -> center + bendR * (cos*eX + sin*eY) = pAfter, tangent = dirOut
        const eX = uVec.clone().negate();
        const eY = c.dirIn.clone();
        const eZ = new THREE.Vector3().crossVectors(eX, eY).normalize();

        curvePath.add(new CircularArcCurve3(center, eX, eY, c.bendR, c.angleRad));

        // Guard against inner-throat self-intersection if an ultra-short jog forces bendR near radius
        const remIn = segLens[k] - corners[k].setback - c.setback;
        const remOut = segLens[k + 1] - c.setback - corners[k + 2].setback;
        const hasBothHubs =
          hasFittings &&
          c.bendR >= radius * 1.18 &&
          c.angleRad > 0.22 &&
          remIn >= hubLenRef * 0.35 &&
          remOut >= hubLenRef * 0.35;
        const elbowTubeR = hasBothHubs ? radius * 1.07 : radius;

        if (c.bendR >= elbowTubeR * 1.04) {
          const arcSegs = Math.max(8, Math.round((c.angleRad / (Math.PI * 0.5)) * 16));
          const torus = new THREE.TorusGeometry(
            c.bendR,
            elbowTubeR,
            radialSegs,
            arcSegs,
            c.angleRad
          );
          tmpMat.makeBasis(eX, eY, eZ);
          tmpMat.setPosition(center);
          torus.applyMatrix4(tmpMat);
          parts.push(torus);
        } else {
          // Ultra-tight corner fallback: smooth spherical joint + short stubs (never creases or dents)
          const sphere = new THREE.SphereGeometry(
            radius * 1.04,
            radialSegs,
            Math.max(10, Math.round(radialSegs * 0.7))
          );
          tmpMat.makeTranslation(curr.x, curr.y, curr.z);
          sphere.applyMatrix4(tmpMat);
          parts.push(sphere);
          pushCylinder(pBefore, curr, radius, true);
          pushCylinder(curr, pAfter, radius, true);
        }

        // Place molded wastewater elbow socket hubs cleanly at tangent transitions
        if (hasBothHubs) {
          pushSocketHub(pBefore, c.dirIn.clone().negate(), radius);
          pushSocketHub(pAfter, c.dirOut, radius);
        }
      }
    }
  }

  // Fallback in case all segments collapsed
  if (parts.length === 0) {
    const fallback = new THREE.CylinderGeometry(radius, radius, 0.01, radialSegs);
    curvePath.add(new THREE.LineCurve3(src[0], src[src.length - 1]));
    return { geometry: fallback, curve: curvePath };
  }

  const merged = mergeGeometries(parts, false);
  parts.forEach((g) => g.dispose());

  if (!merged) {
    const fallback = new THREE.CylinderGeometry(radius, radius, 0.01, radialSegs);
    return { geometry: fallback, curve: curvePath };
  }

  return { geometry: merged, curve: curvePath };
}
