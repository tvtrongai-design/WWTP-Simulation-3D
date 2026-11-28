export type ArFacingMode = 'environment' | 'user';

export type ArCameraStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'photo-backdrop'
  | 'error';

export interface ArSettings {
  /** Opacity of the 3D BIM model overlay over the live camera (0.20 - 1.00) */
  modelOpacity: number;
  /** Vertical perspective FOV in degrees (35 - 75) to calibrate against phone lens */
  fov: number;
  /** Facing mode: rear ('environment') for field inspection or front ('user') */
  facingMode: ArFacingMode;
  /** Lock OrbitControls once aligned over the real-world site */
  lockModel: boolean;
  /** Enable subtle AR alignment reticle and 3D ground grid */
  showGuide: boolean;
  /** Sync 3D viewing direction with mobile device gyroscope (DeviceOrientation) */
  gyroEnabled: boolean;
  /** Freeze current live camera frame for steady visual comparison */
  frozen: boolean;
}

export const DEFAULT_AR_SETTINGS: ArSettings = {
  modelOpacity: 0.85,
  fov: 54,
  facingMode: 'environment',
  lockModel: false,
  showGuide: true,
  gyroEnabled: false,
  frozen: false,
};
