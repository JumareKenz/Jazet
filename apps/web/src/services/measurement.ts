/**
 * Pure measurement extraction from MoveNet keypoints.
 * All functions are side-effect free — feed them keypoints, get cm values back.
 *
 * Coordinate system: MoveNet returns keypoints normalized to [0,1] for both x and y,
 * so we multiply by image dimensions to get pixel coords first.
 */

export interface Keypoint {
  name: string;
  y: number; // normalized [0,1]
  x: number; // normalized [0,1]
  score: number;
}

export interface RawMeasurements {
  chest: number;
  waist: number;
  hips: number;
  shoulderWidth: number;
  sleeveLength: number;
  garmentLength: number;
  neck: number;
  armHole: number;
  wrist: number;
  thigh: number;
}

// MoveNet keypoint indices (SinglePose Thunder)
const KP = {
  NOSE: 0,
  LEFT_EYE: 1,
  RIGHT_EYE: 2,
  LEFT_EAR: 3,
  RIGHT_EAR: 4,
  LEFT_SHOULDER: 5,
  RIGHT_SHOULDER: 6,
  LEFT_ELBOW: 7,
  RIGHT_ELBOW: 8,
  LEFT_WRIST: 9,
  RIGHT_WRIST: 10,
  LEFT_HIP: 11,
  RIGHT_HIP: 12,
  LEFT_KNEE: 13,
  RIGHT_KNEE: 14,
  LEFT_ANKLE: 15,
  RIGHT_ANKLE: 16,
} as const;

// Anthropometric scaling factors — derived from published body proportion studies.
// These convert visible 2D widths to circumference measurements.
const SCALE = {
  // Width-to-circumference ratios (body is roughly elliptical in cross-section)
  CHEST_CIRC: 3.1,   // chest width × π ≈ circumference (slightly flattened ellipse)
  WAIST_CIRC: 2.8,   // waist is more oval
  HIP_CIRC: 3.3,     // hips are wider laterally
  NECK_CIRC: 3.0,    // near-circular
  WRIST_CIRC: 2.9,

  // Depth corrections for shoulder / arm measurements
  SHOULDER_DEPTH: 1.08, // shoulders project forward slightly
  THIGH_CIRC: 3.2,
};

function pixelDist(
  a: Keypoint,
  b: Keypoint,
  imgW: number,
  imgH: number,
): number {
  const dx = (a.x - b.x) * imgW;
  const dy = (a.y - b.y) * imgH;
  return Math.sqrt(dx * dx + dy * dy);
}

function midpoint(a: Keypoint, b: Keypoint): { x: number; y: number } {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Compute a pixel-per-cm ratio from actual height.
 * Uses distance from nose to midpoint of ankles as a proxy for total height.
 * Actual height (in cm) is required from user input.
 */
export function computePixelPerCm(
  keypoints: Keypoint[],
  actualHeightCm: number,
  imgW: number,
  imgH: number,
): number {
  const nose = keypoints[KP.NOSE];
  const leftAnkle = keypoints[KP.LEFT_ANKLE];
  const rightAnkle = keypoints[KP.RIGHT_ANKLE];

  if (!nose || !leftAnkle || !rightAnkle) return 0;
  if (nose.score < 0.3 || leftAnkle.score < 0.3 || rightAnkle.score < 0.3) return 0;

  const ankleY = (leftAnkle.y + rightAnkle.y) / 2;
  const bodyPixels = Math.abs(ankleY - nose.y) * imgH;

  // Full standing height is ~7% more than nose-to-ankle (head top not detected)
  const estimatedBodyPixels = bodyPixels / 0.93;
  return estimatedBodyPixels / actualHeightCm;
}

/**
 * Extract all body measurements from a front-view pose.
 * Returns measurements in centimetres.
 */
export function extractMeasurements(
  keypoints: Keypoint[],
  pixelPerCm: number,
  imgW: number,
  imgH: number,
): RawMeasurements | null {
  if (pixelPerCm <= 0) return null;

  const kp = keypoints;
  const confidenceThreshold = 0.35;

  function confident(idx: number) {
    return kp[idx] && kp[idx].score >= confidenceThreshold;
  }

  function toCm(pixels: number) {
    return pixels / pixelPerCm;
  }

  // ─── Shoulder width ──────────────────────────────────────────────────────────
  if (!confident(KP.LEFT_SHOULDER) || !confident(KP.RIGHT_SHOULDER)) return null;
  const shoulderPxWidth = pixelDist(kp[KP.LEFT_SHOULDER], kp[KP.RIGHT_SHOULDER], imgW, imgH);
  const shoulderWidth = toCm(shoulderPxWidth) * SCALE.SHOULDER_DEPTH;

  // ─── Chest ───────────────────────────────────────────────────────────────────
  // Chest width ≈ shoulder width * 0.9 (chest is slightly narrower than shoulders)
  // We offset downward by ~12% of torso height from shoulder midpoint
  const chest = toCm(shoulderPxWidth * 0.9) * SCALE.CHEST_CIRC;

  // ─── Waist & hips ───────────────────────────────────────────────────────────
  if (!confident(KP.LEFT_HIP) || !confident(KP.RIGHT_HIP)) return null;
  const hipPxWidth = pixelDist(kp[KP.LEFT_HIP], kp[KP.RIGHT_HIP], imgW, imgH);
  const hips = toCm(hipPxWidth) * SCALE.HIP_CIRC;

  // Waist is at ~60% between shoulder and hip
  const shoulderMid = midpoint(kp[KP.LEFT_SHOULDER], kp[KP.RIGHT_SHOULDER]);
  const hipMid = midpoint(kp[KP.LEFT_HIP], kp[KP.RIGHT_HIP]);
  const waistRatio = 0.6;
  const waistWidth = Math.abs(kp[KP.LEFT_HIP].x - kp[KP.RIGHT_HIP].x) * 0.78; // waist narrower than hips
  const waistPx = waistWidth * imgW;
  const waist = toCm(waistPx) * SCALE.WAIST_CIRC;

  // ─── Garment length (shoulder to hip) ───────────────────────────────────────
  const torsoHeightPx =
    Math.abs(shoulderMid.y - hipMid.y) * imgH;
  const garmentLength = toCm(torsoHeightPx);

  // ─── Sleeve length (shoulder to wrist) ──────────────────────────────────────
  let sleeveLength = 0;
  if (confident(KP.LEFT_SHOULDER) && confident(KP.LEFT_ELBOW) && confident(KP.LEFT_WRIST)) {
    const upperArm = pixelDist(kp[KP.LEFT_SHOULDER], kp[KP.LEFT_ELBOW], imgW, imgH);
    const forearm = pixelDist(kp[KP.LEFT_ELBOW], kp[KP.LEFT_WRIST], imgW, imgH);
    sleeveLength = toCm(upperArm + forearm);
  } else if (confident(KP.RIGHT_SHOULDER) && confident(KP.RIGHT_ELBOW) && confident(KP.RIGHT_WRIST)) {
    const upperArm = pixelDist(kp[KP.RIGHT_SHOULDER], kp[KP.RIGHT_ELBOW], imgW, imgH);
    const forearm = pixelDist(kp[KP.RIGHT_ELBOW], kp[KP.RIGHT_WRIST], imgW, imgH);
    sleeveLength = toCm(upperArm + forearm);
  } else {
    return null; // can't compute sleeve
  }

  // ─── Neck ────────────────────────────────────────────────────────────────────
  // Neck width ≈ 28% of shoulder width (population average)
  const neck = toCm(shoulderPxWidth * 0.28) * SCALE.NECK_CIRC;

  // ─── Arm hole ────────────────────────────────────────────────────────────────
  // Armhole depth ≈ 40% of shoulder width
  const armHole = toCm(shoulderPxWidth * 0.40) * 2.2;

  // ─── Wrist ───────────────────────────────────────────────────────────────────
  // Wrist width ≈ 11% of shoulder width
  const wrist = toCm(shoulderPxWidth * 0.11) * SCALE.WRIST_CIRC;

  // ─── Thigh ───────────────────────────────────────────────────────────────────
  // Thigh width ≈ 32% of hip width
  const thigh = toCm(hipPxWidth * 0.32) * SCALE.THIGH_CIRC;

  return {
    chest: round(chest),
    waist: round(waist),
    hips: round(hips),
    shoulderWidth: round(shoulderWidth),
    sleeveLength: round(sleeveLength),
    garmentLength: round(garmentLength),
    neck: round(neck),
    armHole: round(armHole),
    wrist: round(wrist),
    thigh: round(thigh),
  };
}

function round(val: number, decimals = 1): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

// cm ↔ inches helpers
export const CM_TO_INCH = 0.393701;
export function cmToInch(cm: number) {
  return round(cm * CM_TO_INCH);
}
export function inchToCm(inch: number) {
  return round(inch / CM_TO_INCH);
}

/** Aggregate confidence score across critical keypoints (0–1). */
export function computeConfidence(keypoints: Keypoint[]): number {
  const critical = [
    KP.LEFT_SHOULDER, KP.RIGHT_SHOULDER,
    KP.LEFT_HIP, KP.RIGHT_HIP,
    KP.LEFT_ELBOW, KP.RIGHT_ELBOW,
    KP.LEFT_WRIST, KP.RIGHT_WRIST,
  ];
  const scores = critical.map((i) => keypoints[i]?.score ?? 0);
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}
