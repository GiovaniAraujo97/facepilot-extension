# Guia de Integração - MediaPipe e Web Speech API

## 📋 Resumo

Este documento descreve como completar a integração de MediaPipe (para rastreamento facial) e Web Speech API (já integrada com funcionalidade básica) no projeto FacePilot.

## 🎯 Status Atual

### ✅ Concluído
- **Serviços Base**: `FaceTrackerService`, `BlinkDetectorService`, `VoiceRecognitionService`
- **Web Speech API**: Completamente integrada com reconhecimento de comandos
- **Arquitetura**: Pronta para receber MediaPipe
- **Build System**: Configurado corretamente

### ⏳ Em Andamento - MediaPipe Integration

## 📦 Instalação de MediaPipe

### 1. Instalar Pacote
```bash
npm install @mediapipe/tasks-vision
```

### 2. Configurar TypeScript
Adicionar tipos ao `tsconfig.app.json`:
```json
{
  "compilerOptions": {
    "types": ["chrome"],
    "skipLibCheck": true
  }
}
```

## 🔧 Implementação do FaceTrackerService

### Passo 1: Importar MediaPipe
```typescript
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export class FaceTrackerService {
  private faceLandmarker: FaceLandmarker | null = null;

  async initialize(): Promise<void> {
    const filesetResolver = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm'
    );

    this.faceLandmarker = await FaceLandmarker.createFromOptions(
      filesetResolver,
      {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/image_classifier/efficientnet_lite0/float32/1.bin'
        },
        runningMode: 'VIDEO',
        numFaces: 1
      }
    );
  }
}
```

### Passo 2: Implementar Detecção
```typescript
private processFrame(): void {
  if (!this.isTracking() || !this.videoElement || !this.faceLandmarker) {
    return;
  }

  const results = this.faceLandmarker.detectForVideo(
    this.videoElement,
    Date.now()
  );

  if (results.faceLandmarks.length > 0) {
    const landmarks = results.faceLandmarks[0];
    const result: FaceDetectionResult = {
      detected: true,
      confidence: 1.0,
      landmarks: landmarks.map(l => ({ x: l.x, y: l.y, z: l.z })),
      faceCount: results.faceLandmarks.length,
      timestamp: Date.now()
    };

    this.lastDetectionResult.set(result);
  }

  this.animationFrameId = requestAnimationFrame(() => this.processFrame());
}
```

## 🎤 Web Speech API Status

### Já Implementado ✅
- Reconhecimento de voz contínuo
- Padrões de comandos personalizáveis
- Suporte a múltiplos idiomas
- Detecção de confiança
- Feedback de estado (listening, etc)

### Comandos Disponíveis
- **Navegação**: "voltar", "próxima", "início"
- **Configurações**: "abrir configurações", "fechar"
- **Rastreamento**: "iniciar rastreamento", "parar rastreamento"
- **Acessibilidade**: "aumentar zoom", "diminuir zoom", "ler página"

### Usar no Componente
```typescript
import { VoiceRecognitionService } from '@app/voice';

export class MyComponent {
  constructor(private voiceService: VoiceRecognitionService) {}

  startListening() {
    this.voiceService.startListening('pt-BR');
  }

  stopListening() {
    this.voiceService.stopListening();
  }
}
```

## 🧠 Implementação de Detecção de Emoções

Adicionar ao `vision/services/emotion-detector.service.ts`:

```typescript
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class EmotionDetectorService {
  /**
   * Detecta emoções a partir de landmarks faciais
   * Emoções: happy, sad, angry, surprised, neutral
   */
  detectEmotion(landmarks: FaceLandmarks[]): string {
    // Implementar análise de:
    // - Posição da boca (aberta/fechada)
    // - Curvatura dos lábios (sorriso)
    // - Posição das sobrancelhas
    // - Abertura dos olhos
    
    return 'neutral'; // placeholder
  }
}
```

## 👁️ Implementação de Head Pose

```typescript
calculateHeadPose(landmarks: FaceLandmarks[]): { yaw: number; pitch: number; roll: number } {
  // Usar landmarks de referência:
  // - Nariz (índice 1)
  // - Olho esquerdo (índice 33)
  // - Olho direito (índice 263)
  // - Boca (índices 61, 291)

  const nose = landmarks[1];
  const leftEye = landmarks[33];
  const rightEye = landmarks[263];

  // Calcular vetores e ângulos
  const yaw = Math.atan2(nose.x - rightEye.x, rightEye.y - nose.y);
  const pitch = Math.atan2(nose.y - (leftEye.y + rightEye.y) / 2, nose.z);
  const roll = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);

  return {
    yaw: yaw * (180 / Math.PI),
    pitch: pitch * (180 / Math.PI),
    roll: roll * (180 / Math.PI)
  };
}
```

## 🎬 Componente de Câmera

Criar `vision/components/camera-feed.component.ts`:

```typescript
@Component({
  selector: 'fp-camera-feed',
  template: `
    <div class="camera-container">
      <video #videoElement 
        autoplay 
        playsinline
        width="640" 
        height="480">
      </video>
      <canvas #canvasElement width="640" height="480"></canvas>
    </div>
  `
})
export class CameraFeedComponent implements OnInit {
  @ViewChild('videoElement') videoElement!: HTMLVideoElement;
  @ViewChild('canvasElement') canvasElement!: HTMLCanvasElement;

  constructor(private faceTracker: FaceTrackerService) {}

  async ngOnInit() {
    await this.faceTracker.initialize();
    await this.faceTracker.startTracking(this.videoElement);
  }

  ngOnDestroy() {
    this.faceTracker.cleanup();
  }
}
```

## 🔐 Permissões Necessárias

Já configurado em `public/manifest.json`:
```json
{
  "permissions": ["storage", "tabs", "scripting"],
  "host_permissions": ["<all_urls>"]
}
```

Para câmera em HTTPS/Localhost:
```json
{
  "optional_permissions": [
    "videoCapture",
    "audioCapture"
  ]
}
```

## 🧪 Testes

### Testar Web Speech (Já Funciona)
```typescript
const voiceService = inject(VoiceRecognitionService);
voiceService.startListening('pt-BR');
// Dizer: "iniciar rastreamento"
// Verificar console logs
```

### Testar Face Detection (Após MediaPipe)
```typescript
const faceTracker = inject(FaceTrackerService);
await faceTracker.initialize();

// Elemento de vídeo
const video = document.querySelector('video');
await faceTracker.startTracking(video);

faceTracker.getLastDetection().subscribe(detection => {
  console.log('Face detected:', detection.detected);
  console.log('Confidence:', detection.confidence);
});
```

## 📊 Performance

### Otimizações Recomendadas
1. **Reduzir resolução de vídeo** para menor latência
2. **Usar Web Workers** para detecção facial (fora da UI thread)
3. **Implementar throttling** em callbacks de frame (16ms = 60fps)
4. **Lazy load MediaPipe** (carregar sob demanda)

## 🚀 Próximos Passos

1. ✅ Instalar `@mediapipe/tasks-vision`
2. ✅ Implementar `FaceTrackerService.processFrame()` com MediaPipe
3. ✅ Criar componente de câmera
4. ✅ Implementar `calculateHeadPose()` e `detectBlink()`
5. ✅ Adicionar `EmotionDetectorService`
6. ✅ Criar testes E2E
7. ✅ Otimizar performance com Web Workers
8. ✅ Testar em Chrome Extension

## 📚 Recursos

- [MediaPipe Vision Documentation](https://developers.google.com/mediapipe/solutions/vision/face_landmarker)
- [Web Speech API MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Angular Best Practices](https://angular.dev/guide)
