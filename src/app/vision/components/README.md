# Vision Components

## Responsabilidade

Componentes de interface para visualização de câmera e feedback visual.

## Componentes Planejados

- **CameraFeedComponent** - Exibição do feed de câmera
- **FaceOverlayComponent** - Overlay com landmarks faciais
- **BlinkIndicatorComponent** - Indicador visual de piscadas
- **CalibrationScreenComponent** - Interface de calibração
- **FaceConfidenceComponent** - Indicador de confiança de detecção

## Padrão

```typescript
@Component({
  selector: 'fp-camera-feed',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CameraFeedComponent {
  faceTracking = input<FaceTrackingResult>();
  blink = output<BlinkEvent>();
}
```
