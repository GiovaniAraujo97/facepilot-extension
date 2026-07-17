# Vision Models

## Responsabilidade

Tipos e interfaces específicas do módulo de visão computacional.

## Modelos Principais

```typescript
export interface FaceDetectionResult {
  timestamp: number;
  faces: Face[];
  confidence: number;
}

export interface Face {
  id: string;
  landmarks: Landmark[];
  boundingBox: BoundingBox;
  emotions: EmotionScores;
}

export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface BlinkEvent {
  timestamp: number;
  duration: number;
  intensity: number;
}
```

## Enums Planejados

- FaceState
- CalibrationStatus
- CameraPermissionStatus
