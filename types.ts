export enum ShapeType {
  SPHERE = 'Sphere',
  HEART = 'Heart',
  SATURN = 'Saturn',
  FLOWER = 'Flower',
  DNA = 'DNA',
  CUBE = 'Cube'
}

export interface ParticleConfig {
  count: number;
  size: number;
}

export interface AppState {
  shape: ShapeType;
  color: string;
  isTracking: boolean;
  gestureValue: number; // 0 to 1, representing expansion/intensity
}

// MediaPipe HandLandmarker result simplified types
export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
}

export interface HandLandmarkerResult {
  landmarks: NormalizedLandmark[][];
  worldLandmarks: NormalizedLandmark[][];
}